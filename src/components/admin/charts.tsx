/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { Point } from "@/admin/range";
import { rupee } from "@/admin/types";
import { order } from "@/components/admin/look";

/*
 * The charts of the admin. One measure per chart, one colour for it, and grey for "the time before".
 * Every value can also be read without a mouse: with the arrow keys, or in the table under the chart.
 */
export type Unit = "number" | "money" | "percent" | "time" | "days" | "each";
export function say(n: number, unit: Unit = "number"): string {
  if (unit === "money") return rupee(Math.round(n));
  if (unit === "percent") return `${Math.round(n * 100)}%`;
  if (unit === "time") return n < 60 ? `${Math.round(n)} sec` : `${Math.floor(n / 60)} min${Math.round(n % 60) ? ` ${Math.round(n % 60)} sec` : ""}`;
  if (unit === "days") return `${Math.round(n * 10) / 10} ${n === 1 ? "day" : "days"}`;
  if (unit === "each") return (Math.round(n * 10) / 10).toLocaleString("en-IN");
  return n.toLocaleString("en-IN");
}
const short = (n: number, unit: Unit) => {
  const s = n >= 1e7 ? `${+(n / 1e7).toFixed(1)}Cr` : n >= 1e5 ? `${+(n / 1e5).toFixed(1)}L` : n >= 1e4 ? `${+(n / 1e3).toFixed(1)}K` : n.toLocaleString("en-IN");
  return unit === "money" ? `₹${s}` : s;
};
/** A round number at or above the largest value, so the lines behind the chart read cleanly */
function roof(n: number) {
  if (n <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 4, 6, 8, 10].map((x) => x * p).find((x) => x >= n && Number.isInteger(x / 2))!;
}

/** Up or down since the time before. `up` says whether more is good news; without it the change stays grey. */
export function Change({ now, was, up = "good", points = false }: { now: number; was: number; up?: "good" | "bad" | "plain"; points?: boolean }) {
  if (!was && !now) return <span className="text-sm text-muted">No change</span>;
  if (!was) return <span className="text-sm text-muted">Nothing before</span>;
  const by = points ? Math.round((now - was) * 100) : Math.round(((now - was) / was) * 100);
  if (!by) return <span className="text-sm text-muted">No change</span>;
  const good = up !== "plain" && by > 0 === (up === "good");
  return <span className={`inline-flex items-center gap-1 text-sm font-bold tabular-nums ${up === "plain" ? "text-muted" : good ? "text-[#17663f] dark-good !bg-transparent" : "text-accent-text"}`}><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={by < 0 ? "rotate-180" : ""}><path d="M5 1l4 7H1z" fill="currentColor" /></svg><span className="sr-only">{by > 0 ? "Up" : "Down"} </span>{Math.abs(by)}{points ? (Math.abs(by) === 1 ? " point" : " points") : "%"}</span>;
}

const line = (v: number[], top: number) => v.map((n, i) => `${i ? "L" : "M"}${v.length > 1 ? (i / (v.length - 1)) * 100 : 50} ${100 - (n / top) * 100}`).join("");

export function Tile({ label, value, unit = "number", was, up, trend, hint, href, i = 0 }: { label: string; href?: string; value: number; unit?: Unit; was?: number; up?: "good" | "bad" | "plain"; trend?: number[]; hint?: string; i?: number }) {
  const top = Math.max(1, ...(trend ?? []));
  return (
    <li className={`dash-in relative flex flex-col rounded-2xl border border-line bg-card p-4 md:p-5 ${href ? "transition-colors hover:border-accent" : ""}`} style={order(i)}>
      <p className="text-sm font-semibold text-muted">{href ? <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl hover:text-foreground">{label}</Link> : label}</p>
      <p className="mt-1.5 font-display text-[1.7rem] font-extrabold leading-none tracking-tight md:text-3xl">{say(value, unit)}</p>
      <div className="mt-auto flex min-h-9 items-end justify-between gap-3 pt-3">
        {was !== undefined ? <Change now={value} was={was} up={up} points={unit === "percent"} /> : <span className="text-sm text-muted">{hint}</span>}
        {trend && trend.length > 2 && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="h-7 w-20 shrink-0 overflow-visible max-sm:hidden"><path d={line(trend, top)} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>}
      </div>
    </li>
  );
}
export const Tiles = ({ children }: { children: ReactNode }) => <ul className="mb-5 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{children}</ul>;

function AsTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mt-4 print:hidden">
      <summary className="min-h-10 cursor-pointer content-center text-sm font-bold text-muted hover:text-foreground">Show as a table</summary>
      <div className="mt-1 max-h-80 overflow-auto"><table className="w-full text-left text-sm tabular-nums"><thead><tr className="border-b border-line-strong">{head.map((h, i) => <th key={h} scope="col" className={`py-2 pr-4 font-bold ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map((r, k) => <tr key={k}>{r.map((c, i) => (i ? <td key={i} className="py-2 pr-4 text-right">{c}</td> : <th key={i} scope="row" className="py-2 pr-4 font-normal">{c}</th>))}</tr>)}</tbody></table></div>
    </details>
  );
}

/** Something over time, with the time before in grey */
export function Trend({ data, name, unit = "number", bars = false }: { data: Point[]; name: string; unit?: Unit; /** For things that happen now and then: a line would draw values between them that never were */ bars?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const top = roof(Math.max(...data.map((p) => Math.max(p.n, p.was)))), n = data.length, x = (i: number) => (bars ? ((i + 0.5) / n) * 100 : n > 1 ? (i / (n - 1)) * 100 : 50), y = (v: number) => 100 - (v / top) * 100;
  const last = Math.max(0, n - 1), p = at === null ? null : data[at], had = data.some((d) => d.was);
  const point = (e: PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(last, bars ? Math.floor(((e.clientX - r.left) / r.width) * n) : Math.round(((e.clientX - r.left) / r.width) * last)))); };
  const key = (e: KeyboardEvent) => {
    const to = { ArrowLeft: (at ?? n) - 1, ArrowRight: (at ?? last) + 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(last, to)));
  };
  const said = data[at ?? last];
  // At most about six dates, always with the newest
  const step = Math.max(1, Math.ceil(n / 6)), ticks = data.map((d, i) => ({ ...d, i })).filter(({ i }) => (last - i) % step === 0);
  return (
    <div>
      {had && <p className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted"><span className="flex items-center gap-2"><i aria-hidden="true" className={bars ? "size-3 rounded-[2px] bg-accent" : "h-0.5 w-5 bg-accent"} />{name}</span><span className="flex items-center gap-2"><i aria-hidden="true" className={bars ? "size-3 rounded-[2px] bg-foreground/25" : "h-0.5 w-5 bg-foreground/35"} />The time before</span></p>}
      <div className="flex gap-3">
        <div aria-hidden="true" className="relative w-10 shrink-0 text-right text-xs tabular-nums text-muted">{[top, top / 2, 0].map((v) => <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(v)}%` }}>{short(v, unit)}</span>)}</div>
        <div role="slider" tabIndex={0} aria-label={`${name}, over time. Use the arrow keys to read each point.`} aria-valuemin={0} aria-valuemax={last} aria-valuenow={at ?? last} aria-valuetext={said && `${said.full}: ${say(said.n, unit)}${said.wasFull ? `, before that ${say(said.was, unit)}` : ""}`} onKeyDown={key} onFocus={() => setAt((v) => v ?? last)} onBlur={() => setAt(null)} onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => e.pointerType === "mouse" && setAt(null)} className="relative h-52 min-w-0 flex-1 cursor-crosshair touch-pan-y rounded-[3px] outline-offset-4 md:h-60">
          {[top, top / 2, 0].map((v) => <i key={v} aria-hidden="true" className={`absolute inset-x-0 h-px ${v ? "bg-line" : "bg-line-strong"}`} style={{ top: `${y(v)}%` }} />)}
          {bars && <div aria-hidden="true" className="absolute inset-0 flex">{data.map((d, i) => <span key={d.full} className={`flex h-full min-w-0 flex-1 items-end justify-center gap-px sm:gap-0.5 sm:px-px ${at === i ? "bg-foreground/[0.05]" : ""}`}>{had && <i className="adm-col w-full max-w-5 rounded-t-[4px] bg-foreground/25" style={{ height: `${(d.was / top) * 100}%` }} />}<i className="adm-col w-full max-w-5 rounded-t-[4px] bg-accent" style={{ height: `${(d.n / top) * 100}%` }} /></span>)}</div>}
          {!bars && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="adm-draw absolute inset-0 h-full w-full overflow-visible">
            {had && <path d={line(data.map((d) => d.was), top)} fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
            {n > 1 && <path d={`${line(data.map((d) => d.n), top)}L100 100L0 100Z`} fill="var(--accent)" fillOpacity="0.1" />}
            <path d={line(data.map((d) => d.n), top)} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>}
          {!bars && at !== null && <i aria-hidden="true" className="absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${x(at)}%` }} />}
          {!bars && <i aria-hidden="true" className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-card" style={{ left: `${x(at ?? last)}%`, top: `${y(data[at ?? last]?.n ?? 0)}%` }} />}
          {p && (
            <div className="pointer-events-none absolute -top-2 z-10 w-max max-w-52 rounded-[3px] bg-[#071c37] px-3.5 py-2.5 text-sm text-white shadow-card ring-1 ring-white/15" style={at! > n / 2 ? { right: `calc(${100 - x(at!)}% + 12px)` } : { left: `calc(${x(at!)}% + 12px)` }}>
              <p className="font-display text-lg font-extrabold leading-tight">{say(p.n, unit)}</p><p className="text-white/75">{p.full}</p>
              {p.wasFull && had && <p className="mt-1.5 border-t border-white/15 pt-1.5 text-white/75"><strong className="text-white">{say(p.was, unit)}</strong> {p.wasFull}</p>}
            </div>
          )}
        </div>
      </div>
      <div aria-hidden="true" className="relative ml-13 mt-2 h-4 text-xs text-muted">{ticks.map((t, k) => <span key={t.i} className={`absolute whitespace-nowrap ${ticks.length > 3 && (ticks.length - 1 - k) % 2 ? "max-sm:hidden" : ""}`} style={{ left: `${x(t.i)}%`, transform: `translateX(${n === 1 || (bars && n < 20) ? "-50%" : t.i === last ? "-100%" : t.i === 0 ? "0" : "-50%"})` }}>{t.label}</span>)}</div>
      <AsTable head={["When", name, ...(had ? ["The time before"] : [])]} rows={[...data].reverse().map((d) => [d.full, say(d.n, unit), ...(had ? [d.wasFull ? say(d.was, unit) : ""] : [])])} />
    </div>
  );
}

/** One bar for each hour or weekday. Point at or tab to a bar to read it. */
export function Columns({ data, name, unit = "number" }: { data: { label: string; full: string; n: number }[]; name: string; unit?: Unit }) {
  const best = data.reduce((m, d, i) => (d.n > data[m].n ? i : m), 0), [at, setAt] = useState<number | null>(null), i = at ?? best, top = Math.max(1, ...data.map((d) => d.n));
  return (
    <div>
      <p className="min-h-12 text-sm text-muted"><strong className="block font-display text-xl font-extrabold text-foreground">{say(data[i].n, unit)}</strong>{data[i].full}{at === null && ", the most"}</p>
      <ul aria-label={name} className="mt-4 flex h-32 items-end gap-0.5 border-b border-line-strong" onPointerLeave={() => setAt(null)}>
        {data.map((d, k) => (
          <li key={d.full} className="h-full min-w-0 flex-1">
            <button type="button" aria-label={`${d.full}: ${say(d.n, unit)}`} onPointerEnter={() => setAt(k)} onFocus={() => setAt(k)} onBlur={() => setAt(null)} onClick={() => setAt(k)} className="group flex h-full w-full items-end justify-center">
              <span className={`adm-col block w-full max-w-6 rounded-t-[4px] transition-colors ${k === i ? "bg-accent" : "bg-accent/40 group-hover:bg-accent/65"}`} style={{ ...order(Math.min(k, 8)), height: d.n ? `${Math.max(3, (d.n / top) * 100)}%` : "0" }} />
            </button>
          </li>
        ))}
      </ul>
      <ul aria-hidden="true" className="mt-2 flex gap-0.5 text-center text-xs text-muted">{data.map((d) => <li key={d.full} className="min-w-0 flex-1 overflow-visible whitespace-nowrap">{d.label}</li>)}</ul>
    </div>
  );
}

/** A list from most to least, each with its bar */
export function Rank({ rows, unit = "number", total, empty = "Nothing yet.", compare = true, most = 6, link }: { rows: { id: string; name: string; n: number; was?: number; note?: string }[]; unit?: Unit; /** Shows each as a share of this */ total?: number; empty?: string; compare?: boolean; most?: number; link?: string }) {
  const [all, setAll] = useState(false), top = Math.max(1, ...rows.map((r) => r.n)), shown = all ? rows : rows.slice(0, most);
  if (!rows.length) return <p className="text-muted">{empty}</p>;
  return (
    <>
      <ul className="grid gap-4">
        {shown.map((r, i) => (
          <li key={r.id || "none"}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 font-semibold [overflow-wrap:anywhere] sm:truncate" title={r.name}>{link ? <Link href={link + r.id} className="hover:underline">{r.name}</Link> : r.name}{r.note && <span className="ml-2 font-normal text-muted">{r.note}</span>}</span>
              <span className="flex shrink-0 items-baseline gap-3 tabular-nums">{compare && r.was !== undefined && r.was > 0 && <span className="max-sm:hidden"><Change now={r.n} was={r.was} up="plain" /></span>}{total ? <span className="text-sm text-muted">{Math.round((r.n / total) * 100)}%</span> : null}<strong className="font-display font-extrabold">{say(r.n, unit)}</strong></span>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-2 rounded-[2px] bg-foreground/[0.07]"><i className="adm-bar-in block h-full rounded-[2px] rounded-r-[4px] bg-accent" style={{ ...order(i), width: `${Math.max(1.5, (r.n / top) * 100)}%` }} /></div>
          </li>
        ))}
      </ul>
      {rows.length > most && <button type="button" onClick={() => setAll(!all)} className="mt-4 min-h-10 text-sm font-bold text-accent-text underline underline-offset-4 hover:no-underline print:hidden">{all ? "Show fewer" : `Show all ${rows.length}`}</button>}
    </>
  );
}

/** Steps people go through, and how many are left at each */
export function Steps({ steps, loose = false }: { steps: { name: string; n: number }[]; /** The steps are counted separately, so one can be larger than the one before */ loose?: boolean }) {
  const top = Math.max(1, ...steps.map((s) => s.n));
  const drops = steps.map((s, i) => (i ? steps[i - 1].n - s.n : 0)), worst = Math.max(...drops);
  return (
    <ol className="grid gap-1">
      {steps.map((s, i) => (
        <li key={s.name}>
          {i > 0 && <p className={`flex min-h-8 items-center gap-2 pl-3 text-sm ${!loose && worst > 0 && drops[i] === worst ? "font-bold text-accent-text" : "text-muted"}`}><i aria-hidden="true" className="h-4 w-0.5 bg-current opacity-40" />{loose ? steps[i - 1].n > 0 && drops[i] >= 0 && `${Math.round((s.n / steps[i - 1].n) * 100)}% of them` : drops[i] > 0 ? `${drops[i].toLocaleString("en-IN")} ${drops[i] === 1 ? "person" : "people"} left here (${Math.round((drops[i] / (steps[i - 1].n || 1)) * 100)}%)` : "Nobody left here"}</p>}
          <div className="relative flex min-h-12 items-center justify-between gap-4 overflow-hidden rounded-[3px] bg-foreground/[0.05] px-4">
            <i aria-hidden="true" className="adm-bar-in absolute inset-y-0 left-0 bg-accent/20" style={{ ...order(i), width: `${(s.n / top) * 100}%`, borderLeft: "3px solid var(--accent)" }} />
            <span className="relative min-w-0 font-semibold">{s.name}</span><strong className="relative shrink-0 font-display text-lg font-extrabold tabular-nums">{s.n.toLocaleString("en-IN")}</strong>
          </div>
        </li>
      ))}
    </ol>
  );
}
