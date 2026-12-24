import "server-only";
import type { Booking, Order, OrderItem, Review, Task, Thread } from "@/admin/types";
import { emptyDay, FORM, SENT, type Day, type PageSum } from "@/admin/figures";
import { addDays } from "@/admin/range";
import { steps } from "@/content/booking";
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
      name: p.name, email: `${p.name.split(" ")[0].toLowerCase()}@example.com`, mobile: p.mobile, city: p.city, goal: p.goal, state: p.state, sample: true, source: ["instagram", "instagram", "google", "friend", "whatsapp"][i], createdAt: now - (60 - i * 9) * DAY,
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
    await store.put<Booking>("booking", id, { id, createdAt: now - (3 + who) * DAY, client: c.id, name: c.name, email: c.email, mobile: c.mobile, slot, wish: "", state, deposit: 500, paid, order: order?.id ?? "", meet, remind: ["whatsapp"], sent: paid ? ["booked"] : [], answers: { name: c.name, email: c.email, mobile: c.mobile, goal, slot }, notes: "", from: "website", source: c.source, sample: true });
  }
  await store.put<Thread>("thread", cs[0].id, { client: cs[0].id, unread: true, sample: true, items: [{ at: now - 2 * DAY, from: "coach", text: "How did the first week feel?", by: "Sample", via: "WhatsApp" }, { at: now - DAY, from: "client", text: "Good! Can I swap paneer for tofu?", via: "WhatsApp" }] });
  const task = (text: string, due: number | null, client = "", repeat: Task["repeat"] = "") => { const id = newId(), d = due === null ? "" : indiaDate(now + due * DAY); return store.put<Task>("task", id, { id, at: now, text, due: d, repeat, start: d, client, who: "", by: "", done: 0, sample: true }); };
  await Promise.all([task("Send the new shopping list", 0, cs[0].id), task("Ask about the knee before the next call", -1, cs[1].id), task("Post a reel about protein", 1, "", "week"), task("Take photos for the results page", null)]);
  // Marked as samples, so they never reach the website (src/server/reviews.ts)
  const review = (c: (typeof cs)[number], days: number, stars: number, about: string, what: string, state: Review["state"], text: string, reply = "") => { const id = newId(); return store.put<Review>("review", id, { id, at: now - days * DAY, client: c.id, who: c.name.split(" ")[0], city: c.city, stars, text, about, what, state, reply, from: "client", agreedAt: now - days * DAY, sample: true }); };
  await Promise.all([review(cs[0], 1, 5, "call", "Consultation", "new", "The call was friendly and clear. I finally know what to eat on work days."), review(cs[1], 6, 4, `program:${item("program", 1).ref}`, item("program", 1).name, "shown", "Good plan and easy to follow. The first week was hard for me.", "Thank you. The first week is the hardest one.")]);
  await addSampleVisits(indiaDate(now));
}

/** 120 days of invented visits, only as totals. The numbers are the same every time. */
async function addSampleVisits(today: string) {
  let seed = 7;
  const dice = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), about = (n: number) => Math.round(n * (0.8 + dice() * 0.4));
  const pages: [string, number, number][] = [["/", 0.72, 48], ["/workout-programs", 0.3, 55], ["/membership", 0.22, 62], ["/transformations", 0.2, 40], ["/free-tools", 0.26, 95], ["/about", 0.14, 35], ["/blog", 0.1, 30], [FORM, 0.13, 170], ["/contact", 0.06, 28]];
  const share = (n: number, parts: Record<string, number>) => Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, about(n * p)]).filter(([, x]) => x));
  for (let i = 0; i < 120; i++) {
    const d = addDays(today, -i), week = new Date(d).getUTCDay(), n = Math.max(6, about((62 - i * 0.28) * (week === 0 || week === 6 ? 1.3 : 1))), day: Day = { ...emptyDay(d), sample: true, people: n, one: about(n * 0.38) };
    // About as many as the sample bookings
    const sent = dice() < 0.22 ? 1 : 0, reel = dice() < 0.6;
    for (const [path, p, s] of pages) {
      const u = path === FORM ? Math.max(sent, about(n * p)) : Math.min(n, about(n * p)), v = about(u * 1.25);
      day.pages[path] = { v, u, s: v * about(s), t: v, i: about(u * (path === "/" ? 0.8 : 0.25)), o: about(u * 0.35), f: path === FORM || dice() < p + 0.2 ? sent : 0 } satisfies PageSum;
      day.views += v;
    }
    day.hours = [1, 0, 0, 0, 0, 2, 4, 6, 5, 4, 4, 4, 5, 5, 4, 4, 5, 6, 7, 9, 11, 10, 6, 3].map((w) => Math.round((n * w) / 110));
    day.from = Object.fromEntries(Object.entries({ instagram: 0.44, google: 0.2, whatsapp: 0.12, direct: 0.16, friend: 0.05, youtube: 0.03 }).map(([k, p], x) => [k, [about(n * p), sent && x === (reel ? 0 : 2) ? 1 : 0]]));
    day.links = { "instagram / bio": [about(n * 0.28), reel ? sent : 0] };
    day.lang = share(n, { en: 0.68, hi: 0.14, gu: 0.18 });
    day.dev = share(n, { phone: 0.82, computer: 0.15, tablet: 0.03 });
    day.city = share(n, { Ahmedabad: 0.38, Surat: 0.17, Mumbai: 0.12, Vadodara: 0.1, Pune: 0.06 });
    const open = day.pages[FORM].u, keep = [0.6, 0.5, 0.34, 0.26, 0.2, 0.14, 0.1, 0.08];
    steps.forEach((s, k) => (day.did[`booking_step:${s.id}`] = Math.max(sent, Math.round(open * (keep[k] ?? 0.08)))));
    Object.assign(day.did, { [SENT]: sent }, share(n, { "tool_result:macros": 0.12, "tool_result:bmi": 0.09, "tool_result:calories": 0.06, "tool_result:protein": 0.04, "tool_saved:macros:whatsapp": 0.03, "contact:whatsapp": 0.03, "contact:form-site": 0.02, "add_to_cart:program:home-starter": 0.04, begin_checkout: 0.02, checkout_pay: 0.01 }));
    await store.put<Day>("day", `s:${d}`, day);
  }
}

export async function removeSamples() {
  await store.removeRange("day", "s:", "s;");
  for (const b of (await allBookings()).filter((x) => x.sample)) {
    await freeSlot(b.slot, b.id);
    await store.remove("booking", b.id);
  }
  for (const o of (await allOrders()).filter((x) => x.sample)) await store.remove("order", o.id);
  for (const t of (await store.all<Task>("task")).filter((x) => x.sample)) await store.remove("task", t.id);
  for (const r of (await store.all<Review>("review")).filter((x) => x.sample)) await store.remove("review", r.id);
  for (const t of (await allThreads()).filter((x) => x.sample)) await store.remove("thread", t.client);
  for (const c of (await allClients()).filter((x) => x.sample)) {
    await store.remove("thread", c.id);
    await store.remove("client", c.id);
  }
}
