import "server-only";
import { timingSafeEqual, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Booking, Client, Order, Review, Task, Thread } from "@/admin/types";
import type { Lang } from "@/i18n/config";
import { checkPassword, cleanEmail, forget, newId, NOBODY, sha, tooMany, visitor } from "@/server/auth";
import { allBookings, allClients, allOrders, emptyClient } from "@/server/business";
import { blind, store } from "@/server/store";
import { cameFrom } from "@/server/visits";

/**
 * CLIENT ACCOUNTS. Separate from the admin's staff accounts (auth.ts): another
 * cookie, another list, and no way from one to the other.
 *
 * One rule matters most: typing an email address proves nothing. Somebody who
 * signs up with an address we already know gets their own empty account, never
 * the other person's details. An account is joined to an existing client only when
 *  - they open the private link the coach sent them,
 *  - Google says the address is theirs,
 *  - they open a link we emailed to that address, or
 *  - the coach says it is the same person.
 */
export type Account = {
  id: string;
  /** The client record this opens */
  client: string;
  name: string;
  email: string;
  /** Empty when they only use Google */
  pass: string;
  /** Google's own id for them, or "" */
  google: string;
  /** Who made sure the email address is theirs */
  proven: "" | "google" | "coach" | "email";
  off: boolean;
  /** Goes up to sign them out everywhere */
  gen: number;
  how: "signup" | "invite" | "google";
  createdAt: number;
  seen: number;
  /** When they agreed to the terms and said they are 18 or over */
  agreedAt: number;
};
type Ticket = { account: string; gen: number; until: number };

const COOKIE = "be_me", DAYS = 30;
const emailKey = async (email: string) => `e-${await blind(`email:${cleanEmail(email)}`)}`;
const googleKey = async (sub: string) => `g-${await blind(`google:${sub}`)}`;

/* ------------------------------------------------------------- finding */
async function byKey(key: string) {
  const l = await store.get<{ account: string }>("login", key);
  return l ? await store.get<Account>("account", l.account) : undefined;
}
export const accountByEmail = async (email: string) => byKey(await emailKey(email));
/** The account must name this Google id itself: a leftover key must never let a former one in */
export async function accountByGoogle(sub: string) {
  const a = await byKey(await googleKey(sub));
  return a?.google === sub ? a : undefined;
}
export const editAccount = (id: string, fn: (a: Account) => Account) => store.change<Account>("account", id, (a) => (a ? fn(a) : undefined));
export const editClient = (id: string, fn: (c: Client) => Client) => store.change<Client>("client", id, (c) => (c ? fn(c) : undefined));

/** Keeps an email address or Google id for one account. false = another account has it. */
async function claim(key: string, account: string) {
  const at = Date.now();
  if (await store.create("login", key, { account, at })) return true;
  const old = await store.get<{ account: string; at?: number }>("login", key);
  if (old?.account === account) return true;
  // Left behind by an account that was deleted or never finished
  if (old && !(await store.get("account", old.account)) && at - (old.at ?? 0) > 60_000) {
    let mine = false;
    await store.change<{ account: string; at?: number }>("login", key, (now) => ((mine = now?.account === old.account), mine ? { account, at } : undefined));
    return mine;
  }
  return false;
}

/* ------------------------------------------------------------ sessions */
export async function openSession(a: Account) {
  await keepClient(a);
  const token = randomBytes(32).toString("base64url"), now = Date.now(), until = now + DAYS * 86_400_000;
  await store.put<Ticket>("ticket", sha(token), { account: a.id, gen: a.gen, until });
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: until });
  jar.delete({ name: LOOK, path: "/dashboard" });
  await editAccount(a.id, (x) => ({ ...x, seen: now }));
  if (Math.random() < 0.03) for (const [id, t] of await store.entries<Ticket>("ticket")) if (t.until < now) await store.remove("ticket", id);
}
export async function closeSession() {
  const jar = await cookies(), token = jar.get(COOKIE)?.value;
  if (token) await store.remove("ticket", sha(token));
  jar.delete(COOKIE);
}
/** The client behind an account can go missing when an old backup is put back. Then they get their own again. */
async function keepClient(a: Account) {
  const c = await store.get<Client>("client", a.client);
  if (c?.account === a.id) return;
  if (c && !c.account) return void (await editClient(c.id, (x) => (x.account ? x : { ...x, account: a.id })));
  const next = emptyClient({ name: a.name, email: a.email, account: a.id, selfMade: true, ...(!a.proven && { unproven: true }) });
  await store.put("client", next.id, next);
  await editAccount(a.id, (x) => ({ ...x, client: next.id }));
}
/** The signed-in client's account, or null. Looked up once per request. */
export const getAccount = cache(async (): Promise<Account | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const t = await store.get<Ticket>("ticket", sha(token));
  if (!t || t.until < Date.now()) return null;
  const a = await store.get<Account>("account", t.account);
  return a && !a.off && a.gen === t.gen ? a : null;
});

/** Looking around the dashboard with the invented client */
const LOOK = "be_look";
export const isLooking = async () => (await cookies()).get(LOOK)?.value === "1";
export const startLooking = async () => { (await cookies()).set(LOOK, "1", { httpOnly: true, sameSite: "lax", path: "/dashboard", maxAge: 6 * 3600 }); };

/* ------------------------------------------------------------- sign in */
export async function signInClient(email: string, password: string): Promise<Account | "slow" | "off" | null> {
  const who = cleanEmail(email).slice(0, 200), from = `me:${who}:${await visitor()}`;
  if ((await Promise.all([tooMany(from, 8), tooMany(`me:${who}`, 40)])).some(Boolean)) return "slow";
  const a = who ? await accountByEmail(who) : undefined;
  const ok = await checkPassword(password.slice(0, 200), a?.pass || NOBODY);
  if (!a || !a.pass || !ok) return null;
  if (a.off) return "off";
  await forget(from);
  return a;
}

/* ------------------------------------------------------------- new ones */
type Start = { name: string; email: string; mobile?: string; pass?: string; google?: string; proven: Account["proven"]; how: Account["how"]; lang?: Lang; /** An existing client this is */ client?: string };
/** Makes an account, and a client for it unless it is for an existing one. null = the email address or Google account is in use. */
export async function makeAccount(v: Start): Promise<Account | null> {
  const id = newId(), now = Date.now(), email = cleanEmail(v.email);
  const keys = [await emailKey(email), ...(v.google ? [await googleKey(v.google)] : [])];
  const held: string[] = [];
  const letGo = async () => { for (const k of held) await store.remove("login", k); };
  for (const k of keys) {
    if (!(await claim(k, id))) { await letGo(); return null; }
    held.push(k);
  }
  try {
    let client = v.client;
    if (client) {
      // Only one account can win, even if a link is opened twice at the same moment
      const was = (await store.get<Client>("client", client))?.account, gone = was && !(await store.get("account", was)) ? was : "";
      let won = false;
      await editClient(client, (c) => ((won = !c.account || c.account === gone), won ? { ...c, account: id, unproven: undefined, maybe: undefined } : c));
      if (!won) { await letGo(); return null; }
    } else {
      const mobile = v.mobile ?? "";
      const maybe = (await allClients()).find((c) => !c.sample && !c.account && ((c.email && c.email === email) || (mobile && c.mobile === mobile)));
      const c = emptyClient({ name: v.name, email, mobile, account: id, selfMade: true, lang: v.lang, source: (await cameFrom()).source, ...(!v.proven && { unproven: true }), ...(maybe && { maybe: maybe.id }) });
      await store.put("client", c.id, c);
      client = c.id;
    }
    const a: Account = { id, client, name: v.name, email, pass: v.pass ?? "", google: v.google ?? "", proven: v.proven, off: false, gen: 1, how: v.how, createdAt: now, seen: now, agreedAt: now };
    await store.put("account", id, a);
    return a;
  } catch (e) {
    await letGo();
    throw e;
  }
}

/** Lets an account sign in with this Google account too. false = it opens someone else's. */
export async function addGoogle(a: Account, sub: string) {
  if (a.google === sub) return true;
  if (!(await claim(await googleKey(sub), a.id))) return false;
  if (a.google) await store.remove("login", await googleKey(a.google));
  await editAccount(a.id, (x) => ({ ...x, google: sub }));
  return true;
}
/**
 * Whoever made this account never showed the address was theirs, and now its real owner is here.
 * Everything the first person could get in with stops working, on every device.
 */
export async function shutOut(a: Account) {
  if (a.google) await store.remove("login", await googleKey(a.google));
  return (await editAccount(a.id, (x) => ({ ...x, pass: "", google: "", gen: x.gen + 1 }))) ?? a;
}
/** The address turned out to be theirs */
export async function prove(a: Account, by: "google" | "coach" | "email") {
  await editAccount(a.id, (x) => ({ ...x, proven: x.proven || by }));
  await editClient(a.client, (c) => ({ ...c, unproven: undefined }));
}

/** Takes away the way to sign in. The client's details stay with the coach. */
export async function removeAccount(id: string) {
  const a = await store.get<Account>("account", id);
  if (!a) return;
  await store.remove("account", id);
  await store.remove("login", await emailKey(a.email));
  if (a.google) await store.remove("login", await googleKey(a.google));
  for (const k of ["pass", "mail"] as const) await store.remove("invite", `${k}-${id}`);
  await editClient(a.client, (c) => (c.account === id ? { ...c, account: undefined, unproven: undefined } : c));
}

/* ------------------------------------------------------------- invites */
type Invite = { hash: string; until: number; by: string; used?: boolean };
export const INVITE_DAYS = 7;
/** A private link for one client. A new one cancels the last. Only its fingerprint is kept. */
export const makeInvite = (client: string, by: string) => makeLink(client, by, INVITE_DAYS * 86_400_000);
async function makeLink(id: string, by: string, ms: number) {
  const secret = randomBytes(24).toString("base64url");
  await store.put<Invite>("invite", id, { hash: sha(secret), until: Date.now() + ms, by });
  return `${id}.${secret}`;
}
/** Links we email to an account's own address: "pass" sets a new password, "mail" confirms the address */
export const getLink = (what: "pass" | "mail", account: string, ms: number) => makeLink(`${what}-${account}`, "Website", ms);
/** The account such a link is for, without using it up. Use it up with takeInvite(). */
export async function readLink(what: "pass" | "mail", token: unknown): Promise<Account | null> {
  const t = split(token);
  if (!t || !t.client.startsWith(`${what}-`) || !good(await store.get<Invite>("invite", t.client), t.hash)) return null;
  const a = await store.get<Account>("account", t.client.slice(what.length + 1));
  return a && !a.off ? a : null;
}
/** For writing a review without signing in. Works until it runs out, so they can change their mind. One link by hand and one by email, so a new one of either kind does not end the other. */
export const reviewLink = (client: string, by: string, mail = false) => makeLink(`${mail ? "reviewmail" : "review"}-${client}`, by, 60 * 86_400_000);
export async function readReviewLink(token: unknown): Promise<Client | null> {
  const t = split(token), id = t && /^review(?:mail)?-(.+)$/.exec(t.client)?.[1];
  if (!t || !id || !good(await store.get<Invite>("invite", t.client), t.hash)) return null;
  return (await store.get<Client>("client", id)) ?? null;
}
function split(token: unknown) {
  const m = typeof token === "string" ? /^([\w-]{4,80})\.([\w-]{32})$/.exec(token) : null;
  return m ? { client: m[1], hash: sha(m[2]) } : null;
}
const good = (i: Invite | undefined, hash: string) => !!i && !i.used && i.until > Date.now() && timingSafeEqual(Buffer.from(i.hash), Buffer.from(hash));
/** Who a link is for, without using it up */
export async function readInvite(token: unknown): Promise<Client | null> {
  const t = split(token);
  if (!t || !good(await store.get<Invite>("invite", t.client), t.hash)) return null;
  return (await store.get<Client>("client", t.client)) ?? null;
}
/** Uses the link up. false = someone already did. */
export async function takeInvite(token: unknown) {
  const t = split(token);
  if (!t) return false;
  let won = false;
  await store.change<Invite>("invite", t.client, (i) => ((won = good(i, t.hash)), won ? { ...i!, used: true } : undefined));
  return won;
}

/* ------------------------------------------------------ the same person */
export type Track = { done: string[]; meals: string[]; groceries: string[]; checkins: { week: string; rating: number; note: string }[]; started: Record<string, string> };
export const noTrack: Track = { done: [], meals: [], groceries: [], checkins: [], started: {} };
const both = (a: string[], b: string[]) => [...new Set([...a, ...b])];

/** The coach's client with this address, when there is exactly one and nobody signs in to it yet */
export async function onlyClient(email: string, not = ""): Promise<Client | undefined> {
  const all = (await allClients()).filter((c) => !c.sample && !c.unproven && c.id !== not && c.email === email);
  return all.length === 1 && !all[0].account ? all[0] : undefined;
}
/** The address is certainly theirs: if the coach already had them as a client, this is that person */
export async function joinKnown(a: Account) {
  const c = await onlyClient(a.email, a.client), mine = await store.get<Client>("client", a.client);
  if (c && mine?.selfMade) await joinClients(a.client, c.id);
}
/** Moves everything from one client record into another, and the account with it. The first record is then gone. */
export async function joinClients(from: string, into: string) {
  const [a, b] = await Promise.all([store.get<Client>("client", from), store.get<Client>("client", into)]);
  if (!a || !b || from === into) return false;
  if (a.account && b.account) return false; // two people who can both sign in
  for (const x of (await allBookings()).filter((x) => x.client === from)) await store.change<Booking>("booking", x.id, (o) => (o ? { ...o, client: into } : undefined));
  for (const x of (await allOrders()).filter((x) => x.client === from)) await store.change<Order>("order", x.id, (o) => (o ? { ...o, client: into, name: b.name } : undefined));
  for (const x of (await store.all<Task>("task")).filter((x) => x.client === from)) await store.change<Task>("task", x.id, (o) => (o ? { ...o, client: into } : undefined));
  for (const x of (await store.all<Review>("review")).filter((x) => x.client === from)) await store.change<Review>("review", x.id, (o) => (o ? { ...o, client: into } : undefined));
  const talk = await store.get<Thread>("thread", from);
  if (talk) await store.change<Thread>("thread", into, (o) => ({ ...talk, ...o, client: into, items: [...(o?.items ?? []), ...talk.items].sort((x, y) => x.at - y.at), unread: !!o?.unread || talk.unread }));
  const track = await store.get<Track>("track", from);
  if (track) await store.change<Track>("track", into, (o) => { const t = { ...noTrack, ...o }; return { done: both(t.done, track.done), meals: both(t.meals, track.meals), groceries: both(t.groceries, track.groceries), checkins: [...t.checkins, ...track.checkins.filter((c) => !t.checkins.some((x) => x.week === c.week))], started: { ...track.started, ...t.started } }; });
  await editClient(into, (c) => ({
    ...c, email: c.email || (a.unproven ? "" : a.email), mobile: c.mobile || a.mobile, city: c.city || a.city, goal: c.goal || a.goal, source: c.source || a.source, lang: a.lang ?? c.lang, account: a.account ?? c.account, unproven: undefined, maybe: undefined,
    plan: c.plan.at ? c.plan : a.plan, notes: [...c.notes, ...a.notes].sort((x, y) => y.at - x.at),
    weights: [...c.weights, ...a.weights.filter((w) => !c.weights.some((x) => x.d === w.d))].sort((x, y) => x.d.localeCompare(y.d)),
  }));
  if (a.account) await editAccount(a.account, (x) => ({ ...x, client: into }));
  for (const k of ["thread", "track", "invite", "client"] as const) await store.remove(k, from);
  for (const k of ["review", "reviewmail"]) await store.remove("invite", `${k}-${from}`);
  return true;
}
/** Signed in, with details to show. Decides whether /login and /signup go straight to the dashboard. */
export async function hasDashboard() {
  const a = await getAccount();
  return !!a && (await store.get<Client>("client", a.client))?.account === a.id;
}
