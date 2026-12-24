"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { redirect, unstable_rethrow } from "next/navigation";
import type { Client, Thread } from "@/admin/types";
import { isOtherLang, type Lang } from "@/i18n/config";
import type { Tick } from "@/client/types";
import { features } from "@/config/features";
import { plans } from "@/content/plans";
import { programs } from "@/content/programs";
import { isEmail, isMobile, mobileDigits } from "@/lib/booking";
import { indiaDate } from "@/lib/slots";
import { text } from "@/server/act";
import { checkPassword, cleanEmail, hashPassword, log, passwordProblem, tooMany, visitor } from "@/server/auth";
import { closeSession, editAccount, editClient, accountByEmail, getAccount, joinClients, joinKnown, makeAccount, noTrack, openSession, prove, readInvite, readLink, shutOut, signInClient, startLooking, takeInvite, type Account, type Track } from "@/server/clients";
import { goToGoogle, googleOn } from "@/server/google";
import { mailOn } from "@/server/mail";
import { opens } from "@/server/mine";
import { accountMade, clientWrote, mailConfirm, mailPassword, passwordChanged } from "@/server/notify";
import { loadSiteNow } from "@/server/site";
import { store, StorageError } from "@/server/store";

/** `field` says which box the problem is about */
export type FormState = { error: string; field?: string; name?: string; email?: string; mobile?: string } | null;
export type Reply = { ok: true } | { ok: false; error: string; out?: boolean };

const field = (f: FormData, k: string) => (typeof f.get(k) === "string" ? (f.get(k) as string) : "");
const langOf = (v: string): Lang => (isOtherLang(v) ? v : "en");
const reads = async (a: Account) => (await store.get<Client>("client", a.client))?.lang;
const SLOW = "Too many tries. Please wait 15 minutes.";
const OFF = "This account is switched off. Please message us.";
const FAILED = "That didn't go through. Please try again.";
const COMMON = /^(password|passw0rd|12345678|123456789|1234567890|qwertyui|qwerty123|iloveyou|11111111|00000000|abcd1234|admin123|welcome1|bodyevolution)\d*$/i;
const weak = (pass: string, email: string) => passwordProblem(pass, 8) ?? (COMMON.test(pass) || pass.toLowerCase() === email || pass.toLowerCase() === email.split("@")[0] ? "That password is too easy to guess." : null);

async function safely<T extends { error: string } | null>(back: Omit<NonNullable<FormState>, "error">, fn: () => Promise<T | FormState>): Promise<FormState> {
  try {
    return await fn();
  } catch (e) {
    unstable_rethrow(e);
    console.error("Account form failed:", e instanceof Error ? e.message : e);
    return { ...back, error: FAILED };
  }
}

/* -------------------------------------------------- sign in and sign up */
export async function signIn(_: FormState, f: FormData): Promise<FormState> {
  const email = field(f, "email").slice(0, 200);
  const r = await safely({ email }, async () => {
    if (!isEmail(email)) return { email, error: "Enter a valid email address.", field: "email" };
    if (!field(f, "password")) return { email, error: "Enter your password.", field: "password" };
    const a = await signInClient(email, field(f, "password"));
    if (a === "slow") return { email, error: SLOW };
    if (a === "off") return { email, error: OFF };
    if (!a) return { email, error: "That email and password do not match.", field: "password" };
    await openSession(a);
    return null;
  });
  if (r) return r;
  const then = field(f, "then");
  redirect(then === "join" || then === "confirm" ? `/${then}` : "/dashboard");
}

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  const name = text(field(f, "name"), 80), email = cleanEmail(field(f, "email")).slice(0, 200), mobile = text(field(f, "mobile"), 20), pass = field(f, "password");
  const back = { name, email, mobile };
  const r = await safely(back, async () => {
    await loadSiteNow();
    if (!features.signUp) return { ...back, error: "Sign-up is closed for now. Ask your coach for a private link." };
    if (field(f, "website")) return { ...back, error: FAILED }; // a box people cannot see, that robots fill in
    if (!name) return { ...back, error: "Enter your name.", field: "name" };
    if (!isEmail(email)) return { ...back, error: "Enter a valid email address.", field: "email" };
    if (!isMobile(mobile)) return { ...back, error: "Enter a 10-digit Indian mobile number.", field: "mobile" };
    const bad = weak(pass, email);
    if (bad) return { ...back, error: bad, field: "password" };
    if (await tooMany(`new:${await visitor()}`, 25, 60 * 60_000)) return { ...back, error: "Too many tries. Please wait an hour, or message us." };
    const a = await makeAccount({ name, email, mobile: mobileDigits(mobile), pass: await hashPassword(pass), proven: "", how: "signup", lang: langOf(field(f, "lang")) });
    if (!a) return { ...back, error: "This email already has an account. Sign in instead.", field: "email" };
    await log("Website", "Someone made an account");
    await openSession(a);
    after(() => accountMade(a, langOf(field(f, "lang"))));
    return null;
  });
  if (r) return r;
  redirect("/dashboard?new=1");
}

/* ------------------------------------------------------ links by email */
export type Asked = { sent?: boolean; error?: string; email?: string } | null;
/** "Forgot your password?" The answer is the same whether or not the address has an account, so nobody can find out who has one. */
export async function askPassword(_: Asked, f: FormData): Promise<Asked> {
  const email = cleanEmail(field(f, "email")).slice(0, 200);
  try {
    if (!isEmail(email)) return { email, error: "Enter a valid email address." };
    if (!mailOn()) return { email, error: FAILED };
    if (await tooMany(`forgot:${await visitor()}`, 10)) return { email, error: SLOW };
    after(async () => {
      const a = await accountByEmail(email);
      if (a && !a.off && !(await tooMany(`forgot:${a.id}`, 3, 60 * 60_000))) await mailPassword(a, await reads(a));
    });
    return { sent: true, email };
  } catch (e) {
    console.error("Password link failed:", e instanceof Error ? e.message : e);
    return { email, error: FAILED };
  }
}
const OLD_LINK = "This link has expired or was already used. Ask for a new one.";
export async function openReset(token: string): Promise<{ email: string } | null> {
  if (await tooMany(`invite:${await visitor()}`, 40)) return null;
  const a = await readLink("pass", token);
  return a && { email: a.email };
}
/** Sets the new password. Opening the link shows that the address is theirs. */
export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  const token = field(f, "token"), pass = field(f, "password");
  const r = await safely({}, async () => {
    if (await tooMany(`invite:${await visitor()}`, 40)) return { error: SLOW };
    const a = await readLink("pass", token);
    if (!a) return { error: OLD_LINK };
    const bad = weak(pass, a.email);
    if (bad) return { error: bad, field: "password" };
    const hash = await hashPassword(pass);
    if (!(await takeInvite(token))) return { error: OLD_LINK };
    if (!a.proven) await shutOut(a);
    const now = await editAccount(a.id, (x) => ({ ...x, pass: hash, gen: x.gen + 1 }));
    if (!now) return { error: OLD_LINK };
    await prove(now, "email");
    await joinKnown(now);
    await openSession((await store.get<Account>("account", a.id)) ?? now);
    after(async () => passwordChanged(now, await reads(now)));
    return null;
  });
  if (r) return r;
  redirect("/dashboard");
}
/**
 * The button in "Confirm your email address". It only counts for someone who is signed in to that
 * account: otherwise the owner of an address could confirm an account a stranger made with it.
 */
export async function confirmEmail(token: string): Promise<"done" | "signin" | "old"> {
  try {
    if (await tooMany(`invite:${await visitor()}`, 40)) return "old";
    const a = await readLink("mail", token), me = await getAccount();
    if (!a) return me?.proven ? "done" : "old";
    if (me?.id !== a.id) return "signin";
    if (!(await takeInvite(token))) return "old";
    await prove(a, "email");
    await joinKnown(a);
    return "done";
  } catch (e) {
    console.error("Confirming failed:", e instanceof Error ? e.message : e);
    return "old";
  }
}

export async function signOut() {
  await closeSession();
  redirect("/login");
}
export async function lookAround() {
  await startLooking();
  redirect("/dashboard");
}

/** Where to send the browser for Google, or a problem to show */
export async function googleStart(purpose: "in" | "join" | "add", invite = "", lang = "en"): Promise<{ url?: string; error?: string }> {
  try {
    if (!googleOn()) return { error: FAILED };
    if (await tooMany(`google:${await visitor()}`, 30)) return { error: SLOW };
    if (purpose === "add" && !(await getAccount())) return { error: "Please sign in again." };
    if (purpose === "join" && !(await readInvite(invite))) return { error: "This link has expired or was already used. Ask your coach for a new one." };
    return { url: await goToGoogle(purpose, purpose === "join" ? invite : "", langOf(lang)) };
  } catch (e) {
    console.error("Google sign-in did not start:", e instanceof Error ? e.message : e);
    return { error: FAILED };
  }
}

/* ------------------------------------------------------ the private link */
export type InviteInfo = { state: "new"; name: string; email: string; google: boolean } | { state: "password"; name: string; email: string; google: boolean } | { state: "add"; name: string; email: string } | { state: "bad" } | { state: "slow" };
export async function openInvite(token: string): Promise<InviteInfo> {
  if (await tooMany(`invite:${await visitor()}`, 40)) return { state: "slow" };
  const c = await readInvite(token);
  if (!c) return { state: "bad" };
  const name = c.name.split(" ")[0], account = c.account ? await store.get<Account>("account", c.account) : undefined;
  if (account?.off) return { state: "bad" };
  if (account) return { state: "password", name, email: account.email, google: googleOn() && !!account.google };
  const me = await getAccount();
  return me ? { state: "add", name, email: me.email } : { state: "new", name, email: c.email, google: googleOn() };
}

/** Makes the account a private link is for, or sets a new password on it */
export async function acceptInvite(_: FormState, f: FormData): Promise<FormState> {
  const token = field(f, "token"), email = cleanEmail(field(f, "email")).slice(0, 200), pass = field(f, "password");
  const gone = { email, error: "This link has expired or was already used. Ask your coach for a new one." };
  const r = await safely({ email }, async () => {
    if (await tooMany(`invite:${await visitor()}`, 40)) return { email, error: SLOW };
    const c = await readInvite(token);
    if (!c) return gone;
    let a = c.account ? await store.get<Account>("account", c.account) : undefined;
    if (a?.off) return { email, error: OFF };
    if (!a && !isEmail(email)) return { email, error: "Enter a valid email address.", field: "email" };
    const bad = weak(pass, a?.email ?? email);
    if (bad) return { email, error: bad, field: "password" };
    const hash = await hashPassword(pass);
    if (a) {
      if (!(await takeInvite(token))) return gone;
      a = await editAccount(a.id, (x) => ({ ...x, pass: hash, gen: x.gen + 1 }));
      if (!a) return gone;
      await prove(a, "coach");
      const same = a;
      after(async () => passwordChanged(same, await reads(same)));
    } else {
      const made = await makeAccount({ name: c.name, email, pass: hash, proven: "coach", how: "invite", client: c.id });
      if (!made) return { email, error: "This email already has an account. Sign in first, then open this link again.", field: "email" };
      await takeInvite(token);
      a = made;
    }
    await openSession(a);
    return null;
  });
  if (r) return r;
  redirect("/dashboard?new=1");
}

/** Already signed in with an account of their own: joins it to the client the link is for */
export async function joinInvite(token: string): Promise<Reply> {
  const a = await getAccount();
  if (!a) return { ok: false, error: "Please sign in again.", out: true };
  try {
    const c = await readInvite(token);
    if (!c) return { ok: false, error: "This link has expired or was already used. Ask your coach for a new one." };
    if (c.account && c.account !== a.id) return { ok: false, error: "This link belongs to another account." };
    if (c.id !== a.client) {
      const mine = await store.get<{ selfMade?: boolean }>("client", a.client);
      if (!mine?.selfMade || !(await takeInvite(token)) || !(await joinClients(a.client, c.id))) return { ok: false, error: "We could not join these. Please message your coach." };
      await prove({ ...a, client: c.id }, "coach");
      await log("Website", `${c.name} joined their account to their client details`);
    }
    return { ok: true };
  } catch (e) {
    console.error("Joining failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: FAILED };
  }
}

/* --------------------------------------------------- the dashboard's own */
class Say extends Error {}
/** Every change from the dashboard: only ever to the signed-in person's own record */
async function mine(fn: (a: Account) => Promise<void>): Promise<Reply> {
  try {
    const a = await getAccount();
    if (!a) return { ok: false, error: "Please sign in again.", out: true };
    await fn(a);
    return { ok: true };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof Say) return { ok: false, error: e.message };
    console.error("Dashboard change failed:", e instanceof StorageError || e instanceof Error ? e.message : e);
    return { ok: false, error: "That did not save. Please try again." };
  }
}
export async function sendConfirm(): Promise<Reply> {
  return mine(async (a) => {
    if (a.proven) return;
    if (await tooMany(`confirm:${a.id}`, 4, 60 * 60_000)) throw new Say(SLOW);
    const r = await mailConfirm(a, await reads(a));
    if (!r.ok) throw new Say("The email did not go. Please try again later.");
  });
}
const change = (client: string, fn: (t: Track) => Track) => store.change<Track>("track", client, (o) => fn({ ...noTrack, ...o }));
const setIn = (list: string[], key: string, on: boolean, most: number) => (on ? (list.includes(key) ? list : [...list, key].slice(-most)) : list.filter((k) => k !== key));

export async function tick(kind: Tick, key: string, on: boolean): Promise<Reply> {
  return mine(async (a) => {
    if (typeof key !== "string" || key.length > 140) throw new Say(FAILED);
    await loadSiteNow();
    const [id, x, y] = key.split("|");
    const own = await opens(a.client);
    if (kind === "done") {
      const p = programs.find((q) => q.id === id), w = Number(x), d = Number(y);
      if (!p || !(own.programs.includes(id) || own.membership) || !(Number.isInteger(w) && w >= 1 && w <= p.weeks) || !(Number.isInteger(d) && p.week[d])) throw new Say(FAILED);
      await change(a.client, (t) => ({ ...t, done: setIn(t.done, `${id}|${w}|${d}`, on === true, 3000), started: on === true && !t.started[id] ? { ...t.started, [id]: indiaDate(Date.now()) } : t.started }));
      return;
    }
    if (!plans.some((p) => p.id === id) || !own.plans.includes(id)) throw new Say(FAILED);
    if (kind === "meals") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x ?? "") || !y) throw new Say(FAILED);
      await change(a.client, (t) => ({ ...t, meals: setIn(t.meals, key, on === true, 1500), started: on === true && !t.started[id] ? { ...t.started, [id]: indiaDate(Date.now()) } : t.started }));
    } else if (kind === "groceries") await change(a.client, (t) => ({ ...t, groceries: setIn(t.groceries, key, on === true, 500) }));
  });
}

export async function logWeight(kg: number): Promise<Reply> {
  return mine(async (a) => {
    const k = Math.round(Number(kg) * 10) / 10, d = indiaDate(Date.now());
    if (!(k >= 30 && k <= 250)) throw new Say("Enter a weight between 30 and 250 kg.");
    await editClient(a.client, (c) => ({ ...c, weights: [...c.weights.filter((w) => w.d !== d), { d, kg: k }].sort((p, q) => p.d.localeCompare(q.d)) }));
    refresh();
  });
}

async function toCoach(a: Account, words: string) {
  if (await tooMany(`say:${a.id}`, 40)) throw new Say("That is a lot of messages. Please wait a few minutes.");
  const now = Date.now();
  await store.change<Thread>("thread", a.client, (o) => ({ ...(o ?? { client: a.client }), items: [...(o?.items ?? []), { at: now, from: "client" as const, text: words, via: "Website" }].slice(-2000), unread: true, seen: now }));
  after(() => clientWrote(a.client, a.name));
}
export async function say(words: string): Promise<Reply> {
  return mine(async (a) => {
    const t = text(words, 1000);
    if (!t) throw new Say("Write something first.");
    await toCoach(a, t);
    refresh();
  });
}
export async function seen(): Promise<Reply> {
  return mine(async (a) => {
    await store.change<Thread>("thread", a.client, (o) => (o ? { ...o, seen: Date.now() } : undefined));
    refresh();
  });
}

const FEELINGS = ["Tough", "Hard", "OK", "Good", "Great"];
export async function checkIn(week: string, rating: number, note: string): Promise<Reply> {
  return mine(async (a) => {
    const n = text(note, 400);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(week)) || Math.abs(Date.parse(week) - Date.now()) > 9 * 86_400_000 || !FEELINGS[Number(rating) - 1]) throw new Say(FAILED);
    let first = false;
    await change(a.client, (t) => ((first = !t.checkins.some((c) => c.week === week)), first ? { ...t, checkins: [...t.checkins, { week, rating, note: n }].slice(-200) } : t));
    if (first) await toCoach(a, `Weekly check-in: ${FEELINGS[rating - 1]}${n ? `\n${n}` : ""}`);
    refresh();
  });
}

/* --------------------------------------------------------- their account */
export async function saveDetails(v: { name: string; mobile: string }): Promise<Reply> {
  return mine(async (a) => {
    const name = text(v?.name, 80), mobile = text(v?.mobile, 20);
    if (!name) throw new Say("Enter your name.");
    if (!isMobile(mobile)) throw new Say("Enter a 10-digit Indian mobile number.");
    await editAccount(a.id, (x) => ({ ...x, name }));
    await editClient(a.client, (c) => ({ ...c, name, mobile: mobileDigits(mobile) }));
    refresh();
  });
}
export async function setPassword(now: string, next: string): Promise<Reply> {
  return mine(async (a) => {
    if (await tooMany(`mepw:${a.id}`, 10)) throw new Say(SLOW);
    if (a.pass && !(await checkPassword(String(now).slice(0, 200), a.pass))) throw new Say("Your current password is not right.");
    const bad = weak(String(next), a.email);
    if (bad) throw new Say(bad);
    const pass = await hashPassword(String(next));
    const b = await editAccount(a.id, (x) => ({ ...x, pass, gen: x.gen + 1 }));
    if (b) await openSession(b); // stay signed in here, out everywhere else
    if (b && a.pass) after(async () => passwordChanged(b, await reads(b)));
    refresh();
  });
}
export async function signOutEverywhere() {
  const a = await getAccount();
  if (a) await editAccount(a.id, (x) => ({ ...x, gen: x.gen + 1 }));
  await closeSession();
  redirect("/login");
}
