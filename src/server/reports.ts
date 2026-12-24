import "server-only";
import { addUp, FORM, SENT, sourceName, DIRECT, type Day } from "@/admin/figures";
import { addDays, points, within, type Range, type Span } from "@/admin/range";
import { rupee, type Booking, type Client, type Order, type OrderItem, type Thread } from "@/admin/types";
import { legalRoutes, liveNavItems } from "@/config/site";
import { posts } from "@/content/blog";
import { review, steps } from "@/content/booking";
import { plans } from "@/content/plans";
import { programs } from "@/content/programs";
import { toolNames } from "@/content/tools";
import { formatDate } from "@/i18n/dates";
import { indiaDate, slotEnd } from "@/lib/slots";
import { accessOf, allBookings, allClients, allOrders, allThreads, answerText } from "@/server/business";
import { can, type Me } from "@/server/auth";
import type { Account, Track } from "@/server/clients";
import { store } from "@/server/store";
import { countingSince, onlineNow, visitDays } from "@/server/visits";

/** The figures behind /admin/reports. Every function takes a range and answers for it and for the time before. */
export type Row = { id: string; name: string; n: number; was?: number; note?: string };
const DAY = 86_400_000;
/** The reports someone may open. Editors see the website's figures, coaches also calls and clients, owners everything. */
export function tabsFor(me: Pick<Me, "role">): [string, string][] {
  const work = can(me, "business");
  return [["overview", "Overview"], ["visitors", "Visitors"], ["pages", "Pages"], ["form", "Booking form"], ...(work ? ([["calls", "Calls"], ["clients", "Clients"]] as [string, string][]) : []), ...(can(me, "money") ? ([["money", "Money"]] as [string, string][]) : []), ["links", "Links"]];
}
const inc = (m: Map<string, number>, k: string, by = 1) => m.set(k, (m.get(k) ?? 0) + by);
const count = <T>(list: T[], key: (x: T) => string, by: (x: T) => number = () => 1) => {
  const m = new Map<string, number>();
  for (const x of list) inc(m, key(x), by(x));
  return m;
};
/** Two counts as one list, the largest first */
const ranked = (now: Map<string, number>, was: Map<string, number> = new Map(), name: (id: string) => string = (x) => x): Row[] => [...now].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, name: name(id), n, was: was.get(id) ?? 0 }));
const pct = (a: number, b: number) => (b ? a / b : 0);

/* ------------------------------------------------------------- the website */
/** Every address the website has, with a name people know it by */
export function pageNames() {
  const m = new Map<string, string>([["/", "Home"], [FORM, "Consultation form"], ["/cart", "Cart"], ["/checkout", "Checkout"], ["/diet-plans", "Diet plans"], ["/blog", "Blog"], ["/contact", "Contact"], ["/reviews", "Reviews"]]);
  for (const x of [...liveNavItems, ...legalRoutes]) if (!m.has(x.href)) m.set(x.href, x.label);
  for (const p of programs) m.set(`/workout-programs/${p.id}`, p.name);
  for (const p of plans) m.set(`/diet-plans/${p.id}`, p.name);
  for (const p of posts) m.set(`/blog/${p.slug}`, p.title);
  return m;
}
export type PageRow = { path: string; name: string; people: number; was: number; views: number; seconds: number; first: number; last: number; sent: number };
const langs: Record<string, string> = { en: "English", hi: "Hindi", gu: "Gujarati" };
const devs: Record<string, string> = { phone: "Phone", tablet: "Tablet", computer: "Computer" };
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const weekday = (d: string) => (new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7;

export async function websiteReport(r: Range) {
  const [days, since, online] = await Promise.all([visitDays(r.was.from, r.to), countingSince(), onlineNow()]);
  const list = days.filter((d) => within(r, d.d)), before = days.filter((d) => within(r.was, d.d));
  const now = addUp(list), was = addUp(before), names = pageNames();
  const per = (f: (d: Day) => number) => points(r, count(days, (d) => d.d, f));
  const pair = (k: "from" | "links", name: (x: string) => string): (Row & { sent: number })[] => Object.entries(now[k]).sort((a, b) => b[1][0] - a[1][0]).map(([id, [n, sent]]) => ({ id, name: name(id), n, was: was[k][id]?.[0] ?? 0, sent }));
  const one = (k: "lang" | "dev" | "city", name: (x: string) => string) => ranked(new Map(Object.entries(now[k])), new Map(Object.entries(was[k])), name);
  const pages: PageRow[] = Object.entries(now.pages).map(([path, p]) => ({ path, name: names.get(path) ?? path, people: p.u, was: was.pages[path]?.u ?? 0, views: p.v, seconds: p.t ? p.s / p.t : 0, first: p.i, last: p.o, sent: p.f })).sort((a, b) => b.people - a.people);
  const did = (k: string) => now.did[k] ?? 0, did0 = (k: string) => was.did[k] ?? 0;
  const starts = (key: string, name: (x: string) => string) => ranked(new Map(Object.entries(now.did).filter(([k]) => k.startsWith(`${key}:`)).map(([k, n]) => [k.slice(key.length + 1), n])), new Map(Object.entries(was.did).filter(([k]) => k.startsWith(`${key}:`)).map(([k, n]) => [k.slice(key.length + 1), n])), name);
  const opened = now.pages[FORM]?.u ?? 0, opened0 = was.pages[FORM]?.u ?? 0;
  const seconds = (d: Day) => pct(Object.values(d.pages).reduce((n, p) => n + p.s, 0), d.people);
  const parts = Array(7).fill(0) as number[], partDays = Array(7).fill(0) as number[];
  for (const d of list) parts[weekday(d.d)] += d.people;
  // Days before the counting began would pull the averages down
  const began = days.reduce((a, d) => (d.d < a ? d.d : a), since || r.to);
  for (let d = r.from > began ? r.from : began; d <= r.to; d = addDays(d, 1)) partDays[weekday(d)]++;
  return {
    since, online: ranked(count(online, (p) => names.get(p) ?? p)), onlineCount: online.length, sample: days.some((d) => d.sample),
    people: now.people, people0: was.people, views: now.views, views0: was.views, each: pct(now.views, now.people), each0: pct(was.views, was.people), seconds: seconds(now), seconds0: seconds(was), one: pct(now.one, now.people), one0: pct(was.one, was.people),
    peopleLine: per((d) => d.people), viewsLine: per((d) => d.views),
    from: pair("from", sourceName), links: pair("links", (x) => { const [s, t] = x.split(" / "); return t ? `${sourceName(s)}, ${t}` : x; }),
    lang: one("lang", (x) => langs[x] ?? x), dev: one("dev", (x) => devs[x] ?? x), city: one("city", (x) => x),
    hours: now.hours.map((n, h) => { const t = `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`; return { label: h % 6 === 0 ? t : "", full: `${t} to ${(h + 1) % 12 || 12} ${(h + 1) % 24 < 12 ? "am" : "pm"}`, n }; }),
    weekdays: weekdays.map((w, i) => ({ label: w.slice(0, 3), full: `${w}, on average`, n: Math.round(pct(parts[i], partDays[i]) * 10) / 10 })),
    pages: pages.filter((p) => names.has(p.path)), lost: pages.filter((p) => !names.has(p.path)).map((p) => ({ id: p.path, name: p.path, n: p.views })),
    // The last step ticks the boxes and sends, so it is reached by whoever finished the one before
    form: [{ name: "Opened the form", n: opened, was: opened0 }, ...steps.map((s) => ({ name: `Finished "${s.short}"`, n: did(`booking_step:${s.id}`), was: did0(`booking_step:${s.id}`) })), { name: `Sent it from "${review.short}"`, n: did(SENT), was: did0(SENT) }],
    tools: starts("tool_result", (x) => toolNames[x as keyof typeof toolNames] ?? x),
    saved: starts("tool_saved", (x) => { const [t, via] = x.split(":"); return `${toolNames[t as keyof typeof toolNames] ?? t}, by ${via === "coach" ? "message to the coach" : sourceName(via)}`; }),
    cart: starts("add_to_cart", (x) => names.get(`/workout-programs/${x.split(":")[1]}`) ?? names.get(`/diet-plans/${x.split(":")[1]}`) ?? x.replace(":", ", ")),
    shop: [{ name: "Added something to the cart", n: Math.max(0, ...Object.entries(now.did).filter(([k]) => k.startsWith("add_to_cart")).map(([, n]) => n)) }, { name: "Went to checkout", n: did("begin_checkout") }, { name: "Pressed pay", n: did("checkout_pay") }],
    contact: starts("contact", (x) => ({ "form-site": "Message from the contact page", "form-whatsapp": "Contact page, by WhatsApp", "form-email": "Contact page, by email", phone: "Phone number", email: "Email address" })[x] ?? sourceName(x)),
  };
}
export type Website = Awaited<ReturnType<typeof websiteReport>>;

/* ------------------------------------------------------------------- calls */
const slotDay = (b: Booking) => (b.slot ? indiaDate(Date.parse(b.slot)) : "");
const goalName = (id: string) => steps.flatMap((s) => s.questions).find((q) => q.id === "goal")?.options?.find((o) => o.id === id)?.label ?? id;

export async function callsReport(r: Range) {
  const [all, orders] = await Promise.all([allBookings(), allOrders()]), now = Date.now();
  const forms = (s: Span) => all.filter((b) => b.from === "website" && within(s, indiaDate(b.createdAt)));
  const calls = (s: Span) => all.filter((b) => b.slot && slotEnd(b.slot) < now && within(s, slotDay(b)));
  const [f, f0, c, c0] = [forms(r), forms(r.was), calls(r), calls(r.was)];
  const is = (list: Booking[], s: Booking["state"]) => list.filter((b) => b.state === s).length;
  const bought = new Set(orders.filter((o) => o.state === "paid" && o.items.some((i) => i.kind !== "deposit")).map((o) => o.client));
  const waits = c.filter((b) => b.state === "done").map((b) => (Date.parse(b.slot) - b.createdAt) / DAY).filter((n) => n >= 0);
  const byHour = count(c, (b) => String(Number(formatDate(Date.parse(b.slot), "en", { hour: "2-digit", hourCycle: "h23" }))));
  const hours = [...byHour.keys()].map(Number), [lo, hi] = [Math.min(...hours, 24), Math.max(...hours, -1)];
  const byDay = count(c, (b) => String(weekday(slotDay(b))));
  const seen = (list: Booking[]) => pct(is(list, "done"), is(list, "done") + is(list, "missed"));
  return {
    sample: [...f, ...c].some((b) => b.sample),
    forms: f.length, forms0: f0.length, done: is(c, "done"), done0: is(c0, "done"), showed: seen(c), showed0: seen(c0), judged: is(c, "done") + is(c, "missed"), paid: pct(f.filter((b) => b.paid).length, f.length), paid0: pct(f0.filter((b) => b.paid).length, f0.length),
    wait: pct(waits.reduce((a, b) => a + b, 0), waits.length), waits: waits.length,
    formsLine: points(r, count(all.filter((b) => b.from === "website"), (b) => indiaDate(b.createdAt))),
    states: ([["done", "Took place"], ["missed", "Did not show up"], ["cancelled", "Cancelled"], ["confirmed", "Over, but not marked yet"], ["waiting", "Time passed without a deposit"]] as const).map(([id, name]) => ({ id, name, n: is(c, id), was: is(c0, id) })).filter((x) => x.n || x.was),
    weekdays: weekdays.map((w, i) => ({ label: w.slice(0, 3), full: w, n: byDay.get(String(i)) ?? 0 })),
    hours: hi < 0 ? [] : Array.from({ length: hi - lo + 1 }, (_, i) => ({ label: `${(lo + i) % 12 || 12}${lo + i < 12 ? "am" : "pm"}`, full: `${(lo + i) % 12 || 12} ${lo + i < 12 ? "am" : "pm"}`, n: byHour.get(String(lo + i)) ?? 0 })),
    goals: ranked(count(f, (b) => answerText(b.answers, "goal")), count(f0, (b) => answerText(b.answers, "goal")), (x) => goalName(x) || "Not said"),
    from: ranked(count(f, (b) => b.source ?? ""), count(f0, (b) => b.source ?? ""), (x) => (x ? sourceName(x) : sourceName(DIRECT))),
    bought: c.filter((b) => b.state === "done" && bought.has(b.client)).length,
    ahead: all.filter((b) => b.slot && Date.parse(b.slot) > now && (b.state === "confirmed" || b.state === "waiting")).length,
    path: [{ name: "Sent the form", n: f.length }, { name: "Paid the deposit", n: f.filter((b) => b.paid).length }, { name: "Had their call", n: f.filter((b) => b.state === "done").length }, { name: "Bought something after", n: f.filter((b) => b.state === "done" && bought.has(b.client)).length }],
  };
}
export type Calls = Awaited<ReturnType<typeof callsReport>>;

/* ----------------------------------------------------------------- clients */
export async function clientsReport(r: Range) {
  const [all, threads, bookings, orders, tracks, accounts] = await Promise.all([allClients(), allThreads(), allBookings(), allOrders(), store.entries<Track>("track"), store.all<Account>("account")]);
  const now = Date.now(), today = indiaDate(now), born = (c: Client) => indiaDate(c.createdAt);
  const fresh = all.filter((c) => within(r, born(c))), fresh0 = all.filter((c) => within(r.was, born(c)));
  const talk = new Map<string, Thread>(threads.map((t) => [t.client, t])), account = new Map(accounts.map((a) => [a.client, a])), track = new Map(tracks);
  // The last time each active client did anything
  const quiet = all.filter((c) => c.state === "active").map((c) => {
    const signs = [account.get(c.id)?.seen ?? 0, talk.get(c.id)?.items.findLast((m) => m.from === "client")?.at ?? 0, c.weights.length ? Date.parse(c.weights.at(-1)!.d) : 0, ...bookings.filter((b) => b.client === c.id && b.state === "done" && b.slot).map((b) => Date.parse(b.slot))];
    return { id: c.id, name: c.name, last: Math.max(...signs, c.createdAt) };
  }).filter((x) => x.last < now - 14 * DAY).sort((a, b) => a.last - b.last).map((x) => ({ id: x.id, name: x.name, days: Math.floor((now - x.last) / DAY) }));
  const ending = all.flatMap((c) => accessOf(orders.filter((o) => o.client === c.id), now).filter((a) => a.until > now && a.until < now + 14 * DAY).map((a) => ({ id: c.id, name: c.name, what: a.name, until: indiaDate(a.until) })));
  const buyers = new Set(orders.filter((o) => o.state === "paid" && o.items.some((i) => i.kind !== "deposit")).map((o) => o.client));
  return {
    sample: all.some((c) => c.sample), total: all.length,
    fresh: fresh.length, fresh0: fresh0.length, active: all.filter((c) => c.state === "active").length, buyers: all.filter((c) => buyers.has(c.id)).length, withAccount: all.filter((c) => c.account).length,
    line: points(r, count(all, born)),
    states: (["lead", "active", "paused", "past"] as const).map((s) => ({ id: s, name: { lead: "New", active: "Active", paused: "Paused", past: "Past" }[s], n: all.filter((c) => c.state === s).length })),
    from: ranked(count(fresh, (c) => c.source ?? ""), count(fresh0, (c) => c.source ?? ""), (x) => (x ? sourceName(x) : "Not known")),
    cities: ranked(count(fresh, (c) => c.city.trim()), count(fresh0, (c) => c.city.trim()), (x) => x || "Not known"),
    goals: ranked(count(fresh, (c) => c.goal.trim()), count(fresh0, (c) => c.goal.trim()), (x) => x || "Not known"),
    weighed: all.filter((c) => c.weights.some((w) => within(r, w.d))).length, checked: all.filter((c) => track.get(c.id)?.checkins.some((x) => within({ from: addDays(r.from, -6), to: r.to }, x.week))).length,
    quiet, ending, today,
  };
}
export type Clients = Awaited<ReturnType<typeof clientsReport>>;

/* ------------------------------------------------------------------- money */
const kinds: Record<OrderItem["kind"], string> = { program: "Workout programs", plan: "Diet plans", membership: "Membership", deposit: "Consultation deposits", other: "Other" };
export async function moneyReport(r: Range) {
  const [orders, clients, goal] = await Promise.all([allOrders(), allClients(), store.get<{ month: number }>("setting", "money-goal")]);
  const now = Date.now(), today = indiaDate(now), day = (o: Order) => indiaDate(o.at), sum = (l: Order[]) => l.reduce((n, o) => n + o.total, 0);
  const paid = orders.filter((o) => o.state === "paid"), p = paid.filter((o) => within(r, day(o))), p0 = paid.filter((o) => within(r.was, day(o)));
  const back = (s: Span) => orders.filter((o) => o.state === "refunded" && within(s, day(o)));
  const src = new Map(clients.map((c) => [c.id, c.source ?? ""])), items = (l: Order[]) => l.flatMap((o) => o.items);
  const sales = (l: Order[]) => l.filter((o) => o.items.some((i) => i.kind !== "deposit"));
  const times = count(sales(paid), (o) => o.client), buyers = new Set(sales(p).map((o) => o.client));
  const month = sum(paid.filter((o) => day(o).startsWith(today.slice(0, 7)))), dayNo = Number(today.slice(8)), inMonth = new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0)).getUTCDate();
  return {
    sample: orders.some((o) => o.sample),
    total: sum(p), total0: sum(p0), orders: p.length, orders0: p0.length, sale: pct(sum(sales(p)), sales(p).length), sale0: pct(sum(sales(p0)), sales(p0).length), refunds: sum(back(r)), refunds0: sum(back(r.was)),
    line: points(r, count(paid, day, (o) => o.total)),
    kinds: ranked(count(items(p), (i) => i.kind, (i) => i.price), count(items(p0), (i) => i.kind, (i) => i.price), (x) => kinds[x as OrderItem["kind"]] ?? x),
    methods: ranked(count(p, (o) => o.method, (o) => o.total), count(p0, (o) => o.method, (o) => o.total)),
    goods: ranked(count(items(p).filter((i) => i.kind !== "deposit"), (i) => i.name, (i) => i.price), count(items(p0).filter((i) => i.kind !== "deposit"), (i) => i.name, (i) => i.price)).map((x) => ({ ...x, note: String(items(p).filter((i) => i.name === x.id).length) })),
    from: ranked(count(p, (o) => src.get(o.client) ?? "", (o) => o.total), count(p0, (o) => src.get(o.client) ?? "", (o) => o.total), (x) => (x ? sourceName(x) : "Not known")),
    buyers: buyers.size, again: [...buyers].filter((c) => (times.get(c) ?? 0) > 1).length,
    owed: orders.filter((o) => o.state === "waiting").sort((a, b) => a.at - b.at).map((o) => ({ id: o.id, client: o.client, name: o.name, what: o.items.map((i) => i.name).join(", "), total: o.total, days: Math.floor((now - o.at) / DAY) })),
    goal: goal?.month ?? 0, month, pace: Math.round((month / dayNo) * inMonth), left: inMonth - dayNo, monthName: formatDate(now, "en", { month: "long" }),
  };
}
export type Money = Awaited<ReturnType<typeof moneyReport>>;

/* ------------------------------------------------------------ in plain words */
/** What stands out, in sentences. Says nothing that rests on only a handful of people. */
export function standsOut(w: Website | null, c: Calls | null, m: Money | null): string[] {
  const out: string[] = [], share = (a: number, b: number) => `${Math.round(pct(a, b) * 100)}%`;
  const change = (now: number, was: number, what: string) => {
    if (was < 20 || Math.abs(now - was) / was < 0.15) return;
    out.push(`${what} went ${now > was ? "up" : "down"} by ${share(Math.abs(now - was), was)}.`);
  };
  if (w && w.people >= 20) {
    change(w.people, w.people0, "Visitors");
    const known = w.from.filter((x) => x.id !== DIRECT);
    if (known[0] && known[0].n >= 10) out.push(`${known[0].name} brings the most people: ${share(known[0].n, w.people)} of all visitors.`);
    const best = known.filter((x) => x.n >= 20 && x.sent >= 3).sort((a, b) => pct(b.sent, b.n) - pct(a.sent, a.n))[0];
    if (best && best.id !== known[0]?.id) out.push(`People from ${best.name} book most often: ${share(best.sent, best.n)} of them send the form.`);
    const drop = w.form.slice(1).map((s, i) => ({ step: s.name, from: w.form[i].n, lost: w.form[i].n - s.n, first: i === 0 })).filter((x) => x.from >= 10).sort((a, b) => pct(b.lost, b.from) - pct(a.lost, a.from))[0];
    if (drop && pct(drop.lost, drop.from) >= 0.3) out.push(drop.first ? `${share(drop.lost, drop.from)} of people who open the booking form do not finish its first step.` : `Most people who give up the booking form stop at ${drop.step.match(/".*"/)?.[0]}: ${share(drop.lost, drop.from)} of those who reach it.`);
    const phone = w.dev.find((x) => x.id === "phone");
    if (phone && pct(phone.n, w.people) >= 0.6) out.push(`${share(phone.n, w.people)} of visitors are on a phone, so check new pages there first.`);
    const local = w.lang.filter((x) => x.id !== "en").reduce((n, x) => n + x.n, 0);
    if (pct(local, w.people) >= 0.15) out.push(`${share(local, w.people)} read the website in Hindi or Gujarati.`);
  }
  if (c && c.judged >= 5 && c.showed < 0.8) out.push(`${share(c.judged - c.done, c.judged)} of booked people did not show up. Check that reminders are on.`);
  if (m && m.total && m.from[0]?.id && pct(m.from[0].n, m.total) >= 0.4) out.push(`${m.from[0].name} brought ${share(m.from[0].n, m.total)} of the money.`);
  if (m && m.goal && m.month < m.goal && m.pace >= m.goal) out.push(`At this pace ${m.monthName} reaches your goal of ${rupee(m.goal)}.`);
  return out.slice(0, 6);
}
