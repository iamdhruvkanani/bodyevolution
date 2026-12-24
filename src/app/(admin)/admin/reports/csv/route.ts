import { rangeOf, type Point } from "@/admin/range";
import { indiaDate } from "@/lib/slots";
import { can, log } from "@/server/auth";
import { csv } from "@/server/csv";
import { door, fileReply } from "@/server/door";
import { callsReport, clientsReport, moneyReport, tabsFor, websiteReport } from "@/server/reports";
import { loadSiteNow } from "@/server/site";

type Table = (string | number)[][];
const time = (name: string, p: Point[]): Table => [["When", name, "The time before"], ...p.map((x) => [x.full, x.n, x.was])];
const list = (title: string, value: string, rows: { name: string; n: number; was?: number }[]): Table => [[], [title, value, "The time before"], ...rows.map((x) => [x.name, x.n, x.was ?? ""])];

/** The report on the screen, as a spreadsheet */
export async function GET(request: Request) {
  const me = await door(undefined);
  if (me instanceof Response) return me;
  const q = new URL(request.url).searchParams, today = indiaDate(Date.now()), r = rangeOf(Object.fromEntries(q), today);
  const tab = tabsFor(me).find(([id]) => id === q.get("tab"))?.[0];
  await loadSiteNow();
  let t: Table = [];
  if (tab === "visitors" || tab === "pages" || tab === "form") {
    const w = await websiteReport(r);
    if (tab === "visitors") t = [...time("Visitors", w.peopleLine), [], ["Where people come from", "Visitors", "Booked"], ...w.from.map((x) => [x.name, x.n, x.sent]), ...list("Links", "Visitors", w.links), ...list("Device", "Visitors", w.dev), ...list("Language", "Visitors", w.lang), ...list("City", "Visitors", w.city)];
    if (tab === "pages") t = [["Page", "Address", "People", "Views", "Average seconds", "Came in here", "Left from here", "Booked"], ...w.pages.map((p) => [p.name, p.path, p.people, p.views, Math.round(p.seconds), p.first, p.last, p.sent])];
    if (tab === "form") t = [...list("Booking form", "People", w.form).slice(1), ...list("Free tools", "People", w.tools), ...list("Shopping", "People", w.shop), ...list("Contact", "People", w.contact)];
  } else if (tab === "calls" && can(me, "business")) {
    const c = await callsReport(r);
    t = [...time("Booking forms", c.formsLine), ...list("How calls ended", "Calls", c.states), ...list("Goal", "Forms", c.goals), ...list("Where they came from", "Forms", c.from)];
  } else if (tab === "clients" && can(me, "business")) {
    const c = await clientsReport(r);
    t = [...time("New clients", c.line), ...list("How new clients found you", "Clients", c.from), ...list("City", "Clients", c.cities), ...list("Goal", "Clients", c.goals)];
  } else if (tab === "money" && can(me, "money")) {
    const m = await moneyReport(r);
    t = [...time("Money in (₹)", m.line), ...list("What it came from", "₹", m.kinds), ...list("Best sellers", "₹", m.goods), ...list("Which source brought the money", "₹", m.from), ...list("How people paid", "₹", m.methods)];
  }
  if (!t.length) return new Response("Not found", { status: 404 });
  await log(me.name, `Downloaded the ${tab} report`);
  return fileReply(csv(t), `${tab}-${r.from}-to-${r.to}.csv`, "text/csv");
}
