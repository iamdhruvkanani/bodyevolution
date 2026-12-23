"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useT } from "@/i18n/client";
import { order } from "@/components/dashboard/ui";
import { fmtDate } from "@/lib/demo";

type Point = { d: string; kg: number };
/** "2026-03-09" as a local date (new Date("...") would read it as UTC) */
const toDate = (d: string) => { const [y, m, day] = d.split("-").map(Number); return new Date(y, m - 1, day); };
const short = (d: string) => fmtDate(toDate(d), { day: "numeric", month: "short" });

/** A small line without axes, for the dashboard home. The numbers beside it carry the meaning. */
export function Spark({ points }: { points: Point[] }) {
  if (points.length < 2) return null;
  const kgs = points.map((p) => p.kg), lo = Math.min(...kgs), hi = Math.max(...kgs);
  const t0 = toDate(points[0].d).getTime(), span = toDate(points[points.length - 1].d).getTime() - t0 || 1;
  const line = points.map((p, i) => `${i ? "L" : "M"}${(((toDate(p.d).getTime() - t0) / span) * 300).toFixed(1)},${(8 + (1 - (p.kg - lo) / (hi - lo || 1)) * 52).toFixed(1)}`).join(" ");
  return (
    <svg viewBox="0 0 300 68" preserveAspectRatio="none" aria-hidden="true" className="mt-4 h-16 w-full overflow-visible">
      <path d={`${line} L300,68 L0,68 Z`} fill="var(--accent)" opacity="0.1" />
      <path d={line} pathLength={1} className="dash-line" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const H = 260, L = 34, R = 16, T = 22, B = 30;

/** Weight over time. Point at it (or touch it) to read any weigh-in. Plain SVG, no chart library. */
export function WeightChart({ points }: { points: Point[] }) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const enough = points.length > 1;
  const kgs = points.map((p) => p.kg);
  const lo = Math.floor(Math.min(...kgs) - 0.4), hi = Math.ceil(Math.max(...kgs) + 0.4);
  const step = Math.max(1, Math.ceil((hi - lo) / 4));
  const ticks: number[] = [];
  for (let t = lo; t <= hi; t += step) ticks.push(t);
  const top = Math.max(hi, ticks[ticks.length - 1]);
  const times = points.map((p) => toDate(p.d).getTime());
  const x = (i: number) => L + ((times[i] - times[0]) / (times[times.length - 1] - times[0] || 1)) * (W - L - R);
  const y = (kg: number) => T + (1 - (kg - lo) / (top - lo)) * (H - T - B);
  const last = points.length - 1;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.kg).toFixed(1)}`).join(" ");
  // As many dates as fit, always including the first and the last
  const every = Math.max(1, Math.ceil(last / Math.max(1, Math.floor((W - L - R) / 90))));
  const dated = points.map((_, i) => i).filter((i) => i === last || (i % every === 0 && x(last) - x(i) > 60));

  function point(e: PointerEvent<SVGSVGElement>) {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let best = 0;
    points.forEach((_, i) => { if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i; });
    setAt(best);
  }

  return (
    <div ref={box} className="relative" style={{ minHeight: enough ? H : undefined }}>
      {!enough && <p className="py-10 text-muted">Log your weight twice to see a line.</p>}
      {enough && W > 0 && (
        <>
          <svg width={W} height={H} role="img" aria-label={t("Weight from {a} kg on {b} to {c} kg on {d}", { a: kgs[0], b: t(short(points[0].d)), c: kgs[last], d: t(short(points[last].d)) })} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)} className="block [touch-action:pan-y]">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line)" />
                <text x={L - 10} y={y(t) + 4} textAnchor="end" fontSize="12" fill="var(--muted)">{t}</text>
              </g>
            ))}
            {dated.map((i) => <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"} fontSize="12" fill="var(--muted)">{short(points[i].d)}</text>)}
            <path d={`${line} L${x(last)},${H - B} L${x(0)},${H - B} Z`} fill="var(--accent)" opacity="0.08" />
            {at !== null && <line x1={x(at)} x2={x(at)} y1={T - 8} y2={H - B} stroke="var(--line-strong)" />}
            <path key={points.length} d={line} pathLength={1} className="dash-line" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, i) => <circle key={p.d} className="dash-dot" style={order(i)} cx={x(i)} cy={y(p.kg)} r={i === at || i === last ? 6 : 4} fill="var(--accent)" stroke="var(--background)" strokeWidth="2" />)}
          </svg>
          {at !== null && (
            <p aria-hidden="true" className="pointer-events-none absolute top-0 whitespace-nowrap rounded-[3px] bg-[#071c37] px-3 py-1.5 text-sm text-white shadow-card ring-1 ring-white/15" style={{ left: Math.min(W - 70, Math.max(70, x(at))), transform: `translate(-50%, ${Math.max(0, y(points[at].kg) - 52)}px)` }}>
              <strong className="tabular-nums">{points[at].kg.toFixed(1)} kg</strong> <span className="text-white/75">{short(points[at].d)}</span>
            </p>
          )}
        </>
      )}
    </div>
  );
}
