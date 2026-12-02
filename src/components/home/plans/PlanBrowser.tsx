"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { PlanCard } from "@/components/home/plans/PlanCard";
import { ArrowRight } from "@/components/ui/Icons";
import { goals, plans, type Plan } from "@/content/plans";
import { getGoal, getServerGoal, setGoal, subscribe, type Goal } from "@/lib/goal-store";

const tabs: { id: Goal; label: string }[] = [{ id: "all", label: "All plans" }, ...goals.map((g) => ({ id: g.id as Goal, label: g.label }))];

const countFor = (id: Goal) => (id === "all" ? plans.length : plans.filter((p) => p.goal === id).length);

const GAP = 16; // px, matches gap-4 below

/**
 * The plan cards. On phones: a horizontal swipe row (cards snap, the next one
 * peeks in) with a brick progress marker and arrow buttons. From tablet up: a grid.
 * Re-created (via key) whenever the goal changes, so it always starts at the first card.
 */
function PlanGrid({ list }: { list: Plan[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [index, setIndex] = useState(0);

  const cardStep = () => {
    const first = ref.current?.firstElementChild as HTMLElement | null;
    return first ? first.offsetWidth + GAP : 0;
  };

  function onScroll() {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const step = cardStep();
      if (!ref.current || !step) return;
      setIndex(Math.min(list.length - 1, Math.max(0, Math.round(ref.current.scrollLeft / step))));
    });
  }

  function go(dir: 1 | -1) {
    ref.current?.scrollBy({ left: dir * cardStep(), behavior: "smooth" });
  }

  return (
    <>
      <div
        ref={ref}
        onScroll={onScroll}
        role="group"
        aria-roledescription="carousel"
        aria-label="Diet plans"
        className="-mx-5 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-4 [scroll-padding-inline:1.25rem] [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-3 [&::-webkit-scrollbar]:hidden"
      >
        {list.map((plan, i) => (
          <PlanCard key={plan.id} plan={plan} index={i} className="w-[84%] max-w-[23rem] shrink-0 snap-start md:w-auto md:max-w-none" />
        ))}
      </div>

      {list.length > 1 && (
        <div className="mt-3 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {list.map((p, i) => (
              <span key={p.id} className={`h-2 rounded-[2px] transition-all duration-300 ${i === index ? "w-7 bg-accent" : "w-3 bg-foreground/20"}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <p className="mr-1 text-xs font-bold text-muted" aria-live="polite">
              {index + 1} / {list.length}
            </p>
            <button
              type="button"
              aria-label="Previous plan"
              disabled={index === 0}
              onClick={() => go(-1)}
              className="grid size-10 place-items-center rounded-[3px] border border-line-strong transition-colors enabled:hover:border-accent disabled:opacity-35"
            >
              <ArrowRight width={16} height={16} className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next plan"
              disabled={index === list.length - 1}
              onClick={() => go(1)}
              className="grid size-10 place-items-center rounded-[3px] border border-line-strong transition-colors enabled:hover:border-accent disabled:opacity-35"
            >
              <ArrowRight width={16} height={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Goal tabs + the plan cards. The selected goal is shared with the hero buttons through goal-store. */
export function PlanBrowser() {
  const goal = useSyncExternalStore(subscribe, getGoal, getServerGoal);
  const shown = goal === "all" ? plans : plans.filter((p) => p.goal === goal);
  const listRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // When the goal changes (also from the hero buttons), bring the selected tab into view in the scrolling tab row.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !tab) return;
    const left = tab.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft - 20;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
  }, [goal]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === goal);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setGoal(tabs[next].id);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div className="mt-10">
      {/* Tabs: sit on a rule, the selected one carries a coral bar (like the header nav) */}
      <div ref={scrollerRef} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
        <div ref={listRef} role="tablist" aria-label="Filter plans by goal" onKeyDown={onKeyDown} className="flex min-w-max gap-1 border-b border-line">
          {tabs.map((t) => {
            const active = t.id === goal;
            return (
              <button
                key={t.id}
                id={`goal-tab-${t.id}`}
                role="tab"
                type="button"
                aria-selected={active}
                aria-controls="plan-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setGoal(t.id)}
                className="goal-tab"
                data-active={active}
              >
                {t.label}
                <sup className="ml-1.5 text-[0.65rem] font-bold text-muted">{countFor(t.id)}</sup>
              </button>
            );
          })}
        </div>
      </div>

      <div id="plan-panel" role="tabpanel" aria-labelledby={`goal-tab-${goal}`} className="mt-8">
        <p className="sr-only" aria-live="polite">
          Showing {shown.length} {shown.length === 1 ? "plan" : "plans"}
        </p>
        <PlanGrid key={goal} list={shown} />
      </div>
    </div>
  );
}
