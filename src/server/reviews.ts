import "server-only";
import { createHash } from "node:crypto";
import { cache } from "react";
import type { Client, Review } from "@/admin/types";
import type { MyReviews } from "@/client/types";
import { features } from "@/config/features";
import { getSiteUrl } from "@/config/site";
import { starWords, type ClientReview } from "@/content/client-reviews";
import { coach } from "@/content/coach";
import { indiaDate, slotEnd } from "@/lib/slots";
import { allBookings, allClients, allOrders, catalogue } from "@/server/business";
import { editClient, reviewLink, type Account } from "@/server/clients";
import { publishReviews } from "@/server/content";
import { mailOn, mailSwitches, sendLetter } from "@/server/mail";
import { store } from "@/server/store";

/**
 * REVIEWS. Only someone who had a call or paid for something can write one, about
 * that thing, once (they can change it later). You read it first. What is approved is
 * copied into the website's content, without anything that says who the client is.
 */
const DAY = 86_400_000;
export const allReviews = cache(async () => (await store.all<Review>("review")).sort((a, b) => b.at - a.at));

/** "membership" stands for every length of it */
const aboutOf = (kind: string, ref: string) => (kind === "membership" ? "membership" : `${kind}:${ref}`);
/** Everything a review can be about, for adding one by hand */
export const reviewThings = () => [{ about: "call", what: "Consultation" }, ...catalogue().filter((i) => i.kind === "program" || (i.kind === "plan" && features.dietPlans)).map((i) => ({ about: aboutOf(i.kind, i.ref), what: i.name })), { about: "membership", what: "Membership" }];

/** What this client really had, so what they may write about */
export async function thingsFor(client: string) {
  const [bookings, orders] = await Promise.all([allBookings(), allOrders()]), names = new Map(catalogue().map((i) => [aboutOf(i.kind, i.ref), i.name]));
  const out = new Map<string, string>();
  if (bookings.some((b) => b.client === client && b.state === "done")) out.set("call", "Consultation");
  for (const i of orders.filter((o) => o.client === client && o.state === "paid").flatMap((o) => o.items)) if (i.kind === "program" || i.kind === "plan" || i.kind === "membership") { const a = aboutOf(i.kind, i.ref); out.set(a, a === "membership" ? "Membership" : names.get(a) ?? i.name); }
  return [...out].map(([about, what]) => ({ about, what }));
}

/** The three ways their name can be shown */
export function namesFor(name: string) {
  const [first = "", ...rest] = name.trim().split(/\s+/), last = rest.at(-1)?.match(/^\p{L}\p{M}*/u)?.[0];
  return [...new Set([last ? `${first} ${last.toUpperCase()}.` : "", first].filter(Boolean)), ""];
}

export async function myReviews(c: Client): Promise<MyReviews> {
  const [things, all] = await Promise.all([thingsFor(c.id), allReviews()]), mine = all.filter((r) => r.client === c.id && r.from === "client");
  // Something they wrote about stays in the list, even if the order was refunded since
  for (const r of mine) if (!things.some((t) => t.about === r.about)) things.push({ about: r.about, what: r.what });
  return { names: namesFor(c.name), city: c.city, things: things.map((t) => { const r = mine.find((x) => x.about === t.about); return { ...t, mine: r ? { stars: r.stars, text: r.text, who: r.who, city: r.city, state: r.state, reply: r.reply } : null }; }) };
}

/** Saves what a client wrote. It waits for you, even when an earlier version was already on the website. */
export async function keepReview(c: Client, v: { about: string; stars: number; text: string; who: string; city: string }) {
  const all = await allReviews(), old = all.find((r) => r.client === c.id && r.about === v.about && r.from === "client");
  if (old && old.stars === v.stars && old.text === v.text && old.who === v.who && old.city === v.city) return null;
  const what = (await thingsFor(c.id)).find((t) => t.about === v.about)?.what ?? old?.what;
  if (!what) return undefined;
  // Made from the client and the thing, so pressing twice cannot save it twice. It says nothing about who they are.
  const id = old?.id ?? createHash("sha256").update(`${c.id}|${v.about}`).digest("hex").slice(0, 20), now = Date.now();
  await store.change<Review>("review", id, (o) => ({ reply: "", ...o, id, at: now, client: c.id, ...v, what, state: "new", why: undefined, from: "client", agreedAt: now, ...(c.sample && { sample: true }) }));
  if (old?.state === "shown") await putOnWebsite();
  return { first: !old, words: starWords[v.stars - 1] };
}

/** Copies the approved ones to the website. Call after every change to a review, from an action. */
export async function putOnWebsite() {
  const list = (await store.all<Review>("review")).filter((r) => r.state === "shown" && !r.sample).sort((a, b) => Number(!!b.pin) - Number(!!a.pin) || b.at - a.at);
  await publishReviews(list.map((r): ClientReview => ({ id: r.id, at: r.at, who: r.who, city: r.city, stars: r.stars, text: r.text, about: r.about, what: r.what, reply: r.reply, ...(r.pin && { pin: true }) })));
}
export async function dropReviewsOf(client: string) {
  for (const r of (await store.all<Review>("review")).filter((x) => x.client === client)) await store.remove("review", r.id);
  for (const k of ["review", "reviewmail"]) await store.remove("invite", `${k}-${client}`);
  await putOnWebsite();
}

/* -------------------------------------------------------------- asking */
const mailTo = async (c: Client) => { const a = c.account ? await store.get<Account>("account", c.account) : undefined; return a && !a.off ? a.email : c.email; };
/** Sends the letter with their private link */
export async function mailAsk(c: Client, id: "review-call" | "review-later") {
  const email = await mailTo(c);
  return sendLetter(id, { email, name: c.name, lang: c.lang }, { coach: coach.name }, { link: `${getSiteUrl()}/review#${await reviewLink(c.id, "Website", true)}`, secret: true });
}
/**
 * Asks by email: once, three days after a call, and once, four weeks after buying a
 * program or membership. By day only, never samples, never someone who already wrote,
 * and nobody whose call or order was longer ago than the short time after that.
 */
export async function askForReviews() {
  const now = Date.now(), hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(now));
  if (!features.showReviews || !mailOn() || hour < 10 || hour >= 20 || !(await mailSwitches()).reviews) return 0;
  const [clients, bookings, orders, reviews] = await Promise.all([allClients(), allBookings(), allOrders(), allReviews()]);
  const ago = (at: number, from: number, to: number) => now - at >= from * DAY && now - at < to * DAY;
  let sent = 0;
  for (const c of clients) {
    if (c.sample || !(c.email || c.account)) continue;
    const wrote = reviews.filter((r) => r.client === c.id), lately = Math.max(0, ...Object.values(c.asked ?? {})) > now - 14 * DAY;
    if (lately) continue;
    const kind = !c.asked?.call && !wrote.length && bookings.some((b) => b.client === c.id && b.state === "done" && b.slot && ago(slotEnd(b.slot), 3, 10)) ? "call"
      : !c.asked?.later && !wrote.some((r) => r.about !== "call") && orders.some((o) => o.client === c.id && o.state === "paid" && o.items.some((i) => i.kind === "program" || i.kind === "membership") && ago(o.at, 28, 42)) ? "later" : null;
    if (!kind) continue;
    // Marked first, so two runs at once cannot both send it. If it does not go it is not tried again: you can still ask by hand.
    let won = false;
    await editClient(c.id, (o) => ((won = !o.asked?.[kind]), won ? { ...o, asked: { ...o.asked, [kind]: now } } : o));
    if (won && (await mailAsk(c, kind === "call" ? "review-call" : "review-later")).ok) sent++;
  }
  return sent;
}

/** Days since, for "Asked 3 days ago" */
export const askedOn = (c: Client) => { const at = Math.max(0, ...Object.values(c.asked ?? {})); return at ? indiaDate(at) : ""; };
