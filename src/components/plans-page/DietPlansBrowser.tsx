"use client";

import Link from "@/i18n/Link";
import { DietMark } from "@/components/home/plans/DietMark";
import { PlanCard } from "@/components/home/plans/PlanCard";
import { PlanTable } from "@/components/plans-page/PlanTable";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { TabRow, type Tab } from "@/components/ui/TabRow";
import { goals, plans, type Plan } from "@/content/plans";
import { derive } from "@/lib/live";
import { useQueryFilters } from "@/lib/query-filters";

type Diet = "any" | "veg" | "non-veg";
type Sort = "popular" | "price-asc" | "price-desc" | "weeks-asc";
const WEEKS = derive(() => ["any", ...Array.from(new Set(plans.map((p) => String(p.weeks)))).sort((a, b) => Number(a) - Number(b))]);
const GOALS = ["all", ...goals.map((g) => g.id)];
const defaults = { goal: "all", diet: "any", weeks: "any", sort: "popular" } as { goal: string; diet: Diet; weeks: string; sort: Sort };

const sorters: Record<Sort, (a: Plan, b: Plan) => number> = {
  popular: () => 0,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "weeks-asc": (a, b) => a.weeks - b.weeks,
};

const pill =
  "chip !min-h-10 !px-3.5 text-[0.8125rem] aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white";

/** Filters (goal, food, length, sort) + the plan cards + a comparison table. */
export function DietPlansBrowser() {
  const { state, update, reset } = useQueryFilters(defaults, { goal: GOALS, diet: ["any", "veg", "non-veg"], weeks: WEEKS, sort: Object.keys(sorters) });

  const passes = (p: Plan, skip?: "goal") =>
    (skip === "goal" || state.goal === "all" || p.goal === state.goal) &&
    (state.diet === "any" || p.diet.includes(state.diet)) &&
    (state.weeks === "any" || String(p.weeks) === state.weeks);

  const shown = plans.filter((p) => passes(p)).sort(sorters[state.sort]);
  const tabs: Tab<string>[] = [
    { id: "all", label: "All goals", count: plans.filter((p) => passes(p, "goal")).length },
    ...goals.map((g) => ({ id: g.id as string, label: g.label, count: plans.filter((p) => passes(p, "goal") && p.goal === g.id).length })),
  ];
  const touched = state.goal !== "all" || state.diet !== "any" || state.weeks !== "any" || state.sort !== "popular";

  return (
    <div>
      {/* Filters */}
      <div className="border-b border-line bg-background/95 py-4 backdrop-blur lg:sticky lg:top-20 lg:z-30">
        <div className="container-page">
          <TabRow tabs={tabs} value={state.goal} onChange={(g) => update({ goal: g })} label="Filter plans by goal" idPrefix="pg" panelId="plans-results" />
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:gap-x-8 md:gap-y-3">
            <div role="radiogroup" aria-label="Food style" className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Food</span>
              {(["any", "veg", "non-veg"] as Diet[]).map((d) => (
                <button key={d} type="button" role="radio" aria-checked={state.diet === d} onClick={() => update({ diet: d })} className={pill}>
                  {d !== "any" && <DietMark kind={d} decorative />}
                  {d === "any" ? "Any" : d === "veg" ? "Veg" : "Non-veg"}
                </button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Plan length" className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Length</span>
              {WEEKS.map((w) => (
                <button key={w} type="button" role="radio" aria-checked={state.weeks === w} onClick={() => update({ weeks: w })} className={pill}>
                  {w === "any" ? "Any" : `${w} wk`}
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

      {/* Results */}
      <div className="container-page py-10 md:py-14">
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold" aria-live="polite">
            Showing {shown.length} of {plans.length} {plans.length === 1 ? "plan" : "plans"}
          </p>
          {touched && (
            <button type="button" onClick={reset} className="text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text hover:underline">
              Clear filters
            </button>
          )}
        </div>

        <div id="plans-results" role="tabpanel" aria-labelledby={`pg-tab-${state.goal}`}>
          {shown.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
              <p className="font-display text-xl font-bold">No plan matches all of that yet.</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted">Try another length or food style, or tell us what you need and we will build it with you.</p>
              <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button type="button" onClick={reset} className="btn-brick">Clear filters</button>
                <Link href="/book-consultation" className="text-link">Book a consultation</Link>
              </div>
            </div>
          ) : (
            <SwipeRow key={`${state.goal}-${state.diet}-${state.weeks}-${state.sort}`} label="Diet plans" itemLabel="plan">
              {shown.map((p, i) => (
                <PlanCard key={p.id} plan={p} index={i} />
              ))}
            </SwipeRow>
          )}
        </div>

        {shown.length > 1 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Compare side by side</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">Price per week shows what each plan really costs, whatever its length.</p>
            <div className="mt-6">
              <PlanTable list={shown} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
