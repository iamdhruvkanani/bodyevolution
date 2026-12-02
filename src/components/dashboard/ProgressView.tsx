"use client";

import { useState, type FormEvent } from "react";
import { Card, DashHeading, Skeleton, Stat } from "@/components/dashboard/ui";
import { Check, Lock } from "@/components/ui/Icons";
import { fmtDate } from "@/lib/demo";
import { addCheckin, addWeight, useDemo, useToday } from "@/lib/demo-store";
import { weekKey } from "@/lib/progress";

/** Weight over time as a line. Plain SVG, no chart library. */
function WeightChart({ points }: { points: { d: string; kg: number }[] }) {
  if (points.length < 2) return <p className="py-10 text-center text-sm text-muted">Log your weight twice to see a line.</p>;
  const W = 640, H = 220, PX = 36, PY = 24;
  const kgs = points.map((p) => p.kg);
  const lo = Math.floor(Math.min(...kgs) - 0.5), hi = Math.ceil(Math.max(...kgs) + 0.5);
  const x = (i: number) => PX + (i / (points.length - 1)) * (W - PX * 2);
  const y = (kg: number) => PY + (1 - (kg - lo) / (hi - lo)) * (H - PY * 2);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.kg).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1)},${H - PY} L${x(0)},${H - PY} Z`;
  const ticks = [lo, (lo + hi) / 2, hi];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Weight from ${kgs[0]} kilograms to ${kgs[kgs.length - 1]} kilograms over ${points.length} logs`} className="h-auto w-full">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PX} x2={W - PX} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="1" />
          <text x={PX - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{t % 1 ? t.toFixed(1) : t}</text>
        </g>
      ))}
      <path d={area} fill="var(--accent)" opacity="0.1" />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => <circle key={p.d} cx={x(i)} cy={y(p.kg)} r={i === points.length - 1 ? 5 : 3.5} fill={i === points.length - 1 ? "var(--accent)" : "var(--background)"} stroke="var(--accent)" strokeWidth="2" />)}
    </svg>
  );
}

const FEELINGS = ["Tough", "Hard", "OK", "Good", "Great"];

/** Progress: weight chart, log a weight, the weekly check-in, and private photo tiles. */
export function ProgressView() {
  const now = useToday();
  const demo = useDemo();
  const [kg, setKg] = useState("");
  const [kgErr, setKgErr] = useState("");
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  if (!now) return <Skeleton />;

  const w = demo.weights;
  const change = w.length > 1 ? w[w.length - 1].kg - w[0].kg : 0;
  const wk = weekKey(now);
  const mine = demo.checkins.find((c) => c.week === wk);

  function logWeight(e: FormEvent) {
    e.preventDefault();
    const n = parseFloat(kg.replace(",", "."));
    if (!(n >= 30 && n <= 250)) return setKgErr("Enter a weight between 30 and 250 kg.");
    addWeight(Math.round(n * 10) / 10);
    setKg("");
    setKgErr("");
  }
  function sendCheckin(e: FormEvent) {
    e.preventDefault();
    if (!rating) return;
    addCheckin(wk, rating, note.trim());
    setSent(true);
  }

  return (
    <>
      <DashHeading title="Progress" sub="Small numbers, logged often, tell the real story." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Started at" value={w.length ? `${w[0].kg.toFixed(1)}` : "–"} note="kg" />
        <Stat label="Now" value={w.length ? `${w[w.length - 1].kg.toFixed(1)}` : "–"} note="kg" />
        <Stat label="Change" value={`${change <= 0 ? "−" : "+"}${Math.abs(change).toFixed(1)}`} note="kg since you started" />
        <Stat label="Logs" value={`${w.length}`} note="weigh-ins so far" />
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <h2 className="font-display text-lg font-extrabold">Weight</h2>
          <div className="mt-3"><WeightChart points={w} /></div>
          <ol className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            {w.slice(-4).map((p) => <li key={p.d}>{fmtDate(new Date(p.d), { day: "numeric", month: "short" })}: <strong className="text-foreground">{p.kg.toFixed(1)} kg</strong></li>)}
          </ol>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-extrabold">Log today&apos;s weight</h2>
          <form onSubmit={logWeight} noValidate className="mt-4">
            <label htmlFor="kg" className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Weight</label>
            <div className="mt-1.5 flex gap-2">
              <div className="relative flex-1">
                <input id="kg" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value.replace(/[^0-9.,]/g, ""))} aria-invalid={!!kgErr} aria-describedby={kgErr ? "kg-err" : undefined} placeholder="e.g. 75.4" className="min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 pr-12 text-base outline-none focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent" />
                <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">kg</span>
              </div>
              <button type="submit" className="btn-brick !min-h-12 !px-5">Log</button>
            </div>
            {kgErr && <p id="kg-err" role="alert" className="mt-1.5 text-xs font-semibold text-accent-text">{kgErr}</p>}
            <p className="mt-3 text-xs text-muted">Weigh in the morning, before eating, for steadier numbers.</p>
          </form>
        </Card>
      </div>

      {/* Check-in */}
      <Card className="mt-6" >
        <div id="checkin" className="scroll-mt-24">
          <p className="eyebrow">Weekly check-in</p>
          <h2 className="mt-2 font-display text-xl font-extrabold">{mine || sent ? "Sent. Thank you." : "How did this week go?"}</h2>
          {mine || sent ? (
            <div className="mt-3 text-sm">
              <p className="font-semibold">You felt: {FEELINGS[(mine?.rating ?? rating) - 1]}</p>
              {(mine?.note ?? note) && <p className="mt-1 text-muted">&ldquo;{mine?.note ?? note}&rdquo;</p>}
              <p className="mt-3 rounded-[3px] bg-accent/10 p-3 text-xs text-foreground/80">Preview: in the real app this goes to your coach, and their reply appears here.</p>
            </div>
          ) : (
            <form onSubmit={sendCheckin} noValidate className="mt-4">
              <p id="feel" className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">How did you feel?</p>
              <div role="radiogroup" aria-labelledby="feel" className="mt-2 grid grid-cols-5 gap-2 sm:max-w-lg">
                {FEELINGS.map((f, i) => <button key={f} type="button" role="radio" aria-checked={rating === i + 1} onClick={() => setRating(i + 1)} className="chip !min-h-12 justify-center !px-1 text-[0.75rem] aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white">{f}</button>)}
              </div>
              <label htmlFor="note" className="mt-5 block text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Anything to tell your coach? <span className="font-semibold normal-case tracking-normal">(optional)</span></label>
              <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} className="mt-1.5 w-full max-w-2xl rounded-[3px] border border-line-strong bg-background px-4 py-3 text-base outline-none focus:border-accent focus-visible:outline-offset-0" />
              <button type="submit" disabled={!rating} className="btn-brick mt-4 !min-h-12 disabled:opacity-50">Send check-in <Check width={16} height={16} /></button>
              {!rating && <p className="mt-2 text-xs text-muted">Pick how you felt to send it.</p>}
            </form>
          )}
        </div>
      </Card>

      {/* Photos */}
      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold">Progress photos</h2>
          <span className="flex items-center gap-2 text-xs font-bold text-muted"><Lock width={14} height={14} className="text-accent" />Private: only you and your coach</span>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="grid aspect-[3/4] place-items-center rounded-xl border border-dashed border-line-strong bg-foreground/[0.03] text-center">
              <span className="px-3 text-xs font-semibold text-muted">{i === 0 ? "Start" : `Week ${i * 4}`}<span className="mt-1 block font-normal">Photo upload comes with accounts</span></span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
