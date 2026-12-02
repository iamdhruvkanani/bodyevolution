"use client";

import Link from "next/link";
import { Bar, Card, DashHeading, Skeleton, Stat } from "@/components/dashboard/ui";
import { ArrowRight, Check, Play } from "@/components/ui/Icons";
import { demoClient, owned } from "@/content/demo-client";
import { plans } from "@/content/plans";
import { addDays, currentWeek, dayKey, doneKey, fmtDate, mealKey, mondayOf, weekdayIndex } from "@/lib/demo";
import { toggleMeal, useDemo, useToday } from "@/lib/demo-store";
import { DAY_NAMES, doneCount, greeting, programById, startedAgo, totalSessions, weekKey } from "@/lib/progress";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

/** The dashboard home: today's workout and meals, the week at a glance, progress, and a check-in nudge. */
export function DashHome() {
  const now = useToday();
  const demo = useDemo();
  if (!now) return <Skeleton />;

  const lead = programById(owned.programs[0].id)!;
  const ago = startedAgo(lead.id);
  const week = currentWeek(ago, lead.weeks, now);
  const today = weekdayIndex(now);
  const todaySession = lead.week[today];
  const todayDone = demo.done.includes(doneKey(lead.id, week, today));
  const plan = plans.find((p) => p.id === owned.plans[0].id)!;
  const date = dayKey(now);
  const mealsDone = plan.sampleDay.filter((m) => demo.meals.includes(mealKey(plan.id, date, m.time))).length;

  const done = doneCount(lead, demo.done);
  const total = totalSessions(lead);
  const weights = demo.weights;
  const change = weights.length > 1 ? weights[weights.length - 1].kg - weights[0].kg : 0;
  const checkedIn = demo.checkins.some((c) => c.week === weekKey(now));

  // next session if today is a rest day or already done
  let next: { w: number; d: number; name: string } | null = null;
  for (let i = todayDone || !todaySession ? 1 : 0; i < 14 && !next; i++) {
    const dt = addDays(now, i);
    // Week of a later date = this week + the Mondays between (the start date stays fixed).
    const wk = Math.min(lead.weeks, week + Math.round((mondayOf(dt).getTime() - mondayOf(now).getTime()) / (7 * 86400000)));
    const s = lead.week[weekdayIndex(dt)];
    if (s && !demo.done.includes(doneKey(lead.id, wk, weekdayIndex(dt)))) next = { w: wk, d: weekdayIndex(dt), name: s };
    if (!todayDone && todaySession && i === 0) next = { w: week, d: today, name: todaySession };
  }

  return (
    <>
      <DashHeading title={`${greeting(new Date().getHours())}, ${demoClient.first}.`} sub={fmtDate(now, { weekday: "long", day: "numeric", month: "long" })} />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        {/* Today's workout */}
        <div className="flex flex-col overflow-hidden rounded-2xl bg-panel text-white shadow-card">
          <div className="p-6 md:p-8">
            <p className="eyebrow !text-[#ef7873]">Today · {lead.name} · Week {week}</p>
            {todaySession ? (
              <>
                <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight md:text-4xl">{todaySession}</h2>
                <p className="mt-2 text-sm text-white/70">{lead.minutes} minutes · {lead.where === "gym" ? "Gym" : "Home"}</p>
                {todayDone ? (
                  <p className="mt-6 flex items-center gap-2 font-display text-lg font-extrabold text-[#6fd99b]"><Check width={22} height={22} strokeWidth={3} />Done. Well played.</p>
                ) : (
                  <Link href={`/dashboard/programs/${lead.id}?w=${week}&d=${today}`} className="btn-brick btn-brick--light mt-6 !min-h-14 sm:!px-8"><Play width={16} height={16} />Start workout</Link>
                )}
              </>
            ) : (
              <>
                <h2 className="mt-3 font-display text-3xl font-extrabold md:text-4xl">Rest day.</h2>
                <p className="mt-2 max-w-sm text-sm text-white/70">Recovery is part of the plan. A walk and a good night&apos;s sleep are the work today.</p>
              </>
            )}
          </div>
          {next && (!todaySession || todayDone) && (
            <Link href={`/dashboard/programs/${lead.id}?w=${next.w}&d=${next.d}`} className="group mt-auto flex items-center justify-between gap-4 border-t border-white/12 bg-white/[0.05] px-6 py-5 transition-colors hover:bg-white/10 md:px-8 md:py-6">
              <span>
                <span className="block text-[0.6875rem] font-extrabold uppercase tracking-[0.18em] text-[#ef7873]">Up next</span>
                <span className="mt-1 block font-display text-xl font-extrabold md:text-2xl">{DAY_NAMES[next.d]} · {next.name}</span>
                <span className="mt-0.5 block text-sm text-white/60">{lead.minutes} minutes · Week {next.w}</span>
              </span>
              <ArrowRight width={20} height={20} className="shrink-0 text-[#ef7873] transition-transform group-hover:translate-x-1" />
            </Link>
          )}
        </div>

        {/* Today's meals */}
        <Card>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-extrabold">Today&apos;s meals</h2>
            <Link href={`/dashboard/plans/${plan.id}`} className="text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text hover:underline">Open plan</Link>
          </div>
          <p className="mt-0.5 text-xs text-muted">{plan.name} · {mealsDone} of {plan.sampleDay.length} done</p>
          <div className="mt-3"><Bar pct={(mealsDone / plan.sampleDay.length) * 100} label="Meals done today" /></div>
          <ul className="mt-4 divide-y divide-line">
            {plan.sampleDay.map((m) => {
              const k = mealKey(plan.id, date, m.time);
              const on = demo.meals.includes(k);
              return (
                <li key={m.time}>
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => toggleMeal(k)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                    <span className={`grid size-6 shrink-0 place-items-center rounded-[3px] border-2 transition-colors ${on ? "border-accent bg-accent text-white" : "border-line-strong"}`}>{on && <Check width={14} height={14} strokeWidth={3} />}</span>
                    <span className="min-w-0 flex-1"><span className={`block text-sm font-semibold ${on ? "text-muted line-through" : ""}`}>{m.meal}</span><span className="block text-xs text-muted">{m.time} · {m.kcal} kcal</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* This week */}
      <Card className="mt-6">
        <h2 className="font-display text-lg font-extrabold">This week</h2>
        <ol className="mt-4 grid grid-cols-7 gap-2 sm:gap-4">
          {lead.week.map((session, i) => {
            const d = demo.done.includes(doneKey(lead.id, week, i));
            const isToday = i === today;
            const past = i < today;
            return (
              <li key={i} className="text-center">
                <span className={`mx-auto grid size-10 place-items-center rounded-[3px] text-xs font-extrabold sm:size-12 ${d ? "bg-accent text-white" : !session ? "border border-dashed border-line-strong text-muted" : isToday ? "border-2 border-accent text-accent-text" : past ? "border border-line-strong text-muted" : "border border-line text-foreground/70"}`}>
                  {d ? <Check width={18} height={18} strokeWidth={3} /> : session ? session.slice(0, 3).toUpperCase() : "·"}
                </span>
                <span className={`mt-1.5 block text-[0.625rem] font-bold uppercase tracking-wider ${isToday ? "text-accent-text" : "text-muted"}`}>{LETTERS[i]}</span>
              </li>
            );
          })}
        </ol>
      </Card>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Program week" value={`${week}`} note={`of ${lead.weeks} · ${lead.name}`} />
        <Stat label="Workouts done" value={`${done}`} note={`of ${total}`} />
        <Stat label="Weight" value={`${weights.length ? weights[weights.length - 1].kg.toFixed(1) : "–"}`} note={`${change <= 0 ? "−" : "+"}${Math.abs(change).toFixed(1)} kg since you started`} />
        <Stat label="Membership" value={owned.membership.status} note={`Renews ${fmtDate(addDays(now, owned.membership.renewsInDays), { day: "numeric", month: "short" })}`} />
      </div>

      {/* Check-in and other programs */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className={checkedIn ? "" : "border-accent"}>
          <p className="eyebrow">Weekly check-in</p>
          <h2 className="mt-2 font-display text-xl font-extrabold">{checkedIn ? "Sent. Thank you." : "How did this week go?"}</h2>
          <p className="mt-1.5 text-sm text-muted">{checkedIn ? "Your coach will reply here." : "Two minutes: your weight, how you felt and anything you want to ask."}</p>
          <Link href="/dashboard/progress#checkin" className="btn-brick mt-5 !min-h-12">{checkedIn ? "See your check-in" : "Do your check-in"} <ArrowRight width={16} height={16} /></Link>
        </Card>
        <Card>
          <p className="eyebrow">Your library</p>
          <h2 className="mt-2 font-display text-xl font-extrabold">Included with your membership</h2>
          <p className="mt-1.5 text-sm text-muted">Every program is yours to watch, and new ones are added as we make them.</p>
          <Link href="/dashboard/programs" className="btn-brick btn-brick--outline mt-5 !min-h-12">Browse programs <ArrowRight width={16} height={16} /></Link>
        </Card>
      </div>
    </>
  );
}
