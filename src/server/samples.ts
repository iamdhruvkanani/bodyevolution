import "server-only";
import type { Booking, Order, OrderItem, Thread } from "@/admin/types";
import { indiaDate } from "@/lib/slots";
import { newId } from "@/server/auth";
import { allBookings, allClients, allOrders, allThreads, catalogue, depositItem, emptyClient, freeSlot, holdSlot, makeOrder } from "@/server/business";
import { store } from "@/server/store";

/** Invented people, to see how the admin looks with work in it. Each is marked as a sample and all go away with one button. */
const DAY = 86_400_000;
const people = [
  { name: "Asha Sample", mobile: "9000000001", city: "Ahmedabad", goal: "Lose fat", state: "active", kg: 72 },
  { name: "Rohan Sample", mobile: "9000000002", city: "Surat", goal: "Build muscle", state: "active", kg: 64 },
  { name: "Meera Sample", mobile: "9000000003", city: "Pune", goal: "Eat better with PCOS", state: "lead", kg: 78 },
  { name: "Imran Sample", mobile: "9000000004", city: "Mumbai", goal: "Get stronger and fitter", state: "lead", kg: 81 },
  { name: "Divya Sample", mobile: "9000000005", city: "Vadodara", goal: "Feel healthier overall", state: "paused", kg: 69 },
] as const;

export async function addSamples() {
  if ((await allClients()).some((c) => c.sample)) return;
  const now = Date.now();
  const at = (days: number, time: string) => new Date(`${indiaDate(now + days * DAY)}T${time}:00+05:30`).toISOString();
  const cs = people.map((p, i) =>
    emptyClient({
      name: p.name, email: `${p.name.split(" ")[0].toLowerCase()}@example.com`, mobile: p.mobile, city: p.city, goal: p.goal, state: p.state, sample: true, createdAt: now - (60 - i * 9) * DAY,
      followUp: i === 1 ? indiaDate(now) : i === 4 ? indiaDate(now - 2 * DAY) : "",
      weights: p.state === "active" ? Array.from({ length: 7 }, (_, w) => ({ d: indiaDate(now - (6 - w) * 7 * DAY), kg: Math.round((p.kg + (i === 0 ? -0.6 : 0.4) * w + (w % 2 ? 0.2 : -0.1)) * 10) / 10 })) : [],
      notes: i === 0 ? [{ at: now - 6 * DAY, by: "Sample", text: "Sleeps late on weekdays. Moved dinner to 8 pm." }] : [],
      plan: i === 0 ? { food: "Breakfast: moong chilla with curd\nLunch: 2 roti, dal, sabzi, salad\nSnack: roasted chana\nDinner: paneer bhurji, 1 roti", training: "Mon, Wed, Fri: Home Starter, week 3\nWalk 8,000 steps on the other days", at: now - 6 * DAY } : { food: "", training: "", at: 0 },
    }),
  );
  for (const c of cs) await store.put("client", c.id, c);
  const buy = (c: (typeof cs)[number], item: OrderItem, days: number, method: string, state: Order["state"] = "paid") => makeOrder({ at: now + days * DAY, client: c.id, name: c.name, items: [item], total: item.price, method, state, note: "", sample: true });
  const [goods, deposit] = [catalogue(), depositItem(500)];
  const item = (kind: string, n = 0) => goods.filter((g) => g.kind === kind)[n] ?? deposit;
  await buy(cs[0], item("program"), -20, "UPI");
  await buy(cs[0], item("membership"), -5, "UPI");
  await buy(cs[1], item("program", 1), -48, "Bank transfer");
  await buy(cs[4], item("membership", 1), -75, "Card");
  await buy(cs[4], item("program"), -100, "UPI", "refunded");

  const calls: [number, number, string, Booking["state"], boolean, string][] = [
    [0, 0, "18:00", "confirmed", true, "https://meet.google.com/sample-link"],
    [1, 0, "19:00", "confirmed", true, ""],
    [2, 1, "08:00", "waiting", false, ""],
    [3, 3, "17:00", "waiting", false, ""],
    [0, -14, "17:00", "done", true, "https://meet.google.com/sample-link"],
    [4, -1, "09:00", "confirmed", true, "https://meet.google.com/sample-link"],
  ];
  for (const [who, days, time, state, paid, meet] of calls) {
    const c = cs[who], id = newId(), slot = at(days, time);
    if (!(await holdSlot(slot, id))) continue;
    const order = paid ? await buy(c, deposit, Math.min(days - 2, -1), "UPI") : null;
    const goal = ["fat-loss", "muscle-gain", "pcos", "strength", "health"][who];
    await store.put<Booking>("booking", id, { id, createdAt: now - (3 + who) * DAY, client: c.id, name: c.name, email: c.email, mobile: c.mobile, slot, wish: "", state, deposit: 500, paid, order: order?.id ?? "", meet, remind: ["whatsapp"], sent: paid ? ["booked"] : [], answers: { name: c.name, email: c.email, mobile: c.mobile, goal, slot }, notes: "", from: "website", sample: true });
  }
  await store.put<Thread>("thread", cs[0].id, { client: cs[0].id, unread: true, sample: true, items: [{ at: now - 2 * DAY, from: "coach", text: "How did the first week feel?", by: "Sample", via: "WhatsApp" }, { at: now - DAY, from: "client", text: "Good! Can I swap paneer for tofu?", via: "WhatsApp" }] });
}

export async function removeSamples() {
  for (const b of (await allBookings()).filter((x) => x.sample)) {
    await freeSlot(b.slot, b.id);
    await store.remove("booking", b.id);
  }
  for (const o of (await allOrders()).filter((x) => x.sample)) await store.remove("order", o.id);
  for (const t of (await allThreads()).filter((x) => x.sample)) await store.remove("thread", t.client);
  for (const c of (await allClients()).filter((x) => x.sample)) {
    await store.remove("thread", c.id);
    await store.remove("client", c.id);
  }
}
