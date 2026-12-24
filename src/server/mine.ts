import "server-only";
import type { Client, Thread } from "@/admin/types";
import type { Mine } from "@/client/types";
import { coach } from "@/content/coach";
import { tiers } from "@/content/membership";
import { plans } from "@/content/plans";
import { programs } from "@/content/programs";
import { slotEnd } from "@/lib/slots";
import { accessOf, allBookings, allOrders } from "@/server/business";
import { noTrack, type Account, type Track } from "@/server/clients";
import { googleOn } from "@/server/google";
import { mailOn } from "@/server/mail";
import { myReviews } from "@/server/reviews";
import { store } from "@/server/store";

/** What this account may open. Used both to draw the pages and to check what they send. */
export async function opens(client: string, now = Date.now()) {
  const orders = (await allOrders()).filter((o) => o.client === client);
  const paid = orders.filter((o) => o.state === "paid").sort((a, b) => a.at - b.at).flatMap((o) => o.items);
  const has = (kind: string, all: { id: string }[]) => [...new Set(paid.filter((i) => i.kind === kind && all.some((p) => p.id === i.ref)).map((i) => i.ref))];
  const runs = orders.filter((o) => o.state === "paid").flatMap((o) => o.items.filter((i) => i.kind === "membership").map((i) => ({ item: i, ...accessOf([{ ...o, items: [i] }], now)[0] }))).filter((r) => r.open).sort((a, b) => b.until - a.until);
  return { orders, programs: has("program", programs), plans: has("plan", plans), membership: runs[0] ?? null };
}

/** How many of the coach's messages the client has not opened or answered yet */
export function unreadIn(talk: Thread | null | undefined) {
  const items = talk?.items ?? [], lastMine = items.map((m) => m.from).lastIndexOf("client");
  return items.filter((x, i) => x.from === "coach" && i > lastMine && x.at > (talk?.seen ?? 0)).length;
}

/** Everything the signed-in person sees, and nothing about anyone else */
export async function mineOf(a: Account): Promise<Mine | null> {
  const now = Date.now();
  const c = await store.get<Client>("client", a.client);
  if (!c || c.account !== a.id) return null;
  const [own, bookings, talk, saved, reviews] = await Promise.all([opens(c.id, now), allBookings(), store.get<Thread>("thread", c.id), store.get<Track>("track", c.id), myReviews(c)]);
  const t = { ...noTrack, ...saved };
  const call = bookings.find((b) => b.client === c.id && b.slot && slotEnd(b.slot) > now && (b.state === "confirmed" || b.state === "waiting"));
  const items = talk?.items ?? [];
  const m = own.membership;
  return {
    sample: false, name: c.name || a.name, email: a.email, mobile: c.mobile, coach: coach.name, active: c.state === "active",
    plans: own.plans.map((id) => ({ id, diet: null, started: t.started[id] ?? "" })),
    programs: own.programs.map((id) => ({ id, started: t.started[id] ?? "" })).concat(m ? Object.entries(t.started).filter(([id]) => !own.programs.includes(id) && programs.some((p) => p.id === id)).map(([id, started]) => ({ id, started })) : []),
    library: !!m,
    membership: m && { name: tiers.find((x) => x.id === m.item.ref)?.name ?? m.item.name.replace(/ membership$/i, ""), price: m.item.price, since: m.since, until: m.until },
    written: c.plan.at && (c.plan.food || c.plan.training) ? c.plan : null,
    call: call ? { at: Date.parse(call.slot), state: call.state as "waiting" | "confirmed", meet: call.state === "confirmed" ? call.meet : "" } : null,
    orders: own.orders.filter((o) => o.state !== "cancelled").sort((x, y) => y.at - x.at).map((o) => ({ id: o.number, at: o.at, items: o.items.map((i) => i.name), total: o.total, state: o.state === "waiting" ? "Payment due" : o.state === "refunded" ? "Refunded" : "Paid" })),
    thread: items.map((x) => ({ from: x.from === "client" ? "me" as const : "coach" as const, at: x.at, text: x.text, own: true })),
    unread: unreadIn(talk),
    state: { done: t.done, meals: t.meals, groceries: t.groceries, weights: c.weights, checkins: t.checkins },
    reviews,
    login: { password: !!a.pass, google: !!a.google, canGoogle: googleOn(), confirm: !a.proven && mailOn() },
  };
}
