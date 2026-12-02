"use client";

import Link from "next/link";
import { useState } from "react";
import { Bar, Card, Skeleton } from "@/components/dashboard/ui";
import { ArrowRight, Calendar, Check, Lock, Play } from "@/components/ui/Icons";
import { demoClient } from "@/content/demo-client";
import type { Program } from "@/content/programs";
import { currentWeek, doneKey, fmtDate, sessionDate, weekdayIndex } from "@/lib/demo";
import { toggleDone, useDemo, useToday } from "@/lib/demo-store";
import { DAY_NAMES, doneCount, startedAgo, totalSessions } from "@/lib/progress";

/**
 * The program player: the video on the left, every week and session on the right.
 * Video itself plays here once the video platform is connected (the email watermark
 * is part of the plan, to discourage sharing).
 */
export function ProgramPlayer({ program: p }: { program: Program }) {
  const now = useToday();
  const demo = useDemo();
  const [pick, setPick] = useState<{ w: number; d: number } | null>(null);
  const [openWeek, setOpenWeek] = useState<number | null>(null);
  if (!now) return <Skeleton />;

  const ago = startedAgo(p.id);
  const cur = currentWeek(ago, p.weeks, now);
  const q = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const qw = q && Number(q.get("w")), qd = q && q.get("d") !== null ? Number(q.get("d")) : NaN;

  // default session: from the link, else today's, else the next scheduled one this week.
  // It does NOT depend on what is done, so marking a workout done never moves you away from it.
  const sessions = p.week.map((s, d) => ({ s, d })).filter((x) => x.s);
  const today = weekdayIndex(now);
  const defaultDay = p.week[today] ? today : (sessions.find((x) => x.d > today) ?? sessions[0]).d;
  const sel = pick ?? (qw && !Number.isNaN(qd) && p.week[qd] ? { w: qw, d: qd } : { w: cur, d: defaultDay });
  const name = p.week[sel.d] ?? "Workout";
  const key = doneKey(p.id, sel.w, sel.d);
  const isDone = demo.done.includes(key);
  const unlocks = (w: number) => sessionDate(ago, w, 0, now);
  const locked = (w: number) => !!p.weeklyUnlock && w > cur;
  const n = doneCount(p, demo.done), total = totalSessions(p);
  const open = openWeek ?? cur;

  // next session after the selected one
  const order = Array.from({ length: p.weeks }, (_, i) => i + 1).flatMap((w) => sessions.map((x) => ({ w, d: x.d })));
  const idx = order.findIndex((o) => o.w === sel.w && o.d === sel.d);
  const nextS = order.slice(idx + 1).find((o) => !locked(o.w));

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
      <div className="min-w-0">
        <Link href="/dashboard/programs" className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted hover:text-foreground">← My programs</Link>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-4xl">{p.name}</h1>
        <p className="mt-1 text-sm text-muted">Week {sel.w} · {DAY_NAMES[sel.d]} · {name}</p>

        {/* Player */}
        <div className="relative mt-5 aspect-video overflow-hidden rounded-2xl bg-[#04122a] text-white shadow-card">
          <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(70% 90% at 75% 15%, rgb(219 70 66 / 0.35), transparent 70%)" }} />
          <p aria-hidden="true" className="pointer-events-none absolute left-[8%] top-[20%] select-none -rotate-12 text-sm font-bold text-white/15 md:text-lg">{demoClient.email}</p>
          <p aria-hidden="true" className="pointer-events-none absolute bottom-[26%] right-[8%] select-none -rotate-12 text-sm font-bold text-white/15 md:text-lg">{demoClient.email}</p>
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center">
              <span className="mx-auto grid size-20 place-items-center rounded-full bg-accent shadow-[0_12px_30px_-8px_rgb(219_70_66/0.9)]"><Play width={30} height={30} className="ml-1" /></span>
              <p className="mt-4 px-6 text-xs font-bold uppercase tracking-[0.14em] text-white/70">Video plays here once the video platform is connected</p>
            </div>
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-8">
            <span className="text-xs font-semibold tabular-nums text-white/70">0:00</span>
            <span className="relative h-1 flex-1 rounded-full bg-white/25"><i className="absolute inset-y-0 left-0 w-0 rounded-full bg-accent" /></span>
            <span className="text-xs font-semibold tabular-nums text-white/70">{p.minutes}:00</span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => toggleDone(key)} aria-pressed={isDone} className={`btn-brick !min-h-14 sm:!px-8 ${isDone ? "btn-brick--outline" : ""}`}>
            <Check width={17} height={17} strokeWidth={3} />{isDone ? "Done. Tap to undo" : "Mark workout done"}
          </button>
          {nextS && (
            <button type="button" onClick={() => { setPick(nextS); setOpenWeek(nextS.w); }} className="text-link">Next session <ArrowRight width={16} height={16} /></button>
          )}
        </div>

        <Card className="mt-6">
          <h2 className="font-display text-lg font-extrabold">Before you start</h2>
          <ul className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-3">
            <li><strong className="block text-foreground">You need</strong>{p.equipment}</li>
            <li><strong className="block text-foreground">Time</strong>About {p.minutes} minutes</li>
            <li><strong className="block text-foreground">Tip</strong>Warm up first. Stop if something hurts.</li>
          </ul>
        </Card>
      </div>

      {/* Weeks */}
      <div className="min-w-0 xl:sticky xl:top-6">
        <Card>
          <div className="flex items-baseline justify-between"><h2 className="font-display text-lg font-extrabold">Your weeks</h2><span className="text-xs font-bold text-muted">{n} / {total} done</span></div>
          <div className="mt-3"><Bar pct={(n / total) * 100} label="Program progress" /></div>
          <ul className="mt-4 divide-y divide-line">
            {Array.from({ length: p.weeks }, (_, i) => i + 1).map((w) => {
              const wDone = sessions.filter((x) => demo.done.includes(doneKey(p.id, w, x.d))).length;
              const isOpen = open === w && !locked(w);
              return (
                <li key={w}>
                  <button type="button" aria-expanded={isOpen} disabled={locked(w)} onClick={() => setOpenWeek(isOpen ? -1 : w)} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-left disabled:cursor-not-allowed">
                    <span className={`text-sm font-bold ${locked(w) ? "text-muted" : ""}`}>Week {w}{w === cur && <span className="ml-2 rounded-[2px] bg-accent/12 px-1.5 py-0.5 text-[0.5625rem] font-extrabold uppercase tracking-wider text-accent-text">Now</span>}</span>
                    {locked(w) ? <span className="flex items-center gap-1.5 text-xs text-muted"><Lock width={13} height={13} />Unlocks {fmtDate(unlocks(w), { day: "numeric", month: "short" })}</span> : <span className="text-xs font-semibold text-muted">{wDone}/{sessions.length}</span>}
                  </button>
                  {isOpen && (
                    <ul className="mb-3 space-y-1">
                      {sessions.map(({ s, d }) => {
                        const on = sel.w === w && sel.d === d;
                        const ok = demo.done.includes(doneKey(p.id, w, d));
                        return (
                          <li key={d}>
                            <button type="button" onClick={() => setPick({ w, d })} aria-current={on ? "true" : undefined} className={`flex min-h-12 w-full items-center gap-3 rounded-[3px] px-3 text-left text-sm transition-colors ${on ? "bg-accent text-white" : "hover:bg-foreground/[0.06]"}`}>
                              <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${ok ? (on ? "border-white bg-white text-accent" : "border-accent bg-accent text-white") : on ? "border-white" : "border-line-strong"}`}>{ok && <Check width={11} height={11} strokeWidth={4} />}</span>
                              <span className="min-w-0 flex-1"><span className="block font-semibold">{DAY_NAMES[d].slice(0, 3)} · {s}</span><span className={`block text-xs ${on ? "text-white/75" : "text-muted"}`}>{p.minutes} min</span></span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          {p.weeklyUnlock && <p className="mt-3 flex items-start gap-2 text-xs text-muted"><Calendar width={14} height={14} className="mt-0.5 shrink-0 text-accent" />A new week unlocks every Monday, to keep you on track.</p>}
        </Card>
      </div>
    </div>
  );
}
