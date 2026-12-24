"use client";

import Image from "next/image";
import Link from "@/i18n/Link";
import { useEffect, useState } from "react";
import { useMine, type Me } from "@/client/Mine";
import { firstName } from "@/client/types";
import { WrittenPlan } from "@/components/dashboard/PlansViews";
import { useLang, useT } from "@/i18n/client";
import { clock, longDay } from "@/i18n/dates";
import { Card, CardTitle, DashHeading, Ring, Skeleton, TickBox, order } from "@/components/dashboard/ui";
import { Spark } from "@/components/dashboard/WeightChart";
import { ArrowRight, Check, Play } from "@/components/ui/Icons";
import { plans } from "@/content/plans";
import type { Program } from "@/content/programs";
import { addDays, currentWeek, dayKey, doneKey, fmtDate, mealKey, mondayOf, weekdayIndex } from "@/lib/demo";
import { DAY_NAMES, doneCount, greeting, leadFirst, programById, startedAgo, totalSessions, weekKey } from "@/lib/progress";

const navy = "dash-in relative overflow-clip rounded-2xl bg-[#071c37] text-white";

/** Today's workout, with the week along the bottom */
function Workout({ lead, me, now }: { lead: Program; me: Me; now: Date }) {
  const t = useT();
  const demo = me.state;
  const week = currentWeek(startedAgo(me.programs, lead.id, now), lead.weeks, now);
  const today = weekdayIndex(now);
  const todaySession = lead.week[today];
  const todayDone = demo.done.includes(doneKey(lead.id, week, today));
  const done = doneCount(lead, demo.done);
  const total = totalSessions(lead);
  // The next session, when today is a rest day or already done
  let next: { w: number; d: number; name: string } | null = null;
  for (let i = 1; i < 14 && !next; i++) {
    const dt = addDays(now, i);
    // Week of a later date = this week + the Mondays between (the start date stays fixed).
    const w = Math.min(lead.weeks, week + Math.round((mondayOf(dt).getTime() - mondayOf(now).getTime()) / (7 * 86400000)));
    const d = weekdayIndex(dt);
    const s = lead.week[d];
    if (s && !demo.done.includes(doneKey(lead.id, w, d))) next = { w, d, name: s };
  }
  const open = todaySession && !todayDone;
  return (
      <section aria-label="Today's workout" className="dash-in relative overflow-clip rounded-2xl bg-[#071c37] text-white" style={order(1)}>
        <div className="absolute inset-y-0 right-0 w-full overflow-clip lg:w-[62%]">
          {lead.photo && <Image src={lead.photo} alt="" fill preload sizes="(min-width: 1024px) 50vw, 100vw" className="dash-photo object-cover" style={{ objectPosition: lead.heroPosition ?? lead.photoPosition }} />}
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,#071c37_18%,rgb(7_28_55/0.78)_55%,rgb(7_28_55/0.45))] lg:bg-[linear-gradient(90deg,#071c37_1%,rgb(7_28_55/0.45)_35%,rgb(7_28_55/0.35)_65%,rgb(7_28_55/0.8))]" />
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#071c37] to-transparent" />

        <div className="relative flex items-center justify-between gap-6 p-6 pb-8 md:p-10">
          <div className="min-w-0">
            <p className="font-semibold text-white/80">{lead.name}, week {week}</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{todaySession ?? "Rest day"}</h2>
            <p className="mt-3 max-w-md text-white/80 md:text-lg">
              {todayDone ? "Done for today. Well played." : todaySession ? `${lead.minutes} minutes ${lead.where === "gym" ? "at the gym" : "at home"}.` : "A walk and a good night's sleep are the work today."}
            </p>
            {open ? (
              <Link href={`/dashboard/programs/${lead.id}?w=${week}&d=${today}`} className="btn-brick mt-7 !min-h-14 sm:!px-8"><Play width={16} height={16} />Start workout</Link>
            ) : (
              next && (
                <Link href={`/dashboard/programs/${lead.id}?w=${next.w}&d=${next.d}`} className="btn-brick btn-brick--light mt-7 !min-h-14 !whitespace-normal text-left sm:!px-8">{t("Next: {name}, {day}", { name: t(next.name), day: t(DAY_NAMES[next.d]) })} <ArrowRight width={16} height={16} className="shrink-0" /></Link>
              )
            )}
          </div>
          <Ring pct={(done / total) * 100} label="Workouts done in this program" className="hidden size-40 md:grid lg:size-44">
            <span className="block font-display text-4xl font-extrabold leading-none tabular-nums">{done}</span>
            <span className="mt-1 block text-sm text-white/75">of {total} done</span>
          </Ring>
        </div>

        <ol aria-label="This week" className="relative grid grid-cols-7 border-t border-white/15 bg-[#071c37]/55">
          {lead.week.map((session, i) => {
            const d = demo.done.includes(doneKey(lead.id, week, i));
            const isToday = i === today;
            const inner = (
              <>
                {isToday && <i aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-accent" />}
                <span className={`block text-xs font-semibold sm:text-sm ${isToday ? "text-white" : "text-white/70"}`}>{DAY_NAMES[i].slice(0, 3)}</span>
                <span className="mt-2 grid h-7 place-items-center">
                  {d ? <span className="grid size-7 place-items-center rounded-[3px] bg-accent"><Check width={16} height={16} strokeWidth={3} className="dash-tick" /></span> : session ? <span className={`size-7 rounded-[3px] border-2 ${isToday ? "border-[#ef7873]" : "border-white/40"}`} /> : <span className="h-0.5 w-3 rounded bg-white/35" />}
                </span>
                <span className="mt-2 hidden text-sm font-bold leading-tight md:block">{session ?? <span className="font-medium text-white/60">Rest</span>}</span>
              </>
            );
            const cls = `relative block h-full px-1 py-4 text-center ${isToday ? "bg-white/10" : ""}`;
            return (
              <li key={i}>
                {session ? (
                  <Link href={`/dashboard/programs/${lead.id}?w=${week}&d=${i}`} aria-label={`${DAY_NAMES[i]}, ${session}${d ? ", done" : ""}`} aria-current={isToday ? "date" : undefined} className={`${cls} transition-colors hover:bg-white/15`}>{inner}</Link>
                ) : (
                  <span className={cls}><span className="sr-only">{DAY_NAMES[i]}, rest day</span><span aria-hidden="true">{inner}</span></span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
  );
}

/** The next video call */
function Call({ call, coach, i }: { call: NonNullable<Me["call"]>; coach: string; i: number }) {
  const t = useT(), lang = useLang();
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return (
    <section aria-label="Your next call" className={`${navy} flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-9`} style={order(i)}>
      <div>
        <p className="font-semibold text-white/80">{t("Your call with {coach}", { coach: t(coach) })}</p>
        <h2 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{longDay(call.at, lang, zone)}, {clock(call.at, lang, zone)}</h2>
        <p className="mt-3 text-white/80">{call.state === "waiting" ? "We hold this time for you. It is confirmed once your deposit is paid." : call.meet ? "The call opens in Google Meet." : "Your Google Meet link will appear here."}</p>
      </div>
      {call.meet && <a href={call.meet} target="_blank" rel="noreferrer" className="btn-brick !min-h-14 shrink-0 self-start md:self-auto md:!px-8"><Play width={16} height={16} />Join the call</a>}
    </section>
  );
}

/** For someone new: what to do first */
function FirstSteps({ me }: { me: Me }) {
  const t = useT();
  const steps = [
    { done: !!me.call || !!me.written, href: "/book-consultation", text: "Book your consultation", sub: t("A video call with {coach} about your goal", { coach: t(firstName(me.coach)) }) },
    { done: me.state.weights.length > 0, href: "/dashboard/progress", text: "Log your weight", sub: "One number, so you can see it change" },
    { done: me.thread.some((m) => m.from === "me"), href: "/dashboard/messages", text: "Say hello", sub: t("Ask {coach} anything", { coach: t(firstName(me.coach)) }) },
  ];
  return (
    <Card i={2}>
      <CardTitle>First steps</CardTitle>
      <ul className="mt-4 divide-y divide-line border-t border-line">
        {steps.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="group flex min-h-18 items-center gap-4 py-3">
              <TickBox on={s.done} />
              <span className="min-w-0 flex-1"><span className={`block font-semibold leading-snug transition-colors md:text-lg ${s.done ? "text-muted line-through" : "group-hover:text-accent-text"}`}>{s.text}{s.done && <span className="sr-only">, done</span>}</span><span className="mt-0.5 block text-sm text-muted">{s.sub}</span></span>
              <ArrowRight width={18} height={18} className="shrink-0 text-accent transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Start({ me }: { me: Me }) {
  const t = useT();
  return (
    <section className={`${navy} p-6 md:p-10`} style={order(1)}>
      <h2 className="max-w-2xl text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{me.library ? "Pick your first program." : "It starts with a talk."}</h2>
      <p className="mt-3 max-w-lg text-white/80 md:text-lg">{me.library ? "Every program is open to you." : t("Tell {coach} about your goal, health and routine. Your plan comes after that.", { coach: t(firstName(me.coach)) })}</p>
      <Link href={me.library ? "/dashboard/programs" : "/book-consultation"} className="btn-brick mt-7 !min-h-14 sm:!px-8">{me.library ? "See the programs" : "Book a consultation"} <ArrowRight width={16} height={16} /></Link>
    </section>
  );
}

/** The dashboard home, today first: the call or workout, meals or the written plan, weight, and the weekly check-in. */
export function DashHome() {
  const me = useMine();
  const { now, state: demo, coach, toggle } = me;
  const t = useT();
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("new")) return;
    window.history.replaceState(null, "", window.location.pathname);
    const timer = setTimeout(() => setFresh(true), 0);
    return () => clearTimeout(timer);
  }, []);
  if (!now) return <Skeleton />;

  const lead = leadFirst(me.programs).map((o) => programById(o.id)).find((p) => !!p);
  const plan = plans.find((p) => p.id === me.plans[0]?.id);
  const date = dayKey(now);
  const weights = demo.weights;
  const change = weights.length > 1 ? weights[weights.length - 1].kg - weights[0].kg : 0;
  const checkedIn = demo.checkins.some((c) => c.week === weekKey(now));
  const mealsDone = plan ? plan.sampleDay.filter((m) => demo.meals.includes(mealKey(plan.id, date, m.time))).length : 0;
  const toReview = me.reviews.things.length > 0 && me.reviews.things.every((x) => !x.mine);
  const coached = me.active || !!lead || !!me.written || !!plan;

  return (
    <>
      <DashHeading title={t(`${greeting(new Date().getHours())}, {name}.`, { name: firstName(me.name) })} sub={fresh ? "Your account is ready." : fmtDate(now, { weekday: "long", day: "numeric", month: "long" })} />

      <div className="grid gap-5 md:gap-6">
        {me.call && <Call call={me.call} coach={coach} i={1} />}
        {lead ? <Workout lead={lead} me={me} now={now} /> : !me.call && !me.written && <Start me={me} />}
      </div>

      <div className="mt-5 grid items-start gap-5 md:mt-6 md:gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="grid min-w-0 gap-5 md:gap-6">
        {me.written && <WrittenPlan i={2} />}
        {plan && (
        <Card i={2}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle>Today&apos;s meals</CardTitle>
              <p className="mt-1 text-sm text-muted" aria-live="polite">{mealsDone === plan.sampleDay.length ? "All eaten. Nice work." : `${mealsDone} of ${plan.sampleDay.length} eaten`}</p>
            </div>
            <Link href={`/dashboard/plans/${plan.id}`} className="text-link shrink-0">Open plan</Link>
          </div>
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {plan.sampleDay.map((m) => {
              const k = mealKey(plan.id, date, m.time);
              const on = demo.meals.includes(k);
              return (
                <li key={m.time}>
                  <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle("meals", k)} className="group flex min-h-16 w-full items-center gap-4 py-2.5 text-left">
                    <TickBox on={on} />
                    <span className="min-w-0 flex-1"><span className={`block font-semibold leading-snug transition-colors ${on ? "text-muted line-through" : "group-hover:text-accent-text"}`}>{m.meal}</span><span className="mt-0.5 block text-sm text-muted">{m.time}</span></span>
                    <span className="shrink-0 text-sm tabular-nums text-muted">{m.kcal} kcal</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
        )}
        {!me.sample && !me.written && !plan && <FirstSteps me={me} />}
        </div>

        <div className="grid gap-5 md:grid-cols-2 md:gap-6 xl:grid-cols-1">
          <Card i={3} className="relative overflow-clip">
            <CardTitle>Your weight</CardTitle>
            {weights.length > 0 ? (
              <>
                <p className="mt-3 flex items-baseline gap-1.5"><span className="font-display text-5xl font-extrabold leading-none tabular-nums">{weights[weights.length - 1].kg.toFixed(1)}</span><span className="font-semibold text-muted">kg</span></p>
                {weights.length > 1 && <p className="mt-2 text-sm text-muted">{Math.abs(change).toFixed(1)} kg {change <= 0 ? "down" : "up"} since you started</p>}
                <Spark points={weights} />
              </>
            ) : (
              <p className="mt-2 text-muted">Log your first weight to start the line.</p>
            )}
            <Link href="/dashboard/progress" className="text-link mt-2">Log today&apos;s weight <ArrowRight width={16} height={16} /></Link>
          </Card>

          {coached && (
          <section className="dash-in flex flex-col rounded-2xl bg-[#c53a37] p-6 text-white md:p-7" style={order(4)}>
            <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight">{checkedIn ? "Check-in sent." : "How did this week go?"}</h2>
            <p className="mt-2">{checkedIn ? t("{coach} will reply here.", { coach: t(firstName(coach)) }) : "Two minutes. Tell your coach how you felt."}</p>
            <span className="mt-auto pt-6"><Link href="/dashboard/progress#checkin" className="btn-brick btn-brick--light !min-h-12">{checkedIn ? "See your check-in" : "Do your check-in"} <ArrowRight width={16} height={16} /></Link></span>
          </section>
          )}
          {toReview && (
          <Card i={5}>
            <CardTitle>How was it?</CardTitle>
            <p className="mt-2 text-muted">Your honest words help people who are still deciding.</p>
            <Link href="/dashboard/review" className="text-link mt-4">Write a review <ArrowRight width={16} height={16} /></Link>
          </Card>
          )}
        </div>
      </div>
    </>
  );
}
