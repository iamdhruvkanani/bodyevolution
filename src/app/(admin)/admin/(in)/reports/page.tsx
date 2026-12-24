/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { rangeOf, spanText, fullDay } from "@/admin/range";
import { rupee } from "@/admin/types";
import { Columns, Rank, Steps, Tile, Tiles, Trend } from "@/components/admin/charts";
import { Empty, Head, Panel, Tag } from "@/components/admin/kit";
import { smallBtn } from "@/components/admin/look";
import { Controls, Fresh, Goal, Links, PageTable } from "@/components/admin/Reports";
import { features } from "@/config/features";
import { getSiteUrl } from "@/config/site";
import { indiaDate } from "@/lib/slots";
import type { Made } from "@/server/actions/reports";
import { can } from "@/server/auth";
import { gate } from "@/server/gate";
import { callsReport, clientsReport, moneyReport, pageNames, standsOut, tabsFor, websiteReport, type Calls, type Clients, type Money, type Website } from "@/server/reports";
import { store } from "@/server/store";
import { visitDays } from "@/server/visits";
import { addUp } from "@/admin/figures";

export const metadata: Metadata = { title: "Reports" };
/** Two columns that close up under each other, whatever the height of each card */
const two = "gap-5 lg:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid";

export default gate<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>(undefined, async (me, { searchParams }) => {
  const q = await searchParams, today = indiaDate(Date.now()), r = rangeOf(q, today), tabs = tabsFor(me);
  const tab = tabs.find(([id]) => id === q.tab)?.[0] ?? "overview", on = (...t: string[]) => t.includes(tab);
  const [w, c, p, m] = await Promise.all([
    on("overview", "visitors", "pages", "form") ? websiteReport(r) : null,
    on("overview", "calls") && can(me, "business") ? callsReport(r) : null,
    on("overview", "clients") && can(me, "business") ? clientsReport(r) : null,
    on("overview", "money") && can(me, "money") ? moneyReport(r) : null,
  ]);
  const sample = [w, c, p, m].some((x) => x?.sample);
  return (
    <>
      <Head title="Reports" sub={on("links") ? "Links that tell you which post brought someone." : `${spanText(r)}, compared with ${spanText(r.was)}.`} />
      <Controls key={`${r.from}${r.to}`} tab={tab} tabs={tabs} range={{ key: r.key, from: r.from, to: r.to }} today={today} csv={tab !== "overview"} />
      {sample && <p className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line-strong bg-card p-4 text-sm leading-relaxed"><Tag tone="wait">Sample</Tag>These figures include invented sample data.{can(me, "settings") && <Link href="/admin/settings?tab=data" className="font-bold text-accent-text underline underline-offset-4">Remove the samples</Link>}</p>}
      {w && !features.countVisits && <p className="mb-5 rounded-2xl border border-line-strong bg-card p-4 text-sm">Visits are not being counted. You can turn this on under Settings, Switches.</p>}
      {w && !w.since && !w.people && <p className="mb-5 rounded-2xl border border-line-strong bg-card p-4 text-sm leading-relaxed">No visits yet. Counting starts with the first person who opens the website. You and your team are left out in every browser where someone opened the admin.</p>}
      {on("overview") && w && <Overview w={w} c={c} p={p} m={m} />}
      {on("visitors") && w && <Visitors w={w} />}
      {on("pages") && w && <Pages w={w} />}
      {on("form") && w && <Form w={w} />}
      {on("calls") && c && <CallsTab c={c} />}
      {on("clients") && p && <ClientsTab p={p} />}
      {on("money") && m && <MoneyTab m={m} />}
      {on("links") && <LinksTab today={today} />}
    </>
  );
});

function Overview({ w, c, p, m }: { w: Website; c: Calls | null; p: Clients | null; m: Money | null }) {
  const says = standsOut(w, c, m), sent = w.form.at(-1)!;
  return (
    <>
      <Fresh />
      <Tiles>
        <Tile label="Visitors" value={w.people} was={w.people0} trend={w.peopleLine.map((x) => x.n)} />
        {c ? <Tile label="Booking forms" value={c.forms} was={c.forms0} trend={c.formsLine.map((x) => x.n)} i={1} /> : <Tile label="Booking forms" value={sent.n} was={sent.was} i={1} />}
        {c ? <Tile label="Calls done" value={c.done} was={c.done0} i={2} /> : <Tile label="Page views" value={w.views} was={w.views0} trend={w.viewsLine.map((x) => x.n)} i={2} />}
        {m ? <Tile label="Money in" unit="money" value={m.total} was={m.total0} trend={m.line.map((x) => x.n)} i={3} /> : p ? <Tile label="New clients" value={p.fresh} was={p.fresh0} trend={p.line.map((x) => x.n)} i={3} /> : <Tile label="On the website now" value={w.onlineCount} hint="In the last 5 minutes" i={3} />}
      </Tiles>
      <div className="grid items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
        <Panel title="Visitors" i={1} right={w.onlineCount > 0 && <Tag tone="good">{w.onlineCount} on the website now</Tag>}><Trend data={w.peopleLine} name="Visitors" /></Panel>
        <section className="dash-in rounded-2xl bg-[#071c37] p-5 text-white md:p-7">
          <h2 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">What stands out</h2>
          {says.length ? <ul className="mt-5 grid gap-4">{says.map((s) => <li key={s} className="flex gap-3.5 leading-relaxed"><i aria-hidden="true" className="mt-1.5 h-3 w-5 shrink-0 rounded-[2px] bg-[#db4642]" />{s}</li>)}</ul> : <p className="mt-3 leading-relaxed text-white/75">Not enough has happened in this time to say something useful. It takes about 20 visitors.</p>}
        </section>
        {c && (
          <Panel title="From visitor to client" i={2}>
            <Steps loose steps={[{ name: "Visited the website", n: w.people }, { name: "Opened the booking form", n: w.form[0].n }, { name: "Sent it", n: c.forms }, { name: "Paid the deposit", n: c.path[1].n }, { name: "Had their call", n: c.path[2].n }, { name: "Bought something after", n: c.path[3].n }]} />
          </Panel>
        )}
        <div className="grid gap-5">
          <Panel title="Where people come from" i={3}><Rank rows={w.from} total={w.people} most={5} /></Panel>
          {m && <Goal goal={m.goal} month={m.month} pace={m.pace} left={m.left} name={m.monthName} />}
          {!c && <Panel title="Most opened pages" i={4}><Rank rows={w.pages.map((x) => ({ id: x.path, name: x.name, n: x.people, was: x.was }))} /></Panel>}
        </div>
      </div>
    </>
  );
}

function Visitors({ w }: { w: Website }) {
  return (
    <>
      <Fresh />
      <Tiles>
        <Tile label="Visitors" value={w.people} was={w.people0} trend={w.peopleLine.map((x) => x.n)} />
        <Tile label="Page views" value={w.views} was={w.views0} trend={w.viewsLine.map((x) => x.n)} i={1} />
        <Tile label="Time on the website" unit="time" value={w.seconds} was={w.seconds0} i={2} />
        <Tile label="Saw one page only" unit="percent" value={w.one} was={w.one0} up="bad" i={3} />
      </Tiles>
      <div className="grid gap-5">
        <Panel title="Visitors over time" i={1}><Trend data={w.peopleLine} name="Visitors" /><p className="mt-3 text-sm leading-relaxed text-muted">Someone who comes back on another day counts again, because nobody is followed from one day to the next.{w.since && ` Counting began on ${fullDay(w.since)}.`}</p></Panel>
        <div className={two}>
          <Panel title="Where people come from" i={2}><Rank rows={w.from.map((x) => ({ ...x, note: x.sent ? `${x.sent} booked` : "" }))} total={w.people} most={8} /></Panel>
          <Panel title="On the website now" i={2} right={<Tag tone={w.onlineCount ? "good" : "plain"}>{w.onlineCount}</Tag>}><Rank rows={w.online} compare={false} empty="Nobody in the last five minutes." /></Panel>
          <Panel title="Time of day" i={3}>{w.people ? <Columns data={w.hours} name="Visitors by hour" /> : <p className="text-muted">Nothing yet.</p>}</Panel>
          <Panel title="Day of the week" i={3}>{w.people ? <Columns data={w.weekdays} unit="each" name="Visitors by weekday" /> : <p className="text-muted">Nothing yet.</p>}</Panel>
          <Panel title="Device" i={4}><Rank rows={w.dev} total={w.people} /></Panel>
          <Panel title="Language" i={4}><Rank rows={w.lang} total={w.people} /></Panel>
          <Panel title="City" i={5}><Rank rows={w.city} total={w.people} empty="Cities show up here once the website is online. They are a rough guess." /></Panel>
          <Panel title="How much they look at" i={5}><div className="grid grid-cols-2 gap-5"><p><strong className="block font-display text-2xl font-extrabold">{Math.round(w.each * 10) / 10}</strong><span className="text-sm text-muted">pages per visitor</span></p><p><strong className="block font-display text-2xl font-extrabold">{Math.round((1 - w.one) * (w.people ? 100 : 0))}%</strong><span className="text-sm text-muted">looked further than one page</span></p></div></Panel>
        </div>
      </div>
    </>
  );
}

function Pages({ w }: { w: Website }) {
  return (
    <div className="grid gap-5">
      <Panel title="Every page"><PageTable rows={w.pages} /></Panel>
      <div className={two}>
        <Panel title="First page people see" i={1}><Rank compare={false} rows={[...w.pages].filter((p) => p.first).sort((a, b) => b.first - a.first).map((p) => ({ id: p.path, name: p.name, n: p.first }))} total={w.people} /></Panel>
        <Panel title="Pages that do not exist" i={2}><p className="mb-5 text-sm leading-relaxed text-muted">Someone opened these, perhaps through an old or mistyped link.</p><Rank compare={false} rows={w.lost} empty="None. Every address people opened works." /></Panel>
      </div>
    </div>
  );
}

function Form({ w }: { w: Website }) {
  const [first, last] = [w.form[0], w.form.at(-1)!];
  return (
    <>
      <Tiles>
        <Tile label="Opened the form" value={first.n} was={first.was} />
        <Tile label="Sent it" value={last.n} was={last.was} i={1} />
        <Tile label="Finished, of those who opened it" unit="percent" value={first.n ? last.n / first.n : 0} was={first.was ? last.was / first.was : 0} i={2} />
        <Tile label="Visitors who opened it" unit="percent" value={w.people ? first.n / w.people : 0} was={w.people0 ? first.was / w.people0 : 0} i={3} />
      </Tiles>
      <div className={two}>
        <Panel title="Where people stop" i={1}>{first.n ? <Steps steps={w.form} /> : <Empty>Nobody opened the booking form in this time.</Empty>}<p className="mt-5 text-sm leading-relaxed text-muted">Only the step is counted, never an answer.</p></Panel>
          <Panel title="Booked, by where they came from" i={2}><Rank compare={false} rows={w.from.filter((x) => x.sent).sort((a, b) => b.sent - a.sent).map((x) => ({ id: x.id, name: x.name, n: x.sent, note: `of ${x.n.toLocaleString("en-IN")}` }))} empty="No forms were sent in this time." /></Panel>
          <Panel title="Free tools used" i={3}><Rank rows={w.tools} empty="Nobody used a calculator in this time." /></Panel>
          <Panel title="Results saved or sent" i={3}><Rank rows={w.saved} empty="Nobody saved a result in this time." /></Panel>
          <Panel title="Ways people wrote to you" i={4}><Rank rows={w.contact} empty="Nobody used the contact page in this time." /></Panel>
        <Panel title="Shopping" i={4}><Steps steps={w.shop} loose /></Panel>
        <Panel title="Put in the cart" i={5}><Rank rows={w.cart} empty="Nothing was put in the cart in this time." /></Panel>
      </div>
    </>
  );
}

function CallsTab({ c }: { c: Calls }) {
  return (
    <>
      <Tiles>
        <Tile label="Booking forms" value={c.forms} was={c.forms0} trend={c.formsLine.map((x) => x.n)} />
        <Tile label="Calls done" value={c.done} was={c.done0} i={1} />
        <Tile label="Showed up" unit="percent" value={c.showed} was={c.showed0} i={2} />
        <Tile label="Paid the deposit" unit="percent" value={c.paid} was={c.paid0} i={3} />
      </Tiles>
      <div className="grid gap-5">
        <Panel title="Booking forms over time" i={1}><Trend data={c.formsLine} name="Booking forms" bars /></Panel>
        <div className={two}>
          <Panel title="From form to client" i={2}>{c.forms ? <Steps steps={c.path} /> : <Empty>No forms arrived in this time.</Empty>}</Panel>
            <Panel title="How calls ended" i={2}><Rank rows={c.states} empty="No calls in this time." /></Panel>
            <Panel title="In short" i={3}><ul className="grid gap-3"><li><strong>{c.ahead}</strong> {c.ahead === 1 ? "call is" : "calls are"} still ahead of you.</li>{c.waits > 0 && <li>People wait <strong>{Math.round(c.wait * 10) / 10} days</strong> on average between the form and their call.</li>}{c.done > 0 && <li><strong>{c.bought} of {c.done}</strong> people who had a call have bought something.</li>}</ul></Panel>
          <Panel title="Day of the week" i={3}>{c.weekdays.some((x) => x.n) ? <Columns data={c.weekdays} name="Calls by weekday" /> : <p className="text-muted">No calls in this time.</p>}</Panel>
          <Panel title="Time of day" i={3}>{c.hours.length ? <Columns data={c.hours} name="Calls by hour" /> : <p className="text-muted">No calls in this time.</p>}</Panel>
          <Panel title="What people want help with" i={4}><Rank rows={c.goals} total={c.forms} empty="No forms in this time." /></Panel>
          <Panel title="Where they came from" i={4}><Rank rows={c.from} total={c.forms} empty="No forms in this time." /></Panel>
        </div>
      </div>
    </>
  );
}

function ClientsTab({ p }: { p: Clients }) {
  const person = "flex min-h-14 items-center justify-between gap-4 py-2.5";
  return (
    <>
      <Tiles>
        <Tile label="New clients" value={p.fresh} was={p.fresh0} trend={p.line.map((x) => x.n)} />
        <Tile label="Active now" value={p.active} hint={`Of ${p.total} in all`} i={1} />
        <Tile label="Have bought something" value={p.buyers} hint="Since the start" i={2} />
        <Tile label="Can sign in" value={p.withAccount} hint="Have an account" i={3} />
      </Tiles>
      <div className="grid gap-5">
        <Panel title="New clients over time" i={1}><Trend data={p.line} name="New clients" bars /></Panel>
        <div className={two}>
          <Panel title="Gone quiet" i={2} right={p.quiet.length > 0 && <Tag tone="wait">{p.quiet.length}</Tag>}>
            {p.quiet.length ? <ul className="-my-2 divide-y divide-line">{p.quiet.slice(0, 10).map((x) => <li key={x.id}><Link href={`/admin/messages?client=${x.id}`} className={`${person} hover:text-accent-text`}><span className="min-w-0 truncate font-bold">{x.name}</span><span className="shrink-0 text-sm text-muted">{x.days} days</span></Link></li>)}</ul> : <p className="text-muted">Every active client did something in the last two weeks.</p>}
          </Panel>
          <Panel title="Membership ends soon" i={2}>
            {p.ending.length ? <ul className="-my-2 divide-y divide-line">{p.ending.map((x) => <li key={x.id + x.what}><Link href={`/admin/clients/${x.id}`} className={`${person} hover:text-accent-text`}><span className="min-w-0"><span className="block truncate font-bold">{x.name}</span><span className="block truncate text-sm text-muted">{x.what}</span></span><span className="shrink-0 text-sm text-muted">{fullDay(x.until)}</span></Link></li>)}</ul> : <p className="text-muted">Nobody&apos;s membership ends in the next two weeks.</p>}
          </Panel>
          <Panel title="All clients now" i={3}><Rank compare={false} rows={p.states.filter((s) => s.n)} total={p.total} empty="No clients yet." /></Panel>
          <Panel title="Keeping up" i={3}><ul className="grid gap-3"><li><strong>{p.weighed}</strong> {p.weighed === 1 ? "client" : "clients"} logged their weight in this time.</li><li><strong>{p.checked}</strong> sent a weekly check-in.</li></ul></Panel>
          <Panel title="How new clients found you" i={4}><Rank rows={p.from} total={p.fresh} empty="No new clients in this time." /><p className="mt-5 text-sm leading-relaxed text-muted">Filled in by itself when someone books on the website. For others, pick it on the client&apos;s page under Edit.</p></Panel>
          <Panel title="City" i={4}><Rank rows={p.cities} total={p.fresh} empty="No new clients in this time." /></Panel>
          <Panel title="Goals" i={5}><Rank rows={p.goals} total={p.fresh} empty="No new clients in this time." /></Panel>
        </div>
      </div>
    </>
  );
}

function MoneyTab({ m }: { m: Money }) {
  return (
    <>
      <Tiles>
        <Tile label="Money in" unit="money" value={m.total} was={m.total0} trend={m.line.map((x) => x.n)} />
        <Tile label="Paid orders" value={m.orders} was={m.orders0} i={1} />
        <Tile label="Average sale" unit="money" value={m.sale} was={m.sale0} i={2} />
        <Tile label="Refunded" unit="money" value={m.refunds} was={m.refunds0} up="bad" i={3} />
      </Tiles>
      <div className="grid gap-5">
        <Panel title="Money in over time" i={1}><Trend data={m.line} name="Money in" unit="money" bars /></Panel>
        <div className={two}>
          <Goal goal={m.goal} month={m.month} pace={m.pace} left={m.left} name={m.monthName} />
          <Panel title="Not paid yet" i={2} right={m.owed.length > 0 && <Tag tone="wait">{rupee(m.owed.reduce((n, o) => n + o.total, 0))}</Tag>}>
            {m.owed.length ? <ul className="-my-2 divide-y divide-line">{m.owed.slice(0, 8).map((o) => <li key={o.id} className="flex min-h-14 items-center justify-between gap-4 py-2.5"><span className="min-w-0"><span className="block truncate font-bold">{o.client ? <Link href={`/admin/clients/${o.client}`} className="hover:underline">{o.name}</Link> : o.name}</span><span className="block truncate text-sm text-muted">{o.what}, {o.days === 0 ? "today" : `${o.days} ${o.days === 1 ? "day" : "days"} ago`}</span></span><strong className="shrink-0 font-display tabular-nums">{rupee(o.total)}</strong></li>)}</ul> : <p className="text-muted">Nobody owes you anything.</p>}
          </Panel>
          <Panel title="What it came from" i={3}><Rank rows={m.kinds} unit="money" total={m.total} empty="No money in this time." /></Panel>
          <Panel title="Best sellers" i={3}><Rank rows={m.goods.map((g) => ({ ...g, note: `${g.note} sold` }))} unit="money" empty="Nothing was sold in this time." /></Panel>
          <Panel title="Which source brought the money" i={4}><Rank rows={m.from} unit="money" total={m.total} empty="No money in this time." /></Panel>
          <Panel title="How people paid" i={4}><Rank rows={m.methods} unit="money" total={m.total} empty="No money in this time." /></Panel>
          <Panel title="Coming back" i={5}><p><strong>{m.again} of {m.buyers}</strong> {m.buyers === 1 ? "buyer" : "buyers"} in this time had bought from you before or bought twice.</p></Panel>
          <Panel title="All payments" i={5}><p className="mb-4 text-muted">Every order, one by one.</p><Link href="/admin/orders" className={smallBtn}>Open orders</Link></Panel>
        </div>
      </div>
    </>
  );
}

async function LinksTab({ today }: { today: string }) {
  const [saved, days] = await Promise.all([store.get<{ all: Made[] }>("setting", "links"), visitDays("2026-01-01", today)]);
  const { links } = addUp(days);
  return <Links base={getSiteUrl()} pages={[...pageNames()].filter(([p]) => (features.dietPlans || !p.startsWith("/diet-plans")) && p !== "/cart" && p !== "/checkout")} made={(saved?.all ?? []).map((l) => { const [people, sent] = links[`${l.src} / ${l.tag}`] ?? [0, 0]; return { ...l, people, sent }; })} />;
}
