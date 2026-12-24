/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { MoneyChart } from "@/components/admin/MoneyChart";
import { Empty, Head, Panel, Tag } from "@/components/admin/kit";
import { smallBtn } from "@/components/admin/look";
import { ArrowRight, Check, Play } from "@/components/ui/Icons";
import { date, dayName, time, when } from "@/admin/when";
import { availability } from "@/content/availability";
import { coach } from "@/content/coach";
import { legalInfo } from "@/content/legal";
import { clientResults } from "@/content/client-results";
import { formatDate } from "@/i18n/dates";
import { business, siteConfig } from "@/config/site";
import { indiaDate, slotEnd } from "@/lib/slots";
import { can } from "@/server/auth";
import { allBookings, allClients, allOrders, allThreads } from "@/server/business";
import { gate } from "@/server/gate";

export const metadata: Metadata = { title: "Today" };

export default gate(undefined, async (me) => {
  const now = Date.now(), today = indiaDate(now);
  const work = can(me, "business"), money = can(me, "money"), site = can(me, "site");
  const [bookings, clients, threads, orders] = await Promise.all([work ? allBookings() : [], work ? allClients() : [], work ? allThreads() : [], money ? allOrders() : []]);
  const nameOf = new Map(clients.map((c) => [c.id, c.name]));

  const open = bookings.filter((b) => b.slot && (b.state === "confirmed" || b.state === "waiting"));
  const calls = open.filter((b) => indiaDate(Date.parse(b.slot)) === today);
  const next = open.find((b) => indiaDate(Date.parse(b.slot)) > today);
  const todo = [
    ...open.filter((b) => b.state === "confirmed" && slotEnd(b.slot) < now).map((b) => ({ href: `/admin/bookings/${b.id}`, who: b.name, what: `Did the call on ${dayName(b.slot, now).toLowerCase() === "today" ? "today" : date(b.slot)} happen?` })),
    ...open.filter((b) => b.state === "confirmed" && !b.meet && Date.parse(b.slot) > now && Date.parse(b.slot) < now + 3 * 86_400_000).map((b) => ({ href: `/admin/bookings/${b.id}`, who: b.name, what: `Add a call link for ${when(b.slot, now)}` })),
    ...bookings.filter((b) => b.state === "waiting").map((b) => ({ href: `/admin/bookings/${b.id}`, who: b.name, what: b.slot ? "Waiting for the deposit" : "Asked for another time" })),
    ...threads.filter((t) => t.unread).map((t) => ({ href: `/admin/messages?client=${t.client}`, who: nameOf.get(t.client) ?? "A client", what: "Waiting for your reply" })),
    ...clients.filter((c) => c.maybe && clients.some((x) => x.id === c.maybe)).map((c) => ({ href: `/admin/clients/${c.id}`, who: c.name, what: "Signed up. Is this someone you already have?" })),
    ...clients.filter((c) => c.selfMade && !c.maybe && c.createdAt > now - 3 * 86_400_000 && !threads.some((t) => t.client === c.id)).map((c) => ({ href: `/admin/messages?client=${c.id}`, who: c.name, what: "New account. Say hello" })),
    ...clients.filter((c) => c.followUp && c.followUp <= today).map((c) => ({ href: `/admin/clients/${c.id}`, who: c.name, what: c.followUp === today ? "Follow up today" : `Follow up was due ${date(c.followUp)}` })),
  ];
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
    { ok: clientResults.length > 0, text: "Add a real client result", href: "/admin/website/results" },
    { ok: legalInfo.status === "final", text: "Finish the legal pages", href: "/admin/website/legal" },
  ].filter((r) => (r.work ? work : site));
  const left = ready.filter((r) => !r.ok);
  const hour = Number(formatDate(now, "en", { hour: "2-digit", hourCycle: "h23" }));

  return (
    <>
      <Head title={`Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${me.name.split(" ")[0]}.`} sub={formatDate(now, "en", { weekday: "long", day: "numeric", month: "long" })} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
        <div className="grid gap-5">
          {work && (
            <section className="dash-in relative overflow-clip rounded-2xl bg-[#071c37] p-5 text-white md:p-8">
              <div className="flex items-center justify-between gap-4"><h2 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">Calls today</h2><Link href="/admin/bookings" className="min-h-10 content-center text-sm font-bold text-[#ef7873] hover:underline">All bookings</Link></div>
              {calls.length ? (
                <ul className="mt-4 divide-y divide-white/12">
                  {calls.map((b) => (
                    <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                      <span className="w-24 font-display text-xl font-extrabold tabular-nums">{time(b.slot)}</span>
                      <Link href={`/admin/bookings/${b.id}`} className="min-h-10 min-w-0 flex-1 content-center font-semibold underline-offset-4 hover:underline">{b.name}{b.state === "waiting" && <span className="ml-3 text-sm font-normal text-white/65">deposit not paid</span>}</Link>
                      {b.meet ? <a href={b.meet} target="_blank" rel="noreferrer" className="btn-brick"><Play width={17} height={17} />Join</a> : <Link href={`/admin/bookings/${b.id}`} className="btn-brick btn-brick--ghost-light">Add link</Link>}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-white/75">No calls today.{next && <> Next: <Link href={`/admin/bookings/${next.id}`} className="font-semibold text-white underline underline-offset-4">{next.name}</Link>, {when(next.slot, now)}.</>}</p>}
            </section>
          )}
          {work && (
            <Panel title="Needs you" i={1}>
              {todo.length ? (
                <ul className="-my-2 divide-y divide-line">
                  {todo.slice(0, 8).map((t) => <li key={t.href + t.what}><Link href={t.href} className="group flex min-h-14 items-center justify-between gap-4 py-2.5"><span className="min-w-0"><span className="block truncate font-bold">{t.who}</span><span className="block text-sm text-muted">{t.what}</span></span><ArrowRight width={17} height={17} className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" /></Link></li>)}
                </ul>
              ) : <p className="flex items-center gap-3 text-muted"><Check width={20} height={20} className="text-accent" />Nothing is waiting for you.</p>}
              {todo.length > 8 && <p className="mt-4 text-sm text-muted">And {todo.length - 8} more.</p>}
            </Panel>
          )}
          {!work && <Panel title="The website" i={1}><Empty action={<Link href="/admin/website" className={smallBtn}>Open the website editor</Link>}>Change words, photos, prices and articles.</Empty></Panel>}
        </div>
        <div className="grid gap-5">
          {money && <Panel title="Money in" i={2} right={<Link href="/admin/orders" className="min-h-10 content-center text-sm font-bold text-accent-text hover:underline">Orders</Link>}><MoneyChart months={months} /></Panel>}
          {left.length > 0 && (
            <Panel title="Finish the website" i={3} right={<Tag>{ready.length - left.length} of {ready.length} done</Tag>}>
              <ul className="-my-2 divide-y divide-line">{left.map((r) => <li key={r.text}><Link href={r.href} className="group flex min-h-12 items-center justify-between gap-4 py-2 font-semibold hover:text-accent-text">{r.text}<ArrowRight width={16} height={16} className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" /></Link></li>)}</ul>
            </Panel>
          )}
          {work && clients.length === 0 && can(me, "settings") && <Panel title="New here?" i={4}><p className="mb-4 text-muted">Load a few invented clients to see how everything works. They go away with one button.</p><Link href="/admin/settings?tab=data" className={smallBtn}>Try it with samples</Link></Panel>}
        </div>
      </div>
    </>
  );
});
