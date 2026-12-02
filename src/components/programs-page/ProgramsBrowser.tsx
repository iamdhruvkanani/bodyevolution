"use client";

import Link from "next/link";
import { ProgramCard } from "@/components/home/programs/ProgramCard";
import { ProgramTable } from "@/components/programs-page/ProgramTable";
import { Dumbbell, House } from "@/components/ui/Icons";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { TabRow, type Tab } from "@/components/ui/TabRow";
import { levels, programs, type Program } from "@/content/programs";
import { useQueryFilters } from "@/lib/query-filters";

type Where = "any" | "home" | "gym";
type Sort = "popular" | "price-asc" | "price-desc" | "weeks-asc";
const DAYS = ["any", ...Array.from(new Set(programs.map((p) => String(p.daysPerWeek)))).sort()];
const LEVELS = ["all", ...levels.map((l) => l.id)];
const defaults = { level: "all", where: "any", days: "any", sort: "popular" } as { level: string; where: Where; days: string; sort: Sort };
const sorters: Record<Sort, (a: Program, b: Program) => number> = {
  popular: () => 0,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "weeks-asc": (a, b) => a.weeks - b.weeks,
};
const pill = "chip !min-h-10 !px-3.5 text-[0.8125rem] aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white";

/** Filters (level, where, days, sort) + the program cards + a comparison table. */
export function ProgramsBrowser() {
  const { state, update, reset } = useQueryFilters(defaults, { level: LEVELS, where: ["any", "home", "gym"], days: DAYS, sort: Object.keys(sorters) });

  const passes = (p: Program, skip?: "level") =>
    (skip === "level" || state.level === "all" || p.level === state.level) &&
    (state.where === "any" || p.where === state.where) &&
    (state.days === "any" || String(p.daysPerWeek) === state.days);

  const shown = programs.filter((p) => passes(p)).sort(sorters[state.sort]);
  const tabs: Tab<string>[] = [
    { id: "all", label: "All levels", count: programs.filter((p) => passes(p, "level")).length },
    ...levels.map((l) => ({ id: l.id as string, label: l.label, count: programs.filter((p) => passes(p, "level") && p.level === l.id).length })),
  ];
  const touched = state.level !== "all" || state.where !== "any" || state.days !== "any" || state.sort !== "popular";

  return (
    <div>
      <div className="border-b border-line bg-background/95 py-4 backdrop-blur lg:sticky lg:top-20 lg:z-30">
        <div className="container-page">
          <TabRow tabs={tabs} value={state.level} onChange={(l) => update({ level: l })} label="Filter programs by level" idPrefix="pgl" panelId="programs-results" />
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-3">
            <div role="radiogroup" aria-label="Where do you train?" className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Train at</span>
              {(["any", "home", "gym"] as Where[]).map((w) => (
                <button key={w} type="button" role="radio" aria-checked={state.where === w} onClick={() => update({ where: w })} className={pill}>
                  {w === "home" && <House width={15} height={15} />}
                  {w === "gym" && <Dumbbell width={15} height={15} />}
                  {w === "any" ? "Anywhere" : w === "home" ? "Home" : "Gym"}
                </button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Days per week" className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Days a week</span>
              {DAYS.map((d) => (
                <button key={d} type="button" role="radio" aria-checked={state.days === d} onClick={() => update({ days: d })} className={pill}>
                  {d === "any" ? "Any" : d}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 md:ml-auto">
              <span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Sort</span>
              <select value={state.sort} onChange={(e) => update({ sort: e.target.value as Sort })} className="min-h-10 rounded-[3px] border border-line-strong bg-background px-3 text-sm font-semibold outline-none focus:border-accent">
                <option value="popular">Popular</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="weeks-asc">Shortest first</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold" aria-live="polite">Showing {shown.length} of {programs.length} programs</p>
          {touched && <button type="button" onClick={reset} className="text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text hover:underline">Clear filters</button>}
        </div>

        <div id="programs-results" role="tabpanel" aria-labelledby={`pgl-tab-${state.level}`}>
          {shown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
              <p className="font-display text-xl font-bold">No program matches all of that yet.</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">Try another level or place, or tell us what you need and we will build it with you.</p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button type="button" onClick={reset} className="btn-brick">Clear filters</button>
                <Link href="/book-consultation" className="text-link">Book a consultation</Link>
              </div>
            </div>
          ) : (
            <SwipeRow key={`${state.level}-${state.where}-${state.days}-${state.sort}`} label="Workout programs" itemLabel="program">
              {shown.map((p, i) => <ProgramCard key={p.id} program={p} index={i} />)}
            </SwipeRow>
          )}
        </div>

        {shown.length > 1 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Compare side by side</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">Price per week shows what each program really costs, whatever its length.</p>
            <div className="mt-6"><ProgramTable list={shown} /></div>
          </div>
        )}
      </div>
    </div>
  );
}
