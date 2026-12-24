"use client";

import Image from "next/image";
import { useT } from "@/i18n/client";
import Link from "@/i18n/Link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMine } from "@/client/Mine";
import { Bar, Card, CardTitle, DashHeading, Skeleton, order } from "@/components/dashboard/ui";
import { ArrowRight, Check, Lock, Play } from "@/components/ui/Icons";
import type { Program } from "@/content/programs";
import { currentWeek, doneKey, fmtDate, sessionDate, weekdayIndex } from "@/lib/demo";
import { DAY_NAMES, doneCount, startedAgo, totalSessions } from "@/lib/progress";

/**
 * The program player: the session on the left, the weeks on the right.
 * Video itself plays here once the video platform is connected (the email watermark
 * is part of the plan, to discourage sharing).
 */
export function ProgramPlayer({ program: p }: { program: Program }) {
  const { now, state: demo, programs, library, email, sample, toggle } = useMine();
  const t = useT();
  // The chosen session lives in the address (?w=4&d=0), so links, refresh and Back all agree
  const q = useSearchParams();
  const [opened, setOpened] = useState<{ at: string; w: number } | null>(null);
  if (!now) return <Skeleton />;

  if (!library && !programs.some((o) => o.id === p.id)) return (
    <>
      <DashHeading title={p.name} sub="This program is not in your account yet." />
      <div className="flex flex-wrap gap-3"><Link href={`/workout-programs/${p.id}`} className="btn-brick !min-h-12">See the program <ArrowRight width={16} height={16} /></Link><Link href="/dashboard/programs" className="btn-brick btn-brick--outline !min-h-12">Your programs</Link></div>
    </>
  );

  const ago = startedAgo(programs, p.id, now);
  const cur = currentWeek(ago, p.weeks, now);
  const locked = (w: number) => !!p.weeklyUnlock && w > cur;
  const qw = Number(q.get("w")), qd = q.get("d") === null ? NaN : Number(q.get("d"));

  // default session: from the link, else today's, else the next scheduled one this week.
  // It does NOT depend on what is done, so marking a workout done never moves you away from it.
  const sessions = p.week.map((s, d) => ({ s, d })).filter((x) => x.s);
  const today = weekdayIndex(now);
  const defaultDay = p.week[today] ? today : (sessions.find((x) => x.d > today) ?? sessions[0]).d;
  const linked = Number.isInteger(qw) && qw >= 1 && qw <= p.weeks && !locked(qw) && p.week[qd];
  const sel = linked ? { w: qw, d: qd } : { w: cur, d: defaultDay };
  const name = p.week[sel.d] ?? "Workout";
  const key = doneKey(p.id, sel.w, sel.d);
  const isDone = demo.done.includes(key);
  const n = doneCount(p, demo.done), total = totalSessions(p);
  const open = opened?.at === q.toString() ? opened.w : sel.w;
  const go = (o: { w: number; d: number }) => window.history.replaceState(null, "", `?w=${o.w}&d=${o.d}`);
  const doneIn = (w: number) => sessions.filter((x) => demo.done.includes(doneKey(p.id, w, x.d))).length;

  // next session after the selected one
  const list = Array.from({ length: p.weeks }, (_, i) => i + 1).flatMap((w) => sessions.map((x) => ({ w, d: x.d })));
  const idx = list.findIndex((o) => o.w === sel.w && o.d === sel.d);
  const nextS = list.slice(idx + 1).find((o) => !locked(o.w));
  const nextLocked = p.weeklyUnlock && cur < p.weeks ? cur + 1 : null;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr] xl:gap-8">
      <div className="min-w-0">
        <Link href="/dashboard/programs" className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-foreground"><ArrowRight width={15} height={15} className="rotate-180" />Your programs</Link>
        <p className="mt-3 font-semibold text-muted">{p.name}, week {sel.w}, {DAY_NAMES[sel.d]}</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{name}</h1>

        {/* Player */}
        <div className="dash-in relative mt-6 aspect-video overflow-clip rounded-2xl bg-[#04122a] text-white" style={order(1)}>
          {p.photo && <Image src={p.photo} alt="" fill preload sizes="(min-width: 1280px) 50vw, 100vw" className="dash-photo object-cover opacity-55" style={{ objectPosition: p.photoPosition }} />}
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#04122a] via-[#04122a]/40 to-[#04122a]/30" />
          <p aria-hidden="true" translate="no" className="pointer-events-none absolute left-[8%] top-[16%] -rotate-12 select-none text-sm font-bold text-white/20 md:text-lg">{email}</p>
          <p aria-hidden="true" translate="no" className="pointer-events-none absolute bottom-[26%] right-[8%] -rotate-12 select-none text-sm font-bold text-white/20 md:text-lg">{email}</p>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent md:size-20"><Play width={28} height={28} className="ml-1" /></span>
              <p className="mt-3 px-6 text-sm font-semibold text-white/85">{sample ? "The video plays here once it is connected" : "The video for this workout is coming soon"}</p>
            </div>
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden items-center gap-3 px-5 pb-4 text-sm tabular-nums text-white/75 sm:flex"><span>0:00</span><span className="h-1 flex-1 rounded-full bg-white/25" /><span>{p.minutes}:00</span></div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button type="button" onClick={() => toggle("done", key)} aria-pressed={isDone} className={`btn-brick !min-h-14 w-full sm:w-auto sm:!px-8 ${isDone ? "btn-brick--outline" : ""}`}>
            <Check key={String(isDone)} width={18} height={18} strokeWidth={3} className={isDone ? "dash-tick text-accent" : ""} />{isDone ? "Done. Tap to undo" : "Mark workout done"}
          </button>
          {nextS && (
            <button type="button" onClick={() => go(nextS)} className="text-link">{t("Next: {name}", { name: t(p.week[nextS.d]!) })} <ArrowRight width={16} height={16} /></button>
          )}
          <Link href={`/dashboard/messages?about=${encodeURIComponent(name)}`} className="text-link">Ask about this workout</Link>
        </div>

        <p className="mt-7 max-w-2xl border-t border-line pt-5 leading-relaxed text-muted">
          About {p.minutes} minutes. {p.equipment === "None" ? "No equipment needed." : p.where === "gym" ? "You need a gym." : `You need: ${p.equipment.toLowerCase()}.`} Warm up first, and stop if something hurts.
        </p>
      </div>

      {/* Weeks */}
      <Card i={2} className="min-w-0 xl:sticky xl:top-6">
        <div className="flex items-baseline justify-between gap-3"><CardTitle>Your weeks</CardTitle><span className="text-sm tabular-nums text-muted">{n} of {total} done</span></div>
        <div className="mt-4"><Bar pct={(n / total) * 100} label="Program progress" /></div>
        <ol className="mt-5 grid grid-cols-6 gap-2">
          {Array.from({ length: p.weeks }, (_, i) => i + 1).map((w) => {
            const full = doneIn(w) === sessions.length, on = open === w;
            return (
              <li key={w}>
                <button type="button" aria-pressed={on} aria-label={`Week ${w}${locked(w) ? `, unlocks ${fmtDate(sessionDate(ago, w, 0, now), { day: "numeric", month: "long" })}` : `, ${doneIn(w)} of ${sessions.length} done`}`} disabled={locked(w)} onClick={() => setOpened({ at: q.toString(), w })} className={`relative grid aspect-square w-full place-items-center overflow-clip rounded-[3px] border-2 font-display font-extrabold transition-colors disabled:cursor-not-allowed ${on ? "border-accent" : locked(w) ? "border-dashed border-line-strong text-muted" : "border-line-strong hover:border-accent"} ${full ? "bg-accent text-white" : ""}`}>
                  {locked(w) ? <Lock width={15} height={15} /> : w}
                  {!full && !locked(w) && doneIn(w) > 0 && <i aria-hidden="true" className="absolute bottom-0 left-0 h-1 bg-accent" style={{ width: `${(doneIn(w) / sessions.length) * 100}%` }} />}
                </button>
              </li>
            );
          })}
        </ol>

        <h3 className="mt-6 font-display text-lg font-extrabold">Week {open}{open === cur && <span className="font-sans text-sm font-semibold text-accent-text"> (this week)</span>}</h3>
        <ul key={open} className="mt-2 divide-y divide-line border-t border-line">
          {sessions.map(({ s, d }, i) => {
            const on = sel.w === open && sel.d === d;
            const ok = demo.done.includes(doneKey(p.id, open, d));
            return (
              <li key={d} className="dash-in" style={order(i)}>
                <button type="button" onClick={() => go({ w: open, d })} aria-current={on ? "true" : undefined} className="group relative flex min-h-14 w-full items-center gap-3.5 py-2 text-left">
                  <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-[3px] border-2 ${ok ? "border-accent bg-accent text-white" : on ? "border-accent" : "border-line-strong"}`}>{ok ? <Check width={15} height={15} strokeWidth={3.5} className="dash-tick" /> : on && <Play width={12} height={12} className="text-accent" />}</span>
                  <span className={`min-w-0 flex-1 font-semibold transition-colors group-hover:text-accent-text ${on ? "text-accent-text" : ""}`}>{s}{ok && <span className="sr-only">, done</span>}</span>
                  <span className="text-sm text-muted">{DAY_NAMES[d]}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {nextLocked && <p className="mt-4 flex items-center gap-2 text-sm text-muted"><Lock width={15} height={15} className="shrink-0 text-accent" />Week {nextLocked} unlocks on {fmtDate(sessionDate(ago, nextLocked, 0, now), { weekday: "long", day: "numeric", month: "short" })}.</p>}
      </Card>
    </div>
  );
}
