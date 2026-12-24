import "server-only";
import { cache } from "react";
import type { Booking, Client, Order, OrderItem, Thread } from "@/admin/types";
import { consultation } from "@/content/booking";
import { programs } from "@/content/programs";
import { tiers } from "@/content/membership";
import { plans } from "@/content/plans";
import { mobileDigits, type Answers } from "@/lib/booking";
import { newId } from "@/server/auth";
import { store } from "@/server/store";

/** Reads and rules for bookings, clients and orders. Callers must check who is asking first (need() in auth.ts).
    cache(): while one page is made each list is read once, however many parts of it ask. Never change these lists in place. */
export const allBookings = cache(async () => (await store.all<Booking>("booking")).sort((a, b) => (a.slot || "9").localeCompare(b.slot || "9") || b.createdAt - a.createdAt));
export const allClients = cache(async () => (await store.all<Client>("client")).sort((a, b) => a.name.localeCompare(b.name)));
export const allOrders = cache(async () => (await store.all<Order>("order")).sort((a, b) => b.at - a.at));
export const allThreads = cache(async () => (await store.all<Thread>("thread")).sort((a, b) => (b.items.at(-1)?.at ?? 0) - (a.items.at(-1)?.at ?? 0)));

export const emptyClient = (over: Partial<Client>): Client => ({ id: newId(), createdAt: Date.now(), name: "", email: "", mobile: "", city: "", goal: "", state: "lead", followUp: "", plan: { food: "", training: "", at: 0 }, notes: [], weights: [], ...over });

/** The client with this email or number, or a new one */
export async function clientFor(who: { name: string; email: string; mobile: string; city?: string; goal?: string; sample?: boolean }) {
  const email = who.email.trim().toLowerCase();
  const mobile = mobileDigits(who.mobile);
  // Never someone who only typed this email when signing up: it may not be theirs. And someone with an
  // account can type any mobile number into it, so a number alone does not lead to them.
  const known = (await allClients()).find((c) => !c.sample && !c.unproven && ((email && c.email === email) || (mobile && !c.account && c.mobile === mobile && c.name.toLowerCase() === who.name.trim().toLowerCase())));
  if (known) return known;
  const c = emptyClient({ name: who.name.trim(), email, mobile, city: who.city ?? "", goal: who.goal ?? "", ...(who.sample && { sample: true }) });
  await store.put("client", c.id, c);
  return c;
}

export async function nextNumber() {
  const n = await store.change<{ n: number }>("setting", "order-number", (o) => ({ n: (o?.n ?? 1000) + 1 }));
  return `BE-${n!.n}`;
}
export async function makeOrder(o: Omit<Order, "id" | "number">) {
  const order: Order = { ...o, id: newId(), number: await nextNumber() };
  await store.put("order", order.id, order);
  return order;
}
export const depositItem = (amount: number): OrderItem => ({ kind: "deposit", ref: "", name: "Consultation deposit", price: amount });

/** What someone has bought and can still use, worked out from their paid orders */
export function accessOf(orders: Order[], now = Date.now()) {
  return orders
    .filter((o) => o.state === "paid")
    .flatMap((o) =>
      o.items.flatMap((i) => {
        if (i.kind !== "membership") return i.kind === "program" || i.kind === "plan" ? [{ name: i.name, since: o.at, until: 0, open: true }] : [];
        const months = tiers.find((t) => t.id === i.ref)?.months ?? 1;
        const end = new Date(o.at);
        end.setMonth(end.getMonth() + months);
        return [{ name: i.name, since: o.at, until: end.getTime(), open: end.getTime() > now }];
      }),
    );
}

/** Things that can be sold, for the order form */
export const catalogue = (): OrderItem[] => [
  ...programs.map((p) => ({ kind: "program" as const, ref: p.id, name: p.name, price: p.price })),
  ...plans.map((p) => ({ kind: "plan" as const, ref: p.id, name: p.name, price: p.price })),
  ...tiers.map((t) => ({ kind: "membership" as const, ref: t.id, name: `${t.name} membership`, price: t.price })),
  depositItem(consultation.deposit),
];

/** Holds a time for one booking. false = someone else has it. */
export const holdSlot = (slot: string, booking: string) => store.create("slot", slot, { booking });
export async function freeSlot(slot: string, booking: string) {
  if (slot && (await store.get<{ booking: string }>("slot", slot))?.booking === booking) await store.remove("slot", slot);
}
export const takenSlots = async () => {
  const now = Date.now();
  return (await store.entries("slot")).map(([at]) => at).filter((at) => Date.parse(at) > now);
};

export const answerText = (a: Answers, id: string) => [a[id] ?? ""].flat().join(", ").trim();
