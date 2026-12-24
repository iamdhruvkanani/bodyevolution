"use client";

import Image from "next/image";
import Link from "@/i18n/Link";
import { useState } from "react";
import { useMine } from "@/client/Mine";
import { firstName } from "@/client/types";
import { Bar, Card, CardTitle, DashHeading, Ring, Skeleton, TickBox, order } from "@/components/dashboard/ui";
import { DietMark } from "@/components/home/plans/DietMark";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight, Download } from "@/components/ui/Icons";
import { TabRow } from "@/components/ui/TabRow";
import { features } from "@/config/features";
import { grocery } from "@/content/demo-client";
import { useT } from "@/i18n/client";
import { plans, type Plan } from "@/content/plans";
import { addDays, dayKey, fmtDate, mealKey, mondayOf, weekdayIndex } from "@/lib/demo";
import { DAY_NAMES, daysSince } from "@/lib/progress";

/** What the coach wrote for this client */
export function WrittenPlan({ i = 1 }: { i?: number }) {
  const { written: w, coach } = useMine();
  const t = useT();
  if (!w) return null;
  const parts = ([["Food", w.food], ["Training", w.training]] as const).filter(([, x]) => x);
  return (
    <Card i={i}>
      <CardTitle>{t("Your plan from {coach}", { coach: t(firstName(coach)) })}</CardTitle>
      <p className="mt-1 text-sm text-muted">Updated {fmtDate(new Date(w.at))}</p>
      <div className={`mt-6 grid gap-8 ${parts.length > 1 ? "lg:grid-cols-2 lg:gap-12" : ""}`}>
        {parts.map(([k, x]) => <section key={k}><h3 className="border-b border-line pb-3 font-display text-lg font-extrabold">{k}</h3><p translate="no" className="mt-4 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{x}</p></section>)}
      </div>
    </Card>
  );
}

/** The client's plans. The one in use is shown large with today's meals counted. */
export function PlansList() {
  const { now, state: demo, plans: own, written, coach } = useMine();
  const t = useT();
  if (!now) return <Skeleton />;
  return (
    <>
      <DashHeading title={own.length > 1 ? "Your plans" : "Your plan"} />
      <div className="space-y-6">
      <WrittenPlan />
      {!written && own.length === 0 && (
        <section className="dash-in rounded-2xl bg-panel p-6 text-white md:p-10" style={order(1)}>
          <h2 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">No plan yet.</h2>
          <p className="mt-3 max-w-lg text-white/80 md:text-lg">{t("After your consultation, {coach} writes your plan here.", { coach: t(firstName(coach)) })}</p>
          <Link href="/book-consultation" className="btn-brick mt-7 !min-h-14 sm:!px-8">Book a consultation <ArrowRight width={16} height={16} /></Link>
        </section>
      )}
      <ul className="space-y-6">
        {own.map((o, i) => {
          const p = plans.find((x) => x.id === o.id);
          if (!p) return null;
          const week = Math.min(p.weeks, Math.floor(daysSince(o.started, now) / 7) + 1);
          const eaten = p.sampleDay.filter((m) => demo.meals.includes(mealKey(p.id, dayKey(now), m.time))).length;
          return (
            <li key={p.id} className="dash-in" style={order(i + 1)}>
              <Link href={`/dashboard/plans/${p.id}`} className="group relative grid overflow-clip rounded-2xl bg-[#071c37] text-white md:min-h-[26rem] md:grid-cols-2">
                <span className="relative block aspect-[16/10] overflow-clip md:order-2 md:aspect-auto">
                  {p.photo && <Image src={p.photo} alt="" fill preload sizes="(min-width: 768px) 40vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: p.photoPosition }} />}
                </span>
                <span className="flex flex-col items-start justify-center p-6 md:p-10">
                  <span className="flex items-center gap-2.5 font-semibold text-white/80">{o.diet && <DietMark kind={o.diet} />}Week {week} of {p.weeks}</span>
                  <span className="mt-2 block font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{p.name}</span>
                  <span className="mt-6 block w-full max-w-sm"><Bar pct={(week / p.weeks) * 100} label="Plan progress" onDark /></span>
                  <span className="mt-2.5 block text-sm text-white/80">{eaten} of {p.sampleDay.length} meals eaten today</span>
                  <span className="btn-brick mt-7 !min-h-14 md:!px-8">Open plan <ArrowRight width={16} height={16} /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      </div>
      {(written || own.length > 0) && <div className="mt-8 flex flex-col gap-4 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
        <div><CardTitle>New goal?</CardTitle><p className="mt-1.5 text-muted">{features.dietPlans ? "Pair a diet plan with your program for the bundle price." : `Talk to ${coach} and get a plan written for it.`}</p></div>
        <Link href={features.dietPlans ? "/diet-plans" : "/book-consultation"} className="btn-brick btn-brick--outline shrink-0 self-start sm:self-auto">{features.dietPlans ? "Browse diet plans" : "Book a consultation"} <ArrowRight width={16} height={16} /></Link>
      </div>}
    </>
  );
}

type Tab = "meals" | "grocery" | "pdf";
const tabs = [{ id: "meals" as Tab, label: "Meals" }, { id: "grocery" as Tab, label: "Grocery list" }, { id: "pdf" as Tab, label: "PDF" }];

/** One plan: the day's meals with ticks, a grocery list, and the PDF download. */
export function PlanViewer({ plan }: { plan: Plan }) {
  const { now, state: demo, plans: own, sample, toggle } = useMine();
  const [tab, setTab] = useState<Tab>("meals");
  const [dayPick, setDayPick] = useState<number | null>(null);
  const [pdfMsg, setPdfMsg] = useState(false);
  if (!now) return <Skeleton />;

  const o = own.find((x) => x.id === plan.id);
  if (!o) return (
    <>
      <DashHeading title={plan.name} sub="This plan is not in your account." />
      <Link href="/dashboard/plans" className="btn-brick !min-h-12">Your plan</Link>
    </>
  );
  const day = dayPick ?? weekdayIndex(now);
  const date = dayKey(addDays(mondayOf(now), day));
  const eaten = plan.sampleDay.filter((m) => demo.meals.includes(mealKey(plan.id, date, m.time)));
  const kcal = eaten.reduce((s, m) => s + m.kcal, 0);
  const total = plan.sampleDay.reduce((s, m) => s + m.kcal, 0);

  const left = total - kcal;

  return (
    <>
      <Link href="/dashboard/plans" className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-foreground"><ArrowRight width={15} height={15} className="rotate-180" />Your plan</Link>
      <h1 className="dash-rise mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl"><span><RiseText text={plan.name} /></span>{o.diet && <DietMark kind={o.diet} />}</h1>

      {sample && <div className="mt-7"><TabRow tabs={tabs} value={tab} onChange={setTab} label="Plan sections" idPrefix="pv" panelId="pv-panel" /></div>}

      <div id="pv-panel" key={tab} role={sample ? "tabpanel" : undefined} aria-labelledby={sample ? `pv-tab-${tab}` : undefined} className="mt-7">
        {tab === "meals" && (
          <div className="grid items-start gap-6 xl:grid-cols-[1.6fr_1fr]">
            <div className="min-w-0">
              <ol className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Days this week">
                {DAY_NAMES.map((d, i) => (
                  <li key={d}>
                    <button type="button" onClick={() => setDayPick(i)} aria-pressed={day === i} aria-label={fmtDate(addDays(mondayOf(now), i), { weekday: "long", day: "numeric", month: "long" })} className={`relative w-full rounded-[3px] border-2 py-2.5 text-center transition-colors ${day === i ? "border-accent bg-accent text-white" : "border-line-strong hover:border-accent"}`}>
                      <span className="block text-xs font-semibold">{d.slice(0, 3)}</span>
                      <span className="block font-display text-lg font-extrabold leading-tight">{addDays(mondayOf(now), i).getDate()}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <ul key={day} className="mt-5 divide-y divide-line border-y border-line">
                {plan.sampleDay.map((m, i) => {
                  const k = mealKey(plan.id, date, m.time); const on = demo.meals.includes(k);
                  return (
                    <li key={m.time} className="dash-in" style={order(i)}>
                      <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle("meals", k)} className="group flex min-h-[4.5rem] w-full items-center gap-4 py-3 text-left">
                        <TickBox on={on} />
                        <span className="min-w-0 flex-1"><span className={`block font-semibold leading-snug transition-colors md:text-lg ${on ? "text-muted line-through" : "group-hover:text-accent-text"}`}>{m.meal}</span><span className="mt-0.5 block text-sm text-muted">{m.time}</span></span>
                        <span className="shrink-0 text-sm tabular-nums text-muted">{m.kcal} kcal</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-sm text-muted">{sample ? "This preview repeats one sample day. A real plan has different meals each day." : "Want to swap a meal? Ask your coach in Messages."}</p>
            </div>

            <section aria-label="Calories" className="dash-in flex flex-row-reverse items-center justify-between gap-6 rounded-2xl bg-panel p-6 text-white sm:justify-end md:p-8 xl:flex-col xl:text-center" style={order(2)}>
              <div>
                <h2 className="font-display text-xl font-extrabold">{fmtDate(addDays(mondayOf(now), day), { weekday: "long", day: "numeric", month: "long" })}</h2>
                <p className="mt-1.5 text-white/80" aria-live="polite">{left > 0 ? `${left.toLocaleString("en-IN")} kcal left of ${total.toLocaleString("en-IN")}` : "Every meal eaten. Nice work."}</p>
              </div>
              <Ring pct={(kcal / total) * 100} label="Calories eaten" className="size-28 md:size-40 xl:order-first xl:size-52">
                <span className="block font-display text-2xl font-extrabold leading-none tabular-nums md:text-4xl xl:text-5xl">{kcal.toLocaleString("en-IN")}</span>
                <span className="mt-1 block text-sm text-white/75">kcal</span>
              </Ring>
            </section>
          </div>
        )}

        {tab === "grocery" && (
          <div className="grid gap-x-10 gap-y-9 md:grid-cols-2 xl:grid-cols-4">
            {grocery.map((g, gi) => (
              <section key={g.group} className="dash-in" style={order(gi)}>
                <h2 className="font-display text-lg font-extrabold">{g.group}</h2>
                <ul className="mt-3 divide-y divide-line border-t border-line">
                  {g.items.map((it) => {
                    const k = `${plan.id}|${it}`; const on = demo.groceries.includes(k);
                    return (
                      <li key={it}>
                        <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle("groceries", k)} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left">
                          <TickBox on={on} small />
                          <span className={on ? "text-muted line-through" : "font-semibold"}>{it}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}

        {tab === "pdf" && (
          <Card className="max-w-2xl">
            <CardTitle>Take it offline</CardTitle>
            <p className="mt-2 max-w-md text-muted">The full {plan.weeks} weeks with meals, grocery lists and recipes, to read or print.</p>
            <button type="button" onClick={() => setPdfMsg(true)} className="btn-brick mt-6 !min-h-12">Download PDF <Download width={16} height={16} /></button>
            {pdfMsg && <p role="status" className="mt-4 text-sm text-muted">Preview only. PDFs are made once plans are stored.</p>}
          </Card>
        )}
      </div>
    </>
  );
}
