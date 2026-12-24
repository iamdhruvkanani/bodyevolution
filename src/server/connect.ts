import "server-only";
import postgres from "postgres";

/**
 * THE DATABASE CONNECTION. Always encrypted, and the server has to prove who it
 * is, whatever the address in DATABASE_URL says. The one exception is a database
 * on this same computer. Steps for Supabase: docs/DATABASE.md
 */
export type Sql = ReturnType<typeof postgres>;
export class StorageError extends Error {}

/** Supabase signs its databases with its own certificate. Public, valid until April 2031. */
const SUPABASE_CA = `
-----BEGIN CERTIFICATE-----
MIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL
BQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l
dyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh
c2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow
azELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD
YXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug
Um9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW
QyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q
DmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2
GtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi
cvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4
O4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt
NaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX
uXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt
aUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU
tVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b
VW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6
jB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx
Cea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2
CMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P
o/bKiIz+Fq8=
-----END CERTIFICATE-----
`.trim();

const local = (host: string) => ["localhost", "127.0.0.1", "[::1]", "::1", ""].includes(host);

function address() {
  const text = (process.env.DATABASE_URL ?? "").trim();
  if (/\[YOUR-(DATABASE-)?PASSWORD\]/i.test(text)) throw new StorageError("DATABASE_URL still says [YOUR-PASSWORD]. Put the real database password there.");
  let url: URL;
  try {
    url = new URL(text);
    decodeURIComponent(url.password);
  } catch {
    throw new StorageError("DATABASE_URL is not written correctly. If the password has symbols in it, make a new one with only letters and numbers.");
  }
  if (!/^postgres(ql)?:$/.test(url.protocol)) throw new StorageError("DATABASE_URL should start with postgresql://");
  // Encryption is decided below, not by the address
  for (const k of ["sslmode", "ssl", "sslrootcert", "sslcert", "sslkey", "sslnegotiation", "pgbouncer", "channel_binding"]) url.searchParams.delete(k);
  return url;
}

function open(): Sql {
  const url = address(), host = url.hostname;
  const own = process.env.DATABASE_CA?.replace(/\\n/g, "\n").trim();
  const ca = own || (/\.supabase\.(co|com)$/.test(host) ? SUPABASE_CA : undefined);
  return postgres(url.href, {
    ssl: local(host) && !own ? false : { rejectUnauthorized: true, ...(ca && { ca }) },
    max: 5,
    // Supabase's connection for websites hands each query to whichever line is free: nothing may be prepared or queued on one line
    prepare: false,
    max_pipeline: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    onnotice: () => {},
  });
}

/** Database problems in words that say what to do. Never includes the address or password. */
export function plainly(e: unknown): unknown {
  if (e instanceof StorageError) return e;
  const { code = "", message = "" } = (e ?? {}) as { code?: string; message?: string };
  const say = (t: string) => new StorageError(t, { cause: code || undefined });
  if (code === "28P01" || code === "28000" || /password authentication failed/i.test(message)) return say("The database did not accept the password. Check DATABASE_URL.");
  if (/tenant or user not found/i.test(message)) return say("The database does not know this project. Copy DATABASE_URL again from Supabase, under Connect.");
  if (/self.signed|unable to (verify|get)|certificate|ERR_TLS|SSL/i.test(`${code} ${message}`)) return say("The database could not prove who it is, so nothing was sent. Check DATABASE_URL.");
  if (["ENOTFOUND", "EAI_AGAIN", "ENETUNREACH", "EHOSTUNREACH", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "CONNECT_TIMEOUT", "CONNECTION_CLOSED", "CONNECTION_ENDED", "CONNECTION_DESTROYED"].includes(code)) return say("The database did not answer. If you use Supabase, check that the project is not paused and that DATABASE_URL is the Transaction pooler address.");
  if (code === "53100" || /no space left|read-only transaction/i.test(message)) return say("The database is full, so nothing new can be saved. Free some space or move to a bigger plan.");
  return e;
}

/** Makes the two tables once, with no way in for Supabase's public keys */
async function prepare(sql: Sql) {
  const [t] = await sql`select count(*) filter (where relrowsecurity)::int as closed from pg_class where oid in (to_regclass('public.be_records'), to_regclass('public.be_files'))`;
  if (t.closed === 2) return;
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(724001)`; // two visitors at the very first moment must not both make them
    await tx`create table if not exists public.be_records (kind text not null, id text not null, data jsonb not null, updated_at timestamptz not null default now(), primary key (kind, id))`;
    await tx`create table if not exists public.be_files (id text primary key, data bytea not null)`;
    await tx`alter table public.be_records enable row level security`;
    await tx`alter table public.be_files enable row level security`;
    await tx`do $$ declare r text; begin foreach r in array array['anon', 'authenticated'] loop if exists (select from pg_roles where rolname = r) then execute format('revoke all on public.be_records, public.be_files from %I', r); end if; end loop; end $$`;
  });
}

const g = globalThis as { __beSql?: Promise<Sql> };
export const connect = (): Promise<Sql> =>
  (g.__beSql ??= (async () => {
    const sql = open();
    try {
      await prepare(sql);
      return sql;
    } catch (e) {
      void sql.end({ timeout: 1 }).catch(() => {});
      throw plainly(e);
    }
  })().catch((e) => {
    g.__beSql = undefined;
    throw e;
  }));

export type DatabaseCheck = { encrypted: boolean; closed: boolean; ms: number; mb: number };
/** For Settings: writes a line, reads it back and removes it, and checks that outsiders are kept out */
export async function checkDatabase(): Promise<DatabaseCheck> {
  try {
    const sql = await connect();
    const id = `check-${Date.now()}`;
    await sql`insert into public.be_records (kind, id, data) values ('attempt', ${id}, ${sql.json({ n: 0, since: Date.now() })})`;
    const back = await sql`delete from public.be_records where kind = 'attempt' and id = ${id} returning data`;
    if (back.length !== 1) throw new StorageError("The database did not keep what was saved.");
    const start = performance.now();
    await sql`select 1`;
    const ms = Math.round(performance.now() - start);
    const [s] = await sql`select
      (select count(*)::int from pg_class where oid in ('public.be_records'::regclass, 'public.be_files'::regclass) and relrowsecurity) as rls,
      (select count(*)::int from pg_policies where schemaname = 'public' and tablename in ('be_records', 'be_files')) as rules,
      (select count(*)::int from pg_roles r, unnest(array['public.be_records', 'public.be_files']) t where r.rolname in ('anon', 'authenticated') and has_table_privilege(r.oid, t, 'select, insert, update, delete')) as doors,
      (pg_database_size(current_database()) / 1048576)::int as mb`;
    return { encrypted: !!sql.options.ssl, closed: s.rls === 2 && s.rules === 0 && s.doors === 0, ms, mb: s.mb };
  } catch (e) {
    throw plainly(e);
  }
}
