/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useState } from "react";
import { addDays, fullDay } from "@/admin/range";
import { bookingStates, type BookingState } from "@/admin/types";
import type { Row } from "@/components/admin/Bookings";
import { smallBtn, stateTone, Tag } from "@/components/admin/kit";
import { ArrowRight, Plus } from "@/components/ui/Icons";
import { formatDate } from "@/i18n/dates";

/** Days without booking: which weekdays (Monday first) and which dates */
export type Shut = { week: boolean[]; dates: string[] };
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** The same colours as the status labels: a soft one behind words, a solid one for the small squares */
const look: Record<BookingState, string> = { confirmed: "bg-[#1d7a4c]/15 text-[#17663f] dark-good", waiting: "bg-[#b7791f]/20 text-[#7d500c] dark-wait", done: "bg-foreground/10 text-foreground", missed: "text-accent-text ring-1 ring-inset ring-accent/50", cancelled: "" };
const dot: Record<BookingState, string> = { confirmed: "bg-[#2f9a63]", waiting: "bg-[#d99a32]", done: "bg-foreground/35", missed: "ring-1 ring-inset ring-accent", cancelled: "" };
const inIndia = (slot: string) => new Date(Date.parse(slot) + 330 * 60_000).toISOString().slice(0, 10);

/** A month of calls. Pick a day to see it in full below, and to add a call to it. */
export function Month({ rows, today, shut, onAdd }: { rows: Row[]; today: string; shut: Shut; onAdd: (day: string) => void }) {
  const [month, setMonth] = useState(today.slice(0, 7)), [day, setDay] = useState(today);
  const first = `${month}-01`, start = addDays(first, -((new Date(first).getUTCDay() + 6) % 7)), next = addDays(first, 31).slice(0, 7), cells: string[] = [];
  for (let d = start; d < `${next}-01` || cells.length % 7; d = addDays(d, 1)) cells.push(d);
  const byDay = new Map<string, Row[]>();
  for (const r of rows) if (r.when && r.state !== "cancelled") byDay.set(inIndia(r.when), [...(byDay.get(inIndia(r.when)) ?? []), r]);
  const closed = (d: string) => shut.dates.includes(d) || shut.week[(new Date(d).getUTCDay() + 6) % 7];
  const go = (m: string) => { setMonth(m); setDay(m === today.slice(0, 7) ? today : `${m}-01`); };
  const name = formatDate(new Date(`${first}T12:00:00+05:30`), "en", { month: "long", year: "numeric" }), here = byDay.get(day) ?? [], total = cells.filter((d) => d.startsWith(month)).reduce((n, d) => n + (byDay.get(d)?.length ?? 0), 0);
  const step = "grid size-11 place-items-center rounded-[3px] border border-line-strong hover:border-accent";
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <section className="dash-in overflow-hidden rounded-2xl border border-line bg-card">
        <header className="flex flex-wrap items-center gap-2 p-4 md:px-6">
          <h2 aria-live="polite" className="mr-auto font-display text-xl font-extrabold tracking-tight md:text-2xl">{name}<span className="ml-3 font-sans text-sm font-normal text-muted">{total} {total === 1 ? "call" : "calls"}</span></h2>
          {month !== today.slice(0, 7) && <button type="button" onClick={() => go(today.slice(0, 7))} className={`${smallBtn} !min-h-11`}>This month</button>}
          <button type="button" aria-label="The month before" onClick={() => go(addDays(first, -1).slice(0, 7))} className={step}><ArrowRight width={17} height={17} className="rotate-180" /></button>
          <button type="button" aria-label="The month after" onClick={() => go(next)} className={step}><ArrowRight width={17} height={17} /></button>
        </header>
        <div aria-hidden="true" className="grid grid-cols-7 border-t border-line text-center text-xs font-semibold text-muted">{week.map((w) => <span key={w} className="py-2">{w}</span>)}</div>
        <ul key={month} className="adm-open grid grid-cols-7">
          {cells.map((d, i) => {
            const all = byDay.get(d) ?? [], out = !d.startsWith(month);
            return (
              <li key={d} className={`relative min-h-16 border-t border-line p-1 md:min-h-28 md:p-1.5 ${i % 7 ? "border-l" : ""} ${out || closed(d) ? "bg-foreground/[0.035]" : ""} ${d === day ? "ring-2 ring-inset ring-accent" : ""}`}>
                <button type="button" aria-pressed={d === day} aria-label={`${fullDay(d)}, ${all.length} ${all.length === 1 ? "call" : "calls"}${closed(d) ? ", closed for booking" : ""}`} onClick={() => setDay(d)} className="absolute inset-0 hover:bg-foreground/[0.04]" />
                <span aria-hidden="true" className={`pointer-events-none relative grid size-7 place-items-center rounded-[3px] text-sm font-bold tabular-nums max-md:mx-auto ${d === today ? "bg-foreground text-background" : out ? "text-muted/70" : closed(d) ? "text-muted" : ""}`}>{Number(d.slice(8))}</span>
                <span aria-hidden="true" className="pointer-events-none relative mt-1 flex flex-wrap justify-center gap-0.5 md:hidden">{all.slice(0, 4).map((r) => <i key={r.id} className={`size-2 rounded-[2px] ${dot[r.state]}`} />)}</span>
                <span className="pointer-events-none relative mt-1 hidden gap-1 md:grid">
                  {all.slice(0, 3).map((r) => <Link key={r.id} href={`/admin/bookings/${r.id}`} title={`${r.time}, ${r.name}, ${bookingStates[r.state]}`} className={`pointer-events-auto truncate rounded-[3px] px-1.5 py-0.5 text-xs font-semibold leading-5 hover:underline ${look[r.state]}`}>{r.time.replace(":00", "")} {r.name.split(" ")[0]}</Link>)}
                  {all.length > 3 && <span aria-hidden="true" className="px-1.5 text-xs font-semibold text-muted">{all.length - 3} more</span>}
                </span>
              </li>
            );
          })}
        </ul>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line p-4 text-sm text-muted md:px-6">{(["confirmed", "waiting", "done", "missed"] as const).map((s) => <li key={s} className="flex items-center gap-2"><i aria-hidden="true" className={`size-3 rounded-[2px] ${dot[s]}`} />{bookingStates[s]}</li>)}<li className="flex items-center gap-2"><i aria-hidden="true" className="size-3 rounded-[2px] bg-foreground/[0.07]" />Closed for booking</li></ul>
      </section>
      <section aria-live="polite" className="dash-in rounded-2xl border border-line bg-card p-5 md:p-6">
        <h3 className="font-display text-xl font-extrabold tracking-tight">{day === today ? "Today" : fullDay(day)}</h3>
        {closed(day) && <p className="mt-1 text-sm text-muted">People cannot book this day. You still can.</p>}
        {here.length ? (
          <ul className="mt-4 divide-y divide-line border-y border-line">{here.map((r) => <li key={r.id}><Link href={`/admin/bookings/${r.id}`} className="group flex min-h-16 items-center gap-4 py-3"><span className="w-18 shrink-0 font-display font-extrabold tabular-nums">{r.time}</span><span className="min-w-0 flex-1"><span className="block font-bold [overflow-wrap:anywhere] group-hover:underline">{r.name}</span>{r.future && r.state === "confirmed" && !r.meet && <span className="block text-sm text-muted">No call link yet</span>}</span><Tag tone={stateTone(r.state)}>{bookingStates[r.state]}</Tag></Link></li>)}</ul>
        ) : <p className="mt-3 text-muted">No calls.</p>}
        {day >= today && <button type="button" onClick={() => onAdd(day)} className={`${smallBtn} mt-5 !min-h-11`}><Plus width={15} height={15} />Add a call on this day</button>}
      </section>
    </div>
  );
}
