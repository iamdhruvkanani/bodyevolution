import "server-only";
import type { Booking, Client, Order } from "@/admin/types";
import { rupee } from "@/admin/types";
import { date, dayName, when } from "@/admin/when";
import { addDays, fullDay } from "@/admin/range";
import { indiaDate, slotEnd } from "@/lib/slots";
import { accessOf, allBookings, allClients, allOrders, allThreads } from "@/server/business";
import type { Account, Track } from "@/server/clients";
import { allReviews } from "@/server/reviews";
import { store } from "@/server/store";

/** Everything on Today that waits for someone, with what it takes to finish it on the spot */
const DAY = 86_400_000;
export type Job = { key: string; who: string; what: string; href: string; sample?: boolean } & (
  | { do: "happened" | "link" | "deposit"; id: string; amount?: number }
  | { do: "reply"; id: string; words: string; /** They read it on the website, so an answer can go from here */ here: boolean }
  | { do: "follow"; id: string }
  | { do: "pay"; id: string }
  | { do: "review"; id: string; stars: number; words: string }
  | { do: "open"; label: string }
);
/** "today, 7:00 pm", in the middle of a sentence */
const mid = (slot: string, now: number) => when(slot, now).replace(/^(Today|Tomorrow|Yesterday)/, (d) => d.toLowerCase());
const isOpen = (b: Booking) => !!b.slot && (b.state === "confirmed" || b.state === "waiting");

export async function jobs(money: boolean): Promise<Job[]> {
  const now = Date.now(), today = indiaDate(now);
  const [bookings, clients, threads, orders, reviews] = await Promise.all([allBookings(), allClients(), allThreads(), money ? allOrders() : ([] as Order[]), allReviews()]);
  const who = new Map<string, Client>(clients.map((c) => [c.id, c])), call = (b: Booking) => ({ id: b.id, href: `/admin/bookings/${b.id}`, who: b.name, sample: b.sample });
  return [
    ...bookings.filter((b) => isOpen(b) && b.state === "confirmed" && slotEnd(b.slot) < now).map((b): Job => ({ ...call(b), key: `h${b.id}`, do: "happened", what: `Did the call happen? ${when(b.slot, now)}` })),
    ...threads.filter((t) => t.unread && who.has(t.client)).map((t): Job => ({ key: `r${t.client}`, id: t.client, do: "reply", href: `/admin/messages?client=${t.client}`, who: who.get(t.client)!.name, what: `Wrote ${dayName(t.items.at(-1)?.at ?? now, now).toLowerCase().replace(/^(\w{3}), /, "on $1, ")}`, words: t.items.findLast((m) => m.from === "client")?.text.slice(0, 400) ?? "", here: !!who.get(t.client)!.account, sample: t.sample })),
    ...bookings.filter((b) => isOpen(b) && b.state === "confirmed" && !b.meet && Date.parse(b.slot) > now && Date.parse(b.slot) < now + 3 * DAY).map((b): Job => ({ ...call(b), key: `l${b.id}`, do: "link", what: `Needs a call link for ${mid(b.slot, now)}` })),
    ...bookings.filter((b) => b.state === "waiting").map((b): Job => (b.slot ? { ...call(b), key: `d${b.id}`, do: "deposit", amount: b.deposit, what: `Has not paid the ${rupee(b.deposit)} deposit. Call: ${mid(b.slot, now)}` } : { ...call(b), key: `w${b.id}`, do: "open", label: "Set a time", what: `Asked for another time${b.wish ? `: ${b.wish.slice(0, 120)}` : ""}` })),
    ...reviews.filter((r) => r.state === "new").map((r): Job => ({ key: `v${r.id}`, id: r.id, do: "review", href: "/admin/reviews", who: who.get(r.client)?.name ?? (r.who || "A client"), what: `Wrote a review: ${r.stars} of 5 stars`, stars: r.stars, words: r.text, sample: r.sample })),
    ...clients.filter((c) => c.maybe && who.has(c.maybe)).map((c): Job => ({ key: `m${c.id}`, do: "open", label: "Check", href: `/admin/clients/${c.id}`, who: c.name, what: "Signed up. Is this someone you already have?" })),
    ...clients.filter((c) => c.selfMade && !c.maybe && c.createdAt > now - 3 * DAY && !threads.some((t) => t.client === c.id)).map((c): Job => ({ key: `n${c.id}`, do: "open", label: "Say hello", href: `/admin/messages?client=${c.id}`, who: c.name, what: "Made a new account" })),
    ...clients.filter((c) => c.followUp && c.followUp <= today).map((c): Job => ({ key: `f${c.id}`, id: c.id, do: "follow", href: `/admin/clients/${c.id}`, who: c.name, what: c.followUp === today ? "Follow up today" : `Follow up was due ${date(c.followUp)}`, sample: c.sample })),
    ...orders.filter((o) => o.state === "waiting").map((o): Job => ({ key: `o${o.id}`, id: o.id, do: "pay", href: o.client ? `/admin/clients/${o.client}` : "/admin/orders", who: o.name, what: `Owes ${rupee(o.total)} for ${o.items.map((i) => i.name).join(", ")}`, sample: o.sample })),
  ];
}

/** The next seven days, and whether each takes calls */
export async function week(off: (d: string) => boolean) {
  const now = Date.now(), today = indiaDate(now), bookings = (await allBookings()).filter(isOpen);
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i);
    return { date: d, off: off(d), calls: bookings.filter((b) => indiaDate(Date.parse(b.slot)) === d).map((b) => ({ id: b.id, name: b.name, slot: b.slot, meet: b.meet, waiting: b.state === "waiting", over: slotEnd(b.slot) < now })) };
  });
}

/** Active clients who could use a word from you, the most pressing first */
export async function care() {
  const now = Date.now(), soon = now + 14 * DAY;
  const [clients, bookings, threads, orders, tracks, accounts] = await Promise.all([allClients(), allBookings(), allThreads(), allOrders(), store.entries<Track>("track"), store.all<Account>("account")]);
  const track = new Map(tracks), account = new Map(accounts.map((a) => [a.client, a]));
  const out: { id: string; name: string; what: string; rank: number; href: string; sample?: boolean }[] = [];
  for (const c of clients.filter((x) => x.state === "active")) {
    const add = (what: string, rank: number, href = `/admin/clients/${c.id}`) => out.push({ id: c.id, name: c.name, what, rank, href, sample: c.sample });
    const last = track.get(c.id)?.checkins.toSorted((a, b) => a.week.localeCompare(b.week)).at(-1);
    if (last && last.rating <= 2 && Date.parse(last.week) > now - 14 * DAY) add(`Had a ${last.rating === 1 ? "tough" : "hard"} week${last.note ? `: ${last.note.slice(0, 90)}` : ""}`, 0);
    for (const a of accessOf(orders.filter((o) => o.client === c.id), now)) if (a.until > now && a.until < soon) add(`${a.name} ends ${fullDay(indiaDate(a.until))}`, 1);
    const seen = Math.max(c.createdAt, account.get(c.id)?.seen ?? 0, threads.find((t) => t.client === c.id)?.items.findLast((m) => m.from === "client")?.at ?? 0, c.weights.length ? Date.parse(c.weights.at(-1)!.d) : 0, ...bookings.filter((b) => b.client === c.id && b.state === "done" && b.slot).map((b) => Date.parse(b.slot)));
    if (seen < now - 14 * DAY) add(`Quiet for ${Math.floor((now - seen) / DAY)} days`, 2, `/admin/messages?client=${c.id}`);
    if (!c.plan.food && !c.plan.training) add("Has no written plan yet", 3);
  }
  return out.sort((a, b) => a.rank - b.rank);
}
