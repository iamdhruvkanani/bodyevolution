"use client";

import { useState, type FormEvent } from "react";
import { useMine } from "@/client/Mine";
import { firstName } from "@/client/types";
import { Card, CardTitle, DashHeading, Skeleton } from "@/components/dashboard/ui";
import { WeightChart } from "@/components/dashboard/WeightChart";
import { ArrowRight, Lock } from "@/components/ui/Icons";
import { useT } from "@/i18n/client";
import { fmtDate } from "@/lib/demo";
import { weekKey } from "@/lib/progress";

const FEELINGS = ["Tough", "Hard", "OK", "Good", "Great"];

/** Progress: weight chart, log a weight, the weekly check-in, and private photo tiles. */
export function ProgressView() {
  const { now, state: demo, coach, sample, ...me } = useMine();
  const [kg, setKg] = useState("");
  const [kgErr, setKgErr] = useState("");
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const t = useT();
  if (!now) return <Skeleton />;

  const w = demo.weights;
  const change = w.length > 1 ? w[w.length - 1].kg - w[0].kg : 0;
  const wk = weekKey(now);
  const mine = demo.checkins.find((c) => c.week === wk);

  async function logWeight(e: FormEvent) {
    e.preventDefault();
    const n = parseFloat(kg.replace(",", "."));
    if (!(n >= 30 && n <= 250)) return setKgErr("Enter a weight between 30 and 250 kg.");
    setBusy(true);
    const bad = await me.logWeight(Math.round(n * 10) / 10);
    setBusy(false);
    setKgErr(bad);
    if (!bad) setKg("");
  }
  async function sendCheckin(e: FormEvent) {
    e.preventDefault();
    if (!rating || busy) return;
    setBusy(true);
    const bad = await me.checkIn(wk, rating, note.trim());
    setBusy(false);
    setFailed(bad);
    setSent(!bad);
  }

  const coachName = firstName(coach);
  const sentRating = mine?.rating ?? rating, sentNote = mine?.note ?? note;

  return (
    <>
      <DashHeading title="Your progress" />

      <Card i={1}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle>Weight</CardTitle>
            <p className="mt-3 flex items-baseline gap-2"><span className="font-display text-6xl font-extrabold leading-none tabular-nums md:text-7xl">{w.length ? w[w.length - 1].kg.toFixed(1) : "–"}</span><span className="text-lg font-semibold text-muted">kg</span></p>
            {w.length > 1 && <p className="mt-3 text-muted">{Math.abs(change).toFixed(1)} kg {change <= 0 ? "down" : "up"} from {w[0].kg.toFixed(1)} kg when you started</p>}
          </div>
          <form onSubmit={logWeight} noValidate className="w-full md:w-72">
            <label htmlFor="kg" className="text-sm font-semibold">Today&apos;s weight</label>
            <div className="mt-2 flex gap-2">
              <div className="relative min-w-0 flex-1">
                <input id="kg" inputMode="decimal" autoComplete="off" value={kg} onChange={(e) => setKg(e.target.value.replace(/[^0-9.,]/g, ""))} aria-invalid={!!kgErr} aria-describedby={kgErr ? "kg-err" : undefined} placeholder="75.4" className="min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 pr-12 text-base outline-none focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent" />
                <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">kg</span>
              </div>
              <button type="submit" disabled={busy} className="btn-brick !min-h-12 !px-6">Log</button>
            </div>
            {kgErr && <p id="kg-err" role="alert" className="mt-1.5 text-sm font-semibold text-accent-text">{kgErr}</p>}
          </form>
        </div>
        <div className="mt-8"><WeightChart points={w} /></div>
        {w.length > 0 && (
          <details className="group mt-4 border-t border-line pt-1">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-muted hover:text-foreground">All weigh-ins <ArrowRight width={16} height={16} className="rotate-90 transition-transform group-open:-rotate-90" /></summary>
            <table className="mt-1 w-full text-left text-sm">
              <thead className="sr-only"><tr><th scope="col">Date</th><th scope="col">Weight</th></tr></thead>
              <tbody className="divide-y divide-line">
                {[...w].reverse().map((p) => <tr key={p.d}><td className="py-2.5 text-muted">{fmtDate(new Date(`${p.d}T00:00`))}</td><td className="py-2.5 text-right font-semibold tabular-nums">{p.kg.toFixed(1)} kg</td></tr>)}
              </tbody>
            </table>
          </details>
        )}
      </Card>

      <div className="mt-5 grid items-start gap-5 md:mt-6 md:gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card i={2} id="checkin" className="scroll-mt-24">
          <CardTitle>{mine || sent ? "Check-in sent." : "How did this week go?"}</CardTitle>
          {mine || sent ? (
            <div className="mt-4" role="status">
              <p className="font-semibold">You felt: {FEELINGS[sentRating - 1]}</p>
              {sentNote && <p className="mt-1.5 text-muted"><span translate="no">&ldquo;{sentNote}&rdquo;</span></p>}
              <p className="mt-5 border-t border-line pt-4 text-sm text-muted">{sample ? "This is a preview, so nothing was sent." : t("{coach} reads this and replies in Messages.", { coach: t(coachName) })}</p>
            </div>
          ) : (
            <form onSubmit={sendCheckin} noValidate className="mt-5">
              <div role="radiogroup" aria-label="How did you feel?" className="grid grid-cols-5 gap-2">
                {FEELINGS.map((f, i) => (
                  <button key={f} type="button" role="radio" aria-checked={rating === i + 1} onClick={() => setRating(i + 1)} className="group flex min-h-20 flex-col items-center justify-end gap-2.5 rounded-[3px] border-2 border-line-strong px-1 pb-2.5 pt-3 text-[0.8125rem] font-bold transition-colors hover:border-accent aria-checked:border-accent aria-checked:bg-accent aria-checked:text-white sm:text-sm">
                    {/* The better the week, the taller the stack of bricks */}
                    <span aria-hidden="true" className="flex flex-col-reverse gap-[3px]">{Array.from({ length: i + 1 }, (_, b) => <i key={b} className="h-[5px] w-5 rounded-[1px] bg-accent group-aria-checked:bg-white" />)}</span>
                    {f}
                  </button>
                ))}
              </div>
              <label htmlFor="note" className="mt-6 block text-sm font-semibold">Anything to tell {coachName}? <span className="font-normal text-muted">Optional</span></label>
              <textarea id="note" rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} className="mt-2 block w-full rounded-[3px] border border-line-strong bg-background px-4 py-3 text-base outline-none focus:border-accent focus-visible:outline-offset-0" />
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={!rating || busy} className="btn-brick !min-h-12 !px-6 disabled:opacity-50">Send check-in</button>
                {!rating && <p className="text-sm text-muted">Pick how you felt first.</p>}
                {failed && <p role="alert" className="text-sm font-semibold text-accent-text">{failed}</p>}
              </div>
            </form>
          )}
        </Card>

        {sample && <Card i={3}>
          <CardTitle>Progress photos</CardTitle>
          <p className="mt-2 flex items-center gap-2 text-sm text-muted"><Lock width={15} height={15} className="shrink-0 text-accent" />Only you and your coach can see these.</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {["At the start", "Now"].map((x) => <span key={x} className="grid aspect-[4/5] place-items-center rounded-xl border-2 border-dashed border-line-strong font-semibold text-muted">{x}</span>)}
          </div>
          <p className="mt-4 text-sm text-muted">You can add photos once accounts are ready.</p>
        </Card>}
      </div>
    </>
  );
}
