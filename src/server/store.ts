import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { connect, plainly, StorageError, type Sql } from "@/server/connect";

/**
 * WHERE THE ADMIN KEEPS THINGS. One simple shape for everything: a record has a
 * kind ("booking"), an id and some data.
 *
 *  - With DATABASE_URL set (Supabase, Neon or any Postgres) records go there.
 *  - Without it they go into files in /.data, which suits a computer or your own
 *    server. Hosts such as Vercel wipe files, so they need the database.
 *
 * Kinds in PRIVATE hold personal and health details. They are encrypted before
 * they are stored, with DATA_KEY. See docs/ADMIN.md.
 */
export type Kind = "content" | "history" | "booking" | "slot" | "client" | "order" | "thread" | "staff" | "session" | "attempt" | "log" | "media" | "setting" | "account" | "login" | "ticket" | "invite" | "track" | "mail" | "visit" | "salt" | "day" | "task" | "review";
/** What a backup holds: everything but accounts, sign-ins and counters */
export const backupKinds: Kind[] = ["content", "history", "booking", "slot", "client", "order", "thread", "track", "media", "setting", "day", "task", "review"];
const PRIVATE = new Set<Kind>(["booking", "client", "order", "thread", "account", "track", "mail", "task", "review"]);

type Json = unknown;
interface Driver {
  get(kind: Kind, id: string): Promise<Json | undefined>;
  all(kind: Kind): Promise<Map<string, Json>>;
  /** Only the ids from one up to another, in plain letter order */
  range(kind: Kind, from: string, to: string): Promise<Map<string, Json>>;
  removeRange(kind: Kind, from: string, to: string): Promise<void>;
  /** Saves; with `fresh` only if nothing is there yet. Says whether it saved. */
  put(kind: Kind, id: string, data: Json, fresh?: boolean): Promise<boolean>;
  /** Reads, changes and saves in one go, so two people cannot overwrite each other */
  change(kind: Kind, id: string, fn: (old: Json | undefined) => Json | undefined): Promise<Json | undefined>;
  remove(kind: Kind, id: string): Promise<void>;
  putFile(id: string, data: Buffer): Promise<void>;
  getFile(id: string): Promise<Buffer | undefined>;
  removeFile(id: string): Promise<void>;
}

const usesDatabase = !!process.env.DATABASE_URL;
const dir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? ".data");

/* ---------------------------------------------------------------- files */
let queue: Promise<unknown> = Promise.resolve();
/** One write at a time */
const inTurn = <T>(fn: () => Promise<T>): Promise<T> => {
  const next = queue.then(fn, fn);
  queue = next.catch(() => {});
  return next;
};
const fileOf = (kind: Kind) => path.join(/* turbopackIgnore: true */ dir, `${kind}.json`);
async function readKind(kind: Kind): Promise<Record<string, Json>> {
  try {
    return JSON.parse(await readFile(/* turbopackIgnore: true */ fileOf(kind), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e; // a damaged file must never look like an empty one
  }
}
/** Written beside the old file and swapped in, so a crash cannot leave half a file */
async function swapIn(to: string, data: string | Buffer) {
  await mkdir(path.dirname(to), { recursive: true, mode: 0o700 });
  const tmp = `${to}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(tmp, data, { mode: 0o600 });
  await rename(tmp, to);
}
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

const files: Driver = {
  async get(kind, id) {
    const all = await readKind(kind);
    return own(all, id) ? all[id] : undefined;
  },
  all: async (kind) => new Map(Object.entries(await readKind(kind))),
  range: async (kind, from, to) => new Map(Object.entries(await readKind(kind)).filter(([id]) => id >= from && id <= to)),
  removeRange: (kind, from, to) =>
    inTurn(async () => {
      const all = await readKind(kind), keep = Object.entries(all).filter(([id]) => id < from || id > to);
      if (keep.length !== Object.keys(all).length) await swapIn(fileOf(kind), JSON.stringify(Object.fromEntries(keep)));
    }),
  put: (kind, id, data, fresh) =>
    inTurn(async () => {
      const all = await readKind(kind);
      if (fresh && own(all, id)) return false;
      await swapIn(fileOf(kind), JSON.stringify({ ...all, [id]: data }));
      return true;
    }),
  change: (kind, id, fn) =>
    inTurn(async () => {
      const all = await readKind(kind);
      const next = fn(own(all, id) ? all[id] : undefined);
      if (next !== undefined) await swapIn(fileOf(kind), JSON.stringify({ ...all, [id]: next }));
      return next;
    }),
  remove: (kind, id) =>
    inTurn(async () => {
      const all = await readKind(kind);
      if (!own(all, id)) return;
      delete all[id];
      await swapIn(fileOf(kind), JSON.stringify(all));
    }),
  putFile: (id, data) => swapIn(path.join(/* turbopackIgnore: true */ dir, "files", id), data),
  getFile: (id) => readFile(path.join(/* turbopackIgnore: true */ dir, "files", id)).catch(() => undefined),
  removeFile: (id) => rm(path.join(/* turbopackIgnore: true */ dir, "files", id), { force: true }),
};

/* ------------------------------------------------------------- database */
type Val = Parameters<Sql["json"]>[0];

const database: Driver = {
  async get(kind, id) {
    const sql = await connect();
    return (await sql`select data from public.be_records where kind = ${kind} and id = ${id}`)[0]?.data;
  },
  async all(kind) {
    const sql = await connect();
    const rows = await sql`select id, data from public.be_records where kind = ${kind}`;
    return new Map(rows.map((r) => [r.id as string, r.data as Json]));
  },
  async range(kind, from, to) {
    const sql = await connect();
    const rows = await sql`select id, data from public.be_records where kind = ${kind} and id collate "C" >= ${from} and id collate "C" <= ${to}`;
    return new Map(rows.map((r) => [r.id as string, r.data as Json]));
  },
  async removeRange(kind, from, to) {
    const sql = await connect();
    await sql`delete from public.be_records where kind = ${kind} and id collate "C" >= ${from} and id collate "C" <= ${to}`;
  },
  async put(kind, id, data, fresh) {
    const sql = await connect();
    const value = sql.json(data as Val);
    const rows = fresh
      ? await sql`insert into public.be_records (kind, id, data) values (${kind}, ${id}, ${value}) on conflict do nothing returning id`
      : await sql`insert into public.be_records (kind, id, data) values (${kind}, ${id}, ${value}) on conflict (kind, id) do update set data = excluded.data, updated_at = now() returning id`;
    return rows.length > 0;
  },
  async change(kind, id, fn) {
    const sql = await connect();
    return sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(hashtext(${`${kind}:${id}`}))`;
      const old = (await tx`select data from public.be_records where kind = ${kind} and id = ${id}`)[0]?.data;
      const next = fn(old);
      if (next !== undefined) await tx`insert into public.be_records (kind, id, data) values (${kind}, ${id}, ${tx.json(next as Val)}) on conflict (kind, id) do update set data = excluded.data, updated_at = now()`;
      return next;
    }) as Promise<Json | undefined>;
  },
  async remove(kind, id) {
    const sql = await connect();
    await sql`delete from public.be_records where kind = ${kind} and id = ${id}`;
  },
  async putFile(id, data) {
    const sql = await connect();
    await sql`insert into public.be_files (id, data) values (${id}, ${data}) on conflict (id) do update set data = excluded.data`;
  },
  async getFile(id) {
    const sql = await connect();
    const row = (await sql`select data from public.be_files where id = ${id}`)[0];
    return row ? Buffer.from(row.data) : undefined;
  },
  async removeFile(id) {
    const sql = await connect();
    await sql`delete from public.be_files where id = ${id}`;
  },
};

/** Every database problem comes out in plain words */
const inPlainWords = (d: Driver) =>
  Object.fromEntries(Object.entries(d).map(([k, fn]) => [k, (...a: unknown[]) => (fn as (...a: unknown[]) => Promise<unknown>)(...a).catch((e) => { throw plainly(e); })])) as unknown as Driver;

const driver = usesDatabase ? inPlainWords(database) : files;

/* ----------------------------------------------------------- encryption */
let key: Promise<Buffer> | undefined;
export { StorageError };
/** DATA_KEY, or for files a key made on first use and kept beside them */
const getKey = () =>
  (key ??= (async () => {
    const set = process.env.DATA_KEY;
    if (set) {
      if (set.length < 32) throw new StorageError("DATA_KEY is too short. Use at least 32 random characters.");
      return createHash("sha256").update(set).digest();
    }
    if (usesDatabase) throw new StorageError("DATA_KEY is not set, so private details cannot be saved safely.");
    const at = path.join(/* turbopackIgnore: true */ dir, "key");
    return inTurn(async () => {
      try {
        return Buffer.from(await readFile(at, "utf8"), "hex");
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
        const made = randomBytes(32);
        await swapIn(at, made.toString("hex"));
        return made;
      }
    });
  })().catch((e) => {
    key = undefined;
    throw e;
  }));

/** The same text always gives the same code, but nobody can work out the text without the key. For looking up an email address. */
export const blind = async (text: string) => createHmac("sha256", await getKey()).update(text).digest("hex");

async function lock(kind: Kind, id: string, data: Json): Promise<Json> {
  if (!PRIVATE.has(kind)) return data;
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", await getKey(), iv);
  c.setAAD(Buffer.from(`${kind}:${id}`)); // a record cannot be swapped for another one
  const body = Buffer.concat([c.update(JSON.stringify(data), "utf8"), c.final()]);
  return { enc: Buffer.concat([iv, c.getAuthTag(), body]).toString("base64") };
}
async function unlock(kind: Kind, id: string, data: Json): Promise<Json> {
  if (!PRIVATE.has(kind) || data === undefined) return data;
  const raw = Buffer.from((data as { enc: string }).enc, "base64");
  const d = createDecipheriv("aes-256-gcm", await getKey(), raw.subarray(0, 12));
  d.setAAD(Buffer.from(`${kind}:${id}`));
  d.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8"));
}

/* ---------------------------------------------------------------- store */
export const store = {
  async get<T>(kind: Kind, id: string) {
    return (await unlock(kind, id, await driver.get(kind, id))) as T | undefined;
  },
  async all<T>(kind: Kind): Promise<T[]> {
    const rows = await driver.all(kind);
    return Promise.all([...rows].map(([id, d]) => unlock(kind, id, d) as Promise<T>));
  },
  async entries<T>(kind: Kind): Promise<[string, T][]> {
    const rows = await driver.all(kind);
    return Promise.all([...rows].map(async ([id, d]) => [id, (await unlock(kind, id, d)) as T] as [string, T]));
  },
  async range<T>(kind: Kind, from: string, to: string): Promise<[string, T][]> {
    const rows = await driver.range(kind, from, to);
    return Promise.all([...rows].map(async ([id, d]) => [id, (await unlock(kind, id, d)) as T] as [string, T]));
  },
  removeRange: (kind: Kind, from: string, to: string) => driver.removeRange(kind, from, to),
  async put<T>(kind: Kind, id: string, data: T) {
    await driver.put(kind, id, await lock(kind, id, data));
  },
  /** Saves only if the id is free. false = someone was there first. */
  async create<T>(kind: Kind, id: string, data: T) {
    return driver.put(kind, id, await lock(kind, id, data), true);
  },
  async change<T>(kind: Kind, id: string, fn: (old: T | undefined) => T | undefined): Promise<T | undefined> {
    if (!PRIVATE.has(kind)) return (await driver.change(kind, id, (o) => fn(o as T | undefined))) as T | undefined;
    // Encryption takes a moment, so try again if the record moved on meanwhile
    for (let i = 0; i < 8; i++) {
      const before = await driver.get(kind, id);
      const next = fn((await unlock(kind, id, before)) as T | undefined);
      if (next === undefined) return undefined;
      const sealed = await lock(kind, id, next);
      let won = false;
      await driver.change(kind, id, (o) => {
        won = JSON.stringify(o) === JSON.stringify(before);
        return won ? sealed : undefined;
      });
      if (won) return next;
    }
    throw new StorageError("This is being changed by someone else. Please try again.");
  },
  remove: (kind: Kind, id: string) => driver.remove(kind, id),
  putFile: driver.putFile,
  getFile: driver.getFile,
  removeFile: driver.removeFile,
};

export type StorageStatus = { where: "database" | "files"; ok: boolean; private: boolean; problem?: string };
/** For the Settings screen: is there somewhere safe to keep things? */
export async function storageStatus(): Promise<StorageStatus> {
  const where = usesDatabase ? "database" : "files";
  if (!usesDatabase && process.env.VERCEL) return { where, ok: false, private: false, problem: "This host does not keep files. Set DATABASE_URL to a Postgres database." };
  try {
    await driver.all("setting");
  } catch (e) {
    return { where, ok: false, private: false, problem: e instanceof StorageError ? e.message : "The database did not answer. Check DATABASE_URL." };
  }
  try {
    await getKey();
  } catch (e) {
    return { where, ok: true, private: false, problem: e instanceof StorageError ? e.message : "The encryption key could not be read." };
  }
  return { where, ok: true, private: true };
}

/** For the sign-in and setup pages: what is wrong with the place things are kept, or null. Only plain words, never the address. */
export async function storageProblem() {
  const s = await storageStatus();
  return s.ok ? null : (s.problem ?? null);
}
