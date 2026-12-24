import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { store } from "@/server/store";

/**
 * WHO MAY DO WHAT IN THE ADMIN. Every page and every action asks need("...")
 * on the server, so hiding a button is never the only thing in the way.
 */
export const roles = {
  owner: { label: "Owner", can: ["business", "money", "site", "settings"], about: "Everything, including money, staff and settings" },
  coach: { label: "Coach", can: ["business"], about: "Bookings, clients, messages and call times" },
  editor: { label: "Editor", can: ["site"], about: "The website, programs, plans and blog. No client details" },
} as const;
export type Role = keyof typeof roles;
export type Area = "business" | "money" | "site" | "settings";
export type Staff = { id: string; name: string; email: string; role: Role; active: boolean; createdAt: string; pass: string };
export type Me = Pick<Staff, "id" | "name" | "email" | "role">;

const COOKIE = "be_admin";
const DAYS = 14;
export const sha = (v: string) => createHash("sha256").update(v).digest("hex");
export const newId = (bytes = 9) => randomBytes(bytes).toString("hex");

/* ------------------------------------------------------------ passwords */
const scrypt = (pw: string, salt: Buffer) => new Promise<Buffer>((ok, no) => scryptCb(pw.normalize("NFKC"), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 80 * 1024 * 1024 }, (e, k) => (e ? no(e) : ok(k))));
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(pw, salt)).toString("hex")}`;
}
export async function checkPassword(pw: string, saved: string) {
  const [salt, hash] = saved.split(":").map((v) => Buffer.from(v, "hex"));
  return timingSafeEqual(await scrypt(pw, salt), hash);
}
export const NOBODY = `${"00".repeat(16)}:${"00".repeat(32)}`; // so a wrong email takes as long as a wrong password
export const passwordProblem = (pw: string, min = 10) => (pw.length < min ? `Use at least ${min} characters.` : pw.length > 200 ? "That is too long." : /^(.)\1+$/.test(pw) ? "Use more than one character." : null);
export const cleanEmail = (v: string) => v.trim().toLowerCase();

/* ------------------------------------------------------------- sessions */
type Session = { staff: string; until: number };

export async function startSession(staff: string) {
  const token = randomBytes(32).toString("base64url");
  const until = Date.now() + DAYS * 86_400_000;
  await store.put<Session>("session", sha(token), { staff, until });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin", expires: until });
  for (const [id, s] of await store.entries<Session>("session")) if (s.until < Date.now()) await store.remove("session", id);
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await store.remove("session", sha(token));
  jar.delete({ name: COOKIE, path: "/admin" });
}
/** Signs someone out everywhere, e.g. after a new password or when they leave */
export async function endAllSessions(staff: string) {
  for (const [id, s] of await store.entries<Session>("session")) if (s.staff === staff) await store.remove("session", id);
}

/** The signed-in person, or null. Looked up once per request. */
export const getMe = cache(async (): Promise<Me | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await store.get<Session>("session", sha(token));
  if (!s || s.until < Date.now()) return null;
  const p = await store.get<Staff>("staff", s.staff);
  return p?.active ? { id: p.id, name: p.name, email: p.email, role: p.role } : null;
});
export const can = (me: Pick<Me, "role">, area: Area) => (roles[me.role].can as readonly Area[]).includes(area);

/** For pages and actions: the signed-in person, or off to the sign-in page (or to Today, if this is not theirs to see) */
export async function need(area?: Area): Promise<Me> {
  const me = await getMe();
  if (!me) redirect("/admin/login");
  if (area && !can(me, area)) redirect("/admin");
  return me;
}

/* ------------------------------------------------------------- sign in */
type Attempt = { n: number; since: number };
const WINDOW = 15 * 60_000;
/** Counts a try. true = too many in the last 15 minutes. */
export async function tooMany(what: string, max: number, window = WINDOW) {
  const now = Date.now();
  const a = await store.change<Attempt>("attempt", sha(what), (old) => (old && now - old.since < window ? { ...old, n: old.n + 1 } : { n: 1, since: now }));
  return a!.n > max;
}
export const forget = (what: string) => store.remove("attempt", sha(what));
export const visitor = async () => ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";

export async function signIn(email: string, password: string): Promise<Staff | "slow" | null> {
  const who = cleanEmail(email).slice(0, 200);
  const from = `in:${who}:${await visitor()}`;
  const slow = (await Promise.all([tooMany(from, 8), tooMany(`in:${who}`, 40)])).some(Boolean);
  if (slow) return "slow";
  const p = (await store.all<Staff>("staff")).find((s) => s.email === who && s.active);
  const ok = await checkPassword(password.slice(0, 200), p?.pass ?? NOBODY);
  if (!p || !ok) return null;
  await forget(from);
  return p;
}

/* ---------------------------------------------------------- first owner */
export const isSetUp = async () => (await store.all("staff")).length > 0;
/** Online, the first account needs ADMIN_SETUP_KEY, so a stranger cannot claim a new website */
export const setupNeedsKey = () => process.env.NODE_ENV === "production" || !!process.env.ADMIN_SETUP_KEY;
export const setupKeyMissing = () => process.env.NODE_ENV === "production" && (process.env.ADMIN_SETUP_KEY ?? "").length < 12;
export const setupKeyOk = (given: string) => !setupNeedsKey() || (!setupKeyMissing() && timingSafeEqual(Buffer.from(sha(given)), Buffer.from(sha(process.env.ADMIN_SETUP_KEY!))));

/* -------------------------------------------------------- activity list */
export type LogEntry = { at: number; who: string; what: string };
export async function log(who: string, what: string) {
  const now = Date.now();
  await store.put<LogEntry>("log", `${now}-${newId(3)}`, { at: now, who, what });
  if (Math.random() < 0.05) {
    const old = (await store.entries<LogEntry>("log")).sort((a, b) => b[1].at - a[1].at).slice(400);
    for (const [id] of old) await store.remove("log", id);
  }
}
