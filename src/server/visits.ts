import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { dayOf, DIRECT, slug, sourceOf, type Day, type Visit } from "@/admin/figures";
import { indiaDate } from "@/lib/slots";
import { tooMany, visitor } from "@/server/auth";
import { store } from "@/server/store";

/**
 * COUNTING VISITS WITHOUT KNOWING WHO. A browser gets a code made from its internet address and
 * type, mixed with a secret that is new every day. Neither the address nor the type is stored. The next
 * day the visits are added up into totals, and they and the secret are deleted, so yesterday's
 * codes cannot be made again and nobody can be followed from one day to the next.
 */
const DAY = 86_400_000;
const BOTS = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|scan|monitor|uptime|fetch|curl|wget|python|java\/|go-http|axios|node|facebookexternalhit|whatsapp\/|embedly|vercel/i;
const STEPS = /^(booking_step|booking_pay|tool_result|tool_saved|add_to_cart|begin_checkout|checkout_pay|contact|referral_opened)(:[a-z0-9][\w.-]{0,40}){0,2}$/i;
const PATH = /^\/[a-z0-9/_-]{0,100}$/i;

let salt: { d: string; s: string } | undefined;
async function saltOf(d: string) {
  if (salt?.d === d) return salt.s;
  let s = (await store.get<{ s: string }>("salt", d))?.s;
  if (!s) {
    const made = { s: randomBytes(32).toString("hex") };
    s = (await store.create("salt", d, made)) ? made.s : (await store.get<{ s: string }>("salt", d))!.s;
  }
  salt = { d, s };
  return s;
}
async function codes(d: string) {
  const h = await headers(), s = await saltOf(d), ip = await visitor();
  const code = (t: string) => createHmac("sha256", s).update(t).digest("hex").slice(0, 24);
  return { ua: h.get("user-agent") ?? "", id: code(`${ip}|${h.get("user-agent")}|${h.get("accept-language")}`), place: code(ip), city: h.get("x-vercel-ip-city") };
}

/** Too many reports a minute from one place are dropped before they cost anything */
const lately = new Map<string, { n: number; at: number }>();
function flood(place: string) {
  const now = Date.now(), x = lately.get(place);
  if (lately.size > 5000) lately.clear();
  if (!x || now - x.at > 60_000) lately.set(place, { n: 1, at: now });
  else if (++x.n > 240) return true;
  return false;
}

const cityName = (v: string | null) => {
  try {
    return decodeURIComponent(v ?? "").replace(/[^\p{L}\p{M} .'-]/gu, "").trim().slice(0, 40);
  } catch {
    return "";
  }
};

/** What a page sent. Anyone can send anything here, so everything is checked, cut short and limited. */
export async function countVisit(body: unknown) {
  const b = (body ?? {}) as { i?: unknown; lang?: unknown; dev?: unknown; from?: { host?: unknown; utm?: unknown; tag?: unknown; friend?: unknown } };
  const items = (Array.isArray(b.i) ? b.i : []).slice(0, 40).filter(Array.isArray) as unknown[][];
  if (!items.length) return;
  const now = Date.now(), d = indiaDate(now), who = await codes(d);
  if (!who.ua || BOTS.test(who.ua) || flood(who.place)) return;
  after(tidy);
  const id = `${d}:${who.id}`;
  if (!(await store.get<Visit>("visit", id)) && (await tooMany(`visits:${who.place}`, 60, 3_600_000) || await tooMany(`visits:${d}`, 20_000, DAY))) return;
  const src = sourceOf(b.from ?? {}), tag = slug(b.from?.tag);
  await store.change<Visit>("visit", id, (old) => {
    if (old && old.n >= 500) return undefined;
    const v: Visit = old
      ? { ...old, last: now, n: old.n + 1, p: old.p.map((x) => [...x]), did: [...old.did] }
      : { d, at: now, last: now, p: [], src: DIRECT, link: "", lang: "en", dev: "computer", city: cityName(who.city), did: [], n: 1 };
    // The first real source of the day counts
    if (b.from && v.src === DIRECT) {
      v.src = src;
      v.link = tag && src !== DIRECT ? `${src} / ${tag}` : "";
    }
    if (b.lang === "en" || b.lang === "hi" || b.lang === "gu") v.lang = b.lang;
    if (b.dev === "phone" || b.dev === "tablet" || b.dev === "computer") v.dev = b.dev;
    for (const [kind, name, n] of items) {
      if (typeof name !== "string") continue;
      if (kind === "v" && PATH.test(name) && v.p.length < 100) v.p.push([name, 0]);
      else if (kind === "s" && typeof n === "number" && n > 0) {
        const at = v.p.findLast(([x]) => x === name);
        if (at) at[1] = Math.min(1800, at[1] + Math.round(n));
      } else if (kind === "e" && STEPS.test(name) && !v.did.includes(name) && v.did.length < 60) v.did.push(name);
    }
    return v.p.length ? v : undefined;
  });
}

/** For someone who just sent a form or signed up: what brought this browser here today. Nothing if it was not counted. */
export async function cameFrom(): Promise<{ source?: string; link?: string }> {
  try {
    const d = indiaDate(Date.now()), s = await store.get<{ s: string }>("salt", d);
    if (!s) return {};
    const v = await store.get<Visit>("visit", `${d}:${(await codes(d)).id}`);
    return v && v.src !== DIRECT ? { source: v.src, ...(v.link && { link: v.link }) } : {};
  } catch {
    return {};
  }
}

let cleared = "";
/** Once a day: turns finished days into totals and deletes the visits, their secrets and old counters */
export async function tidy() {
  const today = indiaDate(Date.now());
  // Just after midnight something may still be on its way from yesterday
  if (cleared === today || indiaDate(Date.now() - 5 * 60_000) !== today) return;
  cleared = today;
  try {
    await clearUp(today);
  } catch (e) {
    cleared = "";
    console.error("Visits not added up:", e instanceof Error ? e.message : e);
  }
}
async function clearUp(today: string) {
  const old = new Map<string, Visit[]>();
  for (const [, v] of await store.range<Visit>("visit", "", today)) old.set(v.d, [...(old.get(v.d) ?? []), v]);
  for (const [d, visits] of old) {
    await store.create<Day>("day", d, dayOf(d, visits)); // if two do this at once, the first one counts
    await store.removeRange("visit", `${d}:`, `${d};`);
  }
  for (const [d] of await store.entries("salt")) if (d < today) await store.remove("salt", d);
  for (const [id, a] of await store.entries<{ since: number }>("attempt")) if (a.since < Date.now() - 2 * DAY) await store.remove("attempt", id);
}

/** Every day's totals from one date to another, today included. Sample days come along while samples are loaded. */
export async function visitDays(from: string, to: string): Promise<Day[]> {
  const [done, sample, raw] = await Promise.all([store.range<Day>("day", from, to), store.range<Day>("day", `s:${from}`, `s:${to}`), store.range<Visit>("visit", `${from}:`, `${to};`)]);
  const have = new Set(done.map(([d]) => d)), open = new Map<string, Visit[]>();
  for (const [, v] of raw) if (!have.has(v.d)) open.set(v.d, [...(open.get(v.d) ?? []), v]);
  return [...done.map(([, d]) => d), ...sample.map(([, d]) => d), ...[...open].map(([d, v]) => dayOf(d, v))].sort((a, b) => a.d.localeCompare(b.d));
}
/** People on the website in the last five minutes, and the page each is on */
export async function onlineNow() {
  const d = indiaDate(Date.now());
  return (await store.range<Visit>("visit", `${d}:`, `${d};`)).filter(([, v]) => v.last > Date.now() - 5 * 60_000).map(([, v]) => v.p.at(-1)![0]);
}
/** The first day anything was counted, or "" */
export const countingSince = async () => [...(await store.range("day", "2", "3")).map(([d]) => d), ...(await store.range<Visit>("visit", "2", "3")).map(([, v]) => v.d)].sort()[0] ?? "";
