"use client";

import Link from "@/i18n/Link";
import { ProgramTable } from "@/components/programs-page/ProgramTable";
import { ProgramTile } from "@/components/programs-page/ProgramTile";
import { ChevronDown } from "@/components/ui/Icons";
import { TabRow, type Tab } from "@/components/ui/TabRow";
import { levels, programs, type Program } from "@/content/programs";
import { derive } from "@/lib/live";
import { useQueryFilters } from "@/lib/query-filters";

type Where = "any" | "home" | "gym";
type Sort = "popular" | "price-asc" | "price-desc" | "weeks-asc";
const DAYS = derive(() => ["any", ...Array.from(new Set(programs.map((p) => String(p.daysPerWeek)))).sort()]);
const LEVELS = ["all", ...levels.map((l) => l.id)];
const defaults = { level: "all", where: "any", days: "any", sort: "popular" } as { level: string; where: Where; days: string; sort: Sort };
const sorters: Record<Sort, (a: Program, b: Program) => number> = {
  popular: () => 0,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "weeks-asc": (a, b) => a.weeks - b.weeks,
};
const select = "min-h-11 rounded-[3px] border border-line-strong bg-background px-3 text-sm font-semibold outline-none focus:border-accent";

/** Filters in one bar (level, where, days, sort), the program cards, and a comparison table that stays folded until asked for. */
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
      <div className="border-b border-line bg-background/95 backdrop-blur lg:sticky lg:top-20 lg:z-30">
        <div className="container-page flex flex-col gap-x-10 gap-y-4 pb-4 pt-3 lg:flex-row lg:items-center lg:justify-between lg:py-3">
          <TabRow tabs={tabs} value={state.level} onChange={(l) => update({ level: l })} label="Filter programs by level" idPrefix="pgl" panelId="programs-results" />
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <select aria-label="Where do you train?" value={state.where} onChange={(e) => update({ where: e.target.value as Where })} className={select}>
              <option value="any">Home or gym</option>
              <option value="home">At home</option>
              <option value="gym">In the gym</option>
            </select>
            <select aria-label="Days per week" value={state.days} onChange={(e) => update({ days: e.target.value })} className={select}>
              {DAYS.map((d) => <option key={d} value={d}>{d === "any" ? "Any days" : `${d} days a week`}</option>)}
            </select>
            <select aria-label="Sort programs" value={state.sort} onChange={(e) => update({ sort: e.target.value as Sort })} className={`${select} col-span-2`}>
              <option value="popular">Popular first</option>
              <option value="price-asc">Lowest price first</option>
              <option value="price-desc">Highest price first</option>
              <option value="weeks-asc">Shortest first</option>
            </select>
          </div>
        </div>
      </div>

      <div className="container-page py-8 md:py-12">
        <div className={`mb-5 flex min-h-9 items-center justify-between gap-4 ${touched ? "" : "sr-only"}`}>
          <p className="text-sm font-semibold" aria-live="polite">{shown.length} of {programs.length} programs</p>
          {touched && <button type="button" onClick={reset} className="min-h-9 text-sm font-bold text-accent-text underline-offset-4 hover:underline">Clear filters</button>}
        </div>

        <div id="programs-results" role="tabpanel" aria-labelledby={`pgl-tab-${state.level}`}>
          {shown.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-2xl font-extrabold">Nothing matches all of that yet.</p>
              <p className="mx-auto mt-2 max-w-md text-muted">Try another level or place, or ask your coach to build it with you.</p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button type="button" onClick={reset} className="btn-brick !min-h-12">Clear filters</button>
                <Link href="/book-consultation" className="text-link">Book a consultation</Link>
              </div>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
              {shown.map((p, i) => <ProgramTile key={p.id} program={p} i={i} />)}
            </ul>
          )}
        </div>

        {shown.length > 1 && (
          <details className="group mt-8 border-y border-line md:mt-12">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-extrabold transition-colors hover:text-accent-text">
              Compare them side by side <ChevronDown className="shrink-0 text-accent transition-transform group-open:rotate-180" />
            </summary>
            <div className="pb-8"><ProgramTable list={shown} /></div>
          </details>
        )}
      </div>
    </div>
  );
}
