"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Bar, Card, DashHeading, Skeleton } from "@/components/dashboard/ui";
import { DietMark } from "@/components/home/plans/DietMark";
import { ArrowRight, Check, Download } from "@/components/ui/Icons";
import { TabRow } from "@/components/ui/TabRow";
import { features } from "@/config/features";
import { grocery, owned } from "@/content/demo-client";
import { plans, type Plan } from "@/content/plans";
import { addDays, dayKey, fmtDate, mealKey, mondayOf, weekdayIndex } from "@/lib/demo";
import { toggleGrocery, toggleMeal, useDemo, useToday } from "@/lib/demo-store";
import { DAY_NAMES } from "@/lib/progress";

export function PlansList() {
  const now = useToday();
  if (!now) return <Skeleton />;
  return (
    <>
      <DashHeading title="My plans" sub="Read them here, or download the PDF." />
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {owned.plans.map((o) => {
          const p = plans.find((x) => x.id === o.id)!;
          const week = Math.min(p.weeks, Math.floor(o.startedDaysAgo / 7) + 1);
          return (
            <li key={p.id}>
              <Link href={`/dashboard/plans/${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition-shadow hover:shadow-[0_20px_40px_-22px_rgb(7_28_55/0.4)]">
                <div className="relative aspect-[16/9] bg-panel">
                  {p.photo && <Image src={p.photo} alt="" fill sizes="(min-width: 1280px) 28vw, 92vw" className="object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: p.photoPosition }} />}
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-4 flex items-center gap-2"><DietMark kind={o.diet} decorative /><span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white">Week {week} of {p.weeks}</span></span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-extrabold">{p.name}</h3>
                  <p className="mt-1 text-sm text-muted">{p.forWho}</p>
                  <div className="mt-4"><Bar pct={(week / p.weeks) * 100} label="Plan progress" /></div>
                  <span className="mt-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text">Open plan <ArrowRight width={14} height={14} className="transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <Card className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="font-display text-lg font-extrabold">Want another plan?</h2><p className="mt-1 text-sm text-muted">{features.dietPlans ? "Pair a diet plan with your program for the bundle price." : "Your coach writes each plan after a consultation. Book one to change direction or start a new goal."}</p></div>
        {features.dietPlans ? (
          <Link href="/diet-plans" className="btn-brick shrink-0">Browse diet plans <ArrowRight width={16} height={16} /></Link>
        ) : (
          <Link href="/book-consultation" className="btn-brick shrink-0">Book consultation <ArrowRight width={16} height={16} /></Link>
        )}
      </Card>
    </>
  );
}

type Tab = "meals" | "grocery" | "pdf";
const tabs = [{ id: "meals" as Tab, label: "Meals" }, { id: "grocery" as Tab, label: "Grocery list" }, { id: "pdf" as Tab, label: "PDF" }];

/** One plan: the day's meals with ticks, a grocery list, and the PDF download. */
export function PlanViewer({ plan }: { plan: Plan }) {
  const now = useToday();
  const demo = useDemo();
  const [tab, setTab] = useState<Tab>("meals");
  const [dayPick, setDayPick] = useState<number | null>(null);
  const [pdfMsg, setPdfMsg] = useState(false);
  if (!now) return <Skeleton />;

  const o = owned.plans.find((x) => x.id === plan.id);
  const day = dayPick ?? weekdayIndex(now);
  const date = dayKey(addDays(mondayOf(now), day));
  const eaten = plan.sampleDay.filter((m) => demo.meals.includes(mealKey(plan.id, date, m.time)));
  const kcal = eaten.reduce((s, m) => s + m.kcal, 0);
  const total = plan.sampleDay.reduce((s, m) => s + m.kcal, 0);

  return (
    <>
      <Link href="/dashboard/plans" className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted hover:text-foreground">← My plans</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{plan.name}</h1>
        {o && <span className="flex items-center gap-1.5 rounded-[3px] border border-line-strong px-2 py-1.5"><DietMark kind={o.diet} /></span>}
      </div>
      <p className="mt-1 text-sm text-muted">{plan.weeks} weeks · {plan.forWho}</p>

      <div className="mt-6"><TabRow tabs={tabs} value={tab} onChange={setTab} label="Plan sections" idPrefix="pv" panelId="pv-panel" /></div>

      <div id="pv-panel" role="tabpanel" aria-labelledby={`pv-tab-${tab}`} className="mt-6">
        {tab === "meals" && (
          <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div>
              <ol className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Days this week">
                {DAY_NAMES.map((d, i) => (
                  <li key={d}>
                    <button type="button" onClick={() => setDayPick(i)} aria-pressed={day === i} className={`w-full rounded-[3px] border py-2.5 text-center transition-colors ${day === i ? "border-accent bg-accent text-white" : "border-line-strong hover:border-accent"}`}>
                      <span className="block text-[0.625rem] font-extrabold uppercase tracking-wider">{d.slice(0, 3)}</span>
                      <span className="block font-display text-base font-extrabold">{addDays(mondayOf(now), i).getDate()}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <Card className="mt-4">
                <ul className="divide-y divide-line">
                  {plan.sampleDay.map((m) => {
                    const k = mealKey(plan.id, date, m.time); const on = demo.meals.includes(k);
                    return (
                      <li key={m.time}>
                        <button type="button" role="checkbox" aria-checked={on} onClick={() => toggleMeal(k)} className="flex min-h-16 w-full items-center gap-4 py-2 text-left">
                          <span className={`grid size-7 shrink-0 place-items-center rounded-[3px] border-2 transition-colors ${on ? "border-accent bg-accent text-white" : "border-line-strong"}`}>{on && <Check width={16} height={16} strokeWidth={3} />}</span>
                          <span className="w-16 shrink-0 text-sm font-bold text-muted">{m.time}</span>
                          <span className={`min-w-0 flex-1 text-[0.95rem] font-semibold ${on ? "text-muted line-through" : ""}`}>{m.meal}</span>
                          <span className="shrink-0 text-xs font-bold tabular-nums text-muted">{m.kcal} kcal</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
              <p className="mt-3 text-xs text-muted">Sample day shown for every day in this preview. Your real plan has different meals each day.</p>
            </div>
            <Card>
              <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{fmtDate(addDays(mondayOf(now), day), { weekday: "long", day: "numeric", month: "short" })}</p>
              <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">{kcal}<span className="text-lg font-semibold text-muted"> / {total} kcal</span></p>
              <div className="mt-3"><Bar pct={(kcal / total) * 100} label="Calories eaten" /></div>
              <p className="mt-2 text-xs text-muted">{eaten.length} of {plan.sampleDay.length} meals done</p>
            </Card>
          </div>
        )}

        {tab === "grocery" && (
          <div className="grid gap-5 md:grid-cols-2">
            {grocery.map((g) => (
              <Card key={g.group}>
                <h2 className="font-display text-base font-extrabold">{g.group}</h2>
                <ul className="mt-3 divide-y divide-line">
                  {g.items.map((it) => {
                    const k = `${plan.id}|${it}`; const on = demo.groceries.includes(k);
                    return (
                      <li key={it}>
                        <button type="button" role="checkbox" aria-checked={on} onClick={() => toggleGrocery(k)} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left text-sm">
                          <span className={`grid size-5 shrink-0 place-items-center rounded-[3px] border-2 ${on ? "border-accent bg-accent text-white" : "border-line-strong"}`}>{on && <Check width={12} height={12} strokeWidth={3} />}</span>
                          <span className={on ? "text-muted line-through" : "font-semibold"}>{it}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            ))}
          </div>
        )}

        {tab === "pdf" && (
          <Card className="max-w-xl">
            <span className="grid size-12 place-items-center rounded-[3px] bg-accent text-white"><Download width={22} height={22} /></span>
            <h2 className="mt-4 font-display text-xl font-extrabold">Download your plan as a PDF</h2>
            <p className="mt-1.5 text-sm text-muted">The full {plan.weeks}-week plan, meals, grocery lists and recipes, to read offline or print.</p>
            <button type="button" onClick={() => setPdfMsg(true)} className="btn-brick mt-5 !min-h-12">Download PDF <Download width={16} height={16} /></button>
            {pdfMsg && <p role="status" className="mt-4 rounded-[3px] bg-accent/10 p-3 text-sm">Preview only. PDFs are generated once your plans are in the database.</p>}
          </Card>
        )}
      </div>
    </>
  );
}
