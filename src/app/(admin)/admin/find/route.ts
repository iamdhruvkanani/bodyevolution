import { best, score, type Group } from "@/admin/find";
import { screens } from "@/admin/screens";
import { bookingStates, clientStates, orderStates, reviewStates, rupee } from "@/admin/types";
import { date, when } from "@/admin/when";
import { can } from "@/server/auth";
import { allBookings, allClients, allOrders, allThreads } from "@/server/business";
import { door } from "@/server/door";
import { pageNames } from "@/server/reports";
import { allReviews } from "@/server/reviews";
import { loadSiteNow } from "@/server/site";
import { tasksFor } from "@/server/tasks";

/** Search across the admin. POST, so what you look for never ends up in an address or a log. Only what this person may open is looked through. */
export async function POST(request: Request) {
  const me = await door(undefined, request);
  if (me instanceof Response) return me;
  const body = (await request.json().catch(() => null)) as { q?: unknown } | null, q = typeof body?.q === "string" ? body.q.trim().slice(0, 100) : "";
  const reply = (groups: Group[]) => Response.json({ groups: groups.filter((g) => g.rows.length) }, { headers: { "Cache-Control": "no-store" } });
  if (q.length < 2) return reply([]);
  await loadSiteNow();
  const work = can(me, "business"), money = can(me, "money"), site = can(me, "site"), now = Date.now(), groups: Group[] = [];
  // A phone number can be typed with spaces or +91
  const digits = q.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""), isNumber = digits.length >= 4 && /^[\d\s+()-]+$/.test(q);
  const phone = (m: string) => (isNumber && m.includes(digits) ? 5 : 0);
  if (work) {
    const [clients, bookings, threads, reviews] = await Promise.all([allClients(), allBookings(), allThreads(), allReviews()]), name = new Map(clients.map((c) => [c.id, c.name]));
    groups.push(
      { name: "Clients", rows: best(clients, (c) => phone(c.mobile) || score(q, c.name, `${c.email} ${c.city} ${c.goal} ${c.mobile}`), 6).map((c) => ({ id: c.id, title: c.name, about: [c.goal, c.city].filter(Boolean).join(", ") || (c.mobile ? `+91 ${c.mobile}` : c.email), href: `/admin/clients/${c.id}`, tag: clientStates[c.state] })) },
      { name: "Calls", rows: best([...bookings].sort((a, b) => Math.abs(Date.parse(a.slot || "2000") - now) - Math.abs(Date.parse(b.slot || "2000") - now)), (b) => phone(b.mobile) || score(q, b.name, `${b.email} ${b.slot ? `${when(b.slot, now)} ${date(b.slot)}` : ""} ${bookingStates[b.state]}`), 5).map((b) => ({ id: b.id, title: b.name, about: when(b.slot, now), href: `/admin/bookings/${b.id}`, tag: bookingStates[b.state] })) },
      { name: "Messages", rows: best(threads.flatMap((t) => t.items.slice(-200).map((m) => ({ t, m })).reverse()), ({ m }) => (score(q, "", m.text) ? 1 : 0), 4).map(({ t, m }) => ({ id: `${t.client}${m.at}`, title: name.get(t.client) ?? "A client", about: around(m.text, q), href: `/admin/messages?client=${t.client}` })) },
      { name: "Reviews", rows: best(reviews, (r) => score(q, r.who || name.get(r.client) || "A client", `${name.get(r.client) ?? ""} ${r.what} ${r.city} ${r.text}`), 4).map((r) => ({ id: r.id, title: `${r.who || "No name"}, ${r.stars} of 5`, about: around(r.text, q), href: "/admin/reviews", tag: reviewStates[r.state] })) },
      { name: "Notes", rows: best(clients.flatMap((c) => c.notes.map((n) => ({ c, n }))), ({ n }) => (score(q, "", n.text) ? 1 : 0), 4).map(({ c, n }) => ({ id: `${c.id}${n.at}`, title: c.name, about: around(n.text, q), href: `/admin/clients/${c.id}` })) },
    );
  }
  if (money) groups.push({ name: "Orders", rows: best(await allOrders(), (o) => score(q, `${o.number} ${o.name}`, `${o.items.map((i) => i.name).join(" ")} ${o.total} ${o.method} ${date(o.at)}`), 5).map((o) => ({ id: o.id, title: `${o.number}, ${o.name}`, about: `${rupee(o.total)}, ${o.items.map((i) => i.name).join(", ")}`, href: `/admin/orders?open=${o.id}`, tag: orderStates[o.state] })) });
  groups.push({ name: "Tasks", rows: best((await tasksFor(me)).filter((t) => !t.done), (t) => score(q, t.text), 4).map((t) => ({ id: t.id, title: t.text, about: t.due ? date(`${t.due}T12:00:00+05:30`) : "Any time", href: "/admin?show=tasks#tasks" })) });
  if (site) groups.push({ name: "Change the website", rows: best(screens, (s) => score(q, s.title, `${s.about} ${s.parts.map((p) => p.title).join(" ")}`), 6).map((s) => ({ id: s.id, title: s.title, about: s.about, href: `/admin/website/${s.id}` })) });
  groups.push({ name: "See on the website", rows: best([...pageNames()], ([path, n]) => score(q, n, path.replace(/[/-]/g, " ")), 5).map(([path, n]) => ({ id: path, title: n, about: path, href: path })) });
  return reply(groups);
}
/** The words around what was found */
function around(text: string, q: string) {
  const i = text.toLowerCase().indexOf(q.toLowerCase().split(/\s+/)[0]), from = Math.max(0, i - 30);
  return `${from ? "…" : ""}${text.slice(from, from + 110).replace(/\s+/g, " ")}${text.length > from + 110 ? "…" : ""}`;
}
