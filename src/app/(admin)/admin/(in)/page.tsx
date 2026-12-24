/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { rangeOf } from "@/admin/range";
import { panels, type PanelId } from "@/admin/today";
import { when } from "@/admin/when";
import { Rank, Steps, Tile, Tiles, Trend } from "@/components/admin/charts";
import { MoneyChart } from "@/components/admin/MoneyChart";
import { Empty, Head, Panel, Tag } from "@/components/admin/kit";
import { smallBtn } from "@/components/admin/look";
import { Fresh, Goal } from "@/components/admin/Reports";
import { DoNext, Tasks, TopButtons, Week } from "@/components/admin/Today";
import { ArrowRight } from "@/components/ui/Icons";
import { features } from "@/config/features";
import { business, siteConfig } from "@/config/site";
import { availability } from "@/content/availability";
import { clientResults } from "@/content/client-results";
import { clientReviews, showFrom } from "@/content/client-reviews";
import { coach } from "@/content/coach";
import { legalInfo } from "@/content/legal";
import { formatDate } from "@/i18n/dates";
import { indiaDate, takesCalls } from "@/lib/slots";
import { can, type LogEntry } from "@/server/auth";
import { allBookings, allClients, allOrders } from "@/server/business";
import { gate } from "@/server/gate";
import { callsReport, clientsReport, moneyReport, standsOut, websiteReport } from "@/server/reports";
import { store } from "@/server/store";
import { taskList } from "@/server/tasks";
import { care, jobs, week } from "@/server/today";

export const metadata: Metadata = { title: "Today" };
/** Two columns that close up under each other, whatever the height of each card */
const two = "mt-5 gap-5 lg:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid";
const more = "min-h-10 min-w-10 content-center text-right text-sm font-bold text-accent-text hover:underline print:hidden";
const row = "group flex min-h-14 items-center justify-between gap-4 py-2.5";

export default gate<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>(undefined, async (me, { searchParams }) => {
  const now = Date.now(), today = indiaDate(now), r = rangeOf({ range: "30" }, today);
  const work = can(me, "business"), money = can(me, "money"), site = can(me, "site"), owner = can(me, "settings");
  const mine = panels.filter((p) => !("area" in p) || can(me, p.area)).map((p) => p.id as PanelId);
  const asked = (await searchParams).show; // coming from search: show that part even if it is hidden
  const hide = ((await store.get<{ hide: PanelId[] }>("setting", `today-${me.id}`))?.hide ?? []).filter((p) => mine.includes(p));
  const on = (...ids: PanelId[]) => ids.some((id) => mine.includes(id) && (!hide.includes(id) || id === asked));

  // Only what will be shown is read and worked out
  const [w, c, p, m, todo, days, people, list, log, bookings, clients, orders] = await Promise.all([
    on("numbers", "visitors", "path", "says") ? websiteReport(r) : null,
    work && on("numbers", "path", "says") ? callsReport(r) : null,
    work && !money && on("numbers") ? clientsReport(r) : null,
    money && on("numbers", "money", "says") ? moneyReport(r) : null,
    on("next") ? jobs(money) : [],
    on("calls") ? week((d) => !takesCalls(d)) : null,
    on("care") ? care() : [],
    on("tasks") ? taskList(me) : null,
    on("log") ? store.all<LogEntry>("log") : [],
    work ? allBookings() : [], work ? allClients() : [], money ? allOrders() : [],
  ]);
  const next = bookings.find((b) => b.slot && (b.state === "confirmed" || b.state === "waiting") && indiaDate(Date.parse(b.slot)) > today);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(`${today.slice(0, 7)}-15T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() - 5 + i);
    const key = d.toISOString().slice(0, 7);
    return { label: formatDate(d, "en", { month: "short" }), full: formatDate(d, "en", { month: "long", year: "numeric" }), total: orders.filter((o) => o.state === "paid" && indiaDate(o.at).startsWith(key)).reduce((n, o) => n + o.total, 0) };
  });
  const ready = [
    { ok: !!siteConfig.whatsapp, text: "Add your WhatsApp number", href: "/admin/website/business" },
    { ok: !!siteConfig.contactEmail, text: "Add your email", href: "/admin/website/business" },
    { ok: !!business.legalName && !!business.address, text: "Add your business name and address", href: "/admin/website/business" },
    { ok: availability.confirmed, text: "Set your real call times", href: "/admin/hours", work: true },
    { ok: !!coach.photo, text: "Add the coach's photo", href: "/admin/website/coach" },
    { ok: clientResults.some((x) => x.before && x.after), text: "Add a real client result", href: "/admin/website/results" },
    { ok: clientReviews.length >= showFrom, text: `Get ${showFrom} real reviews`, href: "/admin/reviews", work: true },
    { ok: legalInfo.status === "final", text: "Finish the legal pages", href: "/admin/website/legal" },
  ].filter((x) => (x.work ? work : site));
  const left = ready.filter((x) => !x.ok);
  const says = on("says") && w ? standsOut(w, c, m) : [], sent = w?.form.at(-1);
  const hour = Number(formatDate(now, "en", { hour: "2-digit", hourCycle: "h23" }));
  const sample = [w, c, p, m].some((x) => x?.sample);

  const main = [
    days && <Week key="calls" days={days} next={next ? { id: next.id, name: next.name, slot: next.slot } : null} now={now} />,
    on("next") && <DoNext key="next" jobs={todo} />,
    !work && <Panel key="site" title="The website" i={1}><Empty action={<Link href="/admin/website" className={smallBtn}>Open the website editor</Link>}>Change words, photos, prices and articles.</Empty></Panel>,
    on("ready") && left.length > 0 && <div key="ready" className="max-lg:order-last"><Ready left={left} all={ready.length} /></div>,
  ].filter(Boolean);
  const side = [
    work && clients.length === 0 && owner && <Panel key="new" title="New here?" i={1}><p className="mb-4 text-muted">Load a few invented clients to see how everything works. They go away with one button.</p><Link href="/admin/settings?tab=data" className={smallBtn}>Try it with samples</Link></Panel>,
    list && <Tasks key="tasks" {...list} />,
    on("care") && (
      <Panel key="care" title="Clients to check on" i={3} right={people.length > 0 && <Tag tone="wait">{people.length}</Tag>}>
        {people.length ? <ul className="-my-2.5 divide-y divide-line">{people.slice(0, 6).map((x) => <li key={x.id + x.what}><Link href={x.href} className={row}><span className="min-w-0"><span className="block truncate font-bold">{x.name}</span><span className="block text-sm text-muted [overflow-wrap:anywhere]">{x.what}</span></span><ArrowRight width={16} height={16} className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" /></Link></li>)}</ul> : <p className="text-muted">{clients.some((x) => x.state === "active") ? "Every active client is doing fine." : "No active clients yet."}</p>}
        {people.length > 6 && <Link href="/admin/reports?tab=clients" className="mt-5 inline-block min-h-10 content-center text-sm font-bold text-accent-text hover:underline">And {people.length - 6} more</Link>}
      </Panel>
    ),
    on("money") && m && <Goal key="goal" goal={m.goal} month={m.month} pace={m.pace} left={m.left} name={m.monthName} />,
    on("says") && w && (
      <section key="says" className="dash-in rounded-2xl bg-[#071c37] p-5 text-white md:p-7">
        <h2 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">What stands out</h2>
        {says.length ? <ul className="mt-5 grid gap-4">{says.map((s) => <li key={s} className="flex gap-3.5 leading-relaxed"><i aria-hidden="true" className="mt-1.5 h-3 w-5 shrink-0 rounded-[2px] bg-[#db4642]" />{s}</li>)}</ul> : <p className="mt-3 leading-relaxed text-white/75">Not enough has happened in the last 30 days to say something useful. It takes about 20 visitors.</p>}
      </section>
    ),
  ].filter(Boolean);
  const rest = [
    on("visitors") && w && (
      <Panel key="visitors" title="Visitors" i={2} right={w.onlineCount > 0 ? <Tag tone="good">{w.onlineCount} on the website now</Tag> : <Link href="/admin/reports?tab=visitors" className={more}>More</Link>}>
        {w.people ? <><Trend data={w.peopleLine} name="Visitors" /><h3 className="mb-4 mt-7 font-display font-extrabold">Where they come from</h3><Rank rows={w.from} total={w.people} most={4} /></> : <p className="text-muted">{features.countVisits ? "No visits counted yet. You and your team are left out." : "Visits are not being counted. You can turn this on under Settings."}</p>}
      </Panel>
    ),
    on("log") && <Panel key="log" title="What happened lately" i={4} right={<Link href="/admin/settings?tab=log" className={more}>All</Link>}><ul className="-my-2.5 divide-y divide-line">{log.sort((a, b) => b.at - a.at).slice(0, 7).map((l, i) => <li key={i} className="py-2.5 leading-snug"><span className="[overflow-wrap:anywhere]"><strong>{l.who}</strong> {l.what.charAt(0).toLowerCase() + l.what.slice(1)}</span><span className="block text-sm text-muted">{when(l.at, now)}</span></li>)}</ul></Panel>,
    on("path") && w && c && <Panel key="path" title="From visitor to client" i={3} right={<Link href="/admin/reports?tab=form" className={more}>More</Link>}>{w.people + c.forms > 0 ? <Steps loose steps={[{ name: "Visited the website", n: w.people }, { name: "Opened the booking form", n: w.form[0].n }, { name: "Sent it", n: c.forms }, { name: "Paid the deposit", n: c.path[1].n }, { name: "Had their call", n: c.path[2].n }, { name: "Bought something after", n: c.path[3].n }]} /> : <p className="text-muted">Shows how many visitors open the booking form, pay and become clients, once people visit.</p>}</Panel>,
    on("money") && money && <Panel key="money" title="Money in" i={2} right={<Link href="/admin/orders" className={more}>Orders</Link>}><MoneyChart months={months} /></Panel>,
  ].filter(Boolean);

  return (
    <>
      <Fresh />
      <Head title={`Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${me.name.split(" ")[0]}.`} sub={formatDate(now, "en", { weekday: "long", day: "numeric", month: "long" })} right={<TopButtons work={work} money={money} hide={hide} mine={mine} />} />
      {on("numbers") && w && sent && (
        <section aria-label="Main numbers">
          <p className="mb-3 flex flex-wrap items-center gap-x-3 text-sm text-muted">Last 30 days, compared with the 30 days before.{sample && <Tag tone="wait">With samples</Tag>}<Link href="/admin/reports" className={`${more} ml-auto`}>All reports</Link></p>
          <Tiles>
            <Tile href="/admin/reports?tab=visitors" label="Visitors" value={w.people} was={w.people0} trend={w.peopleLine.map((x) => x.n)} />
            {c ? <Tile href="/admin/reports?tab=calls" label="Booking forms" value={c.forms} was={c.forms0} trend={c.formsLine.map((x) => x.n)} i={1} /> : <Tile href="/admin/reports?tab=form" label="Booking forms" value={sent.n} was={sent.was} i={1} />}
            {c ? <Tile href="/admin/reports?tab=calls" label="Calls done" value={c.done} was={c.done0} i={2} /> : <Tile href="/admin/reports?tab=pages" label="Page views" value={w.views} was={w.views0} trend={w.viewsLine.map((x) => x.n)} i={2} />}
            {m ? <Tile href="/admin/reports?tab=money" label="Money in" unit="money" value={m.total} was={m.total0} trend={m.line.map((x) => x.n)} i={3} /> : p ? <Tile href="/admin/reports?tab=clients" label="New clients" value={p.fresh} was={p.fresh0} trend={p.line.map((x) => x.n)} i={3} /> : <Tile label="On the website now" value={w.onlineCount} hint="In the last 5 minutes" i={3} />}
          </Tiles>
        </section>
      )}
      {(main.length > 0 || side.length > 0) && <div className={`grid items-start gap-5 ${main.length && side.length ? "lg:grid-cols-[1.45fr_1fr]" : ""}`}>{main.length > 0 && <div className="grid gap-5 max-lg:contents">{main}</div>}{side.length > 0 && <div className="grid gap-5 max-lg:contents">{side}</div>}</div>}
      {rest.length > 0 && <div className={two}>{rest}</div>}
      {main.length + side.length + rest.length === 0 && !on("numbers") && <Empty>You hid every part of this page. Use the button at the top to bring some back.</Empty>}
    </>
  );
});

function Ready({ left, all }: { left: { text: string; href: string }[]; all: number }) {
  return (
    <Panel title="Finish the website" i={3} right={<Tag>{all - left.length} of {all} done</Tag>}>
      <ul className="-my-2 divide-y divide-line">{left.map((x) => <li key={x.text}><Link href={x.href} className="group flex min-h-12 items-center justify-between gap-4 py-2 font-semibold hover:text-accent-text">{x.text}<ArrowRight width={16} height={16} className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" /></Link></li>)}</ul>
    </Panel>
  );
}
