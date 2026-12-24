"use client";

import { useSyncExternalStore } from "react";
import { PlanCard } from "@/components/home/plans/PlanCard";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { TabRow, type Tab } from "@/components/ui/TabRow";
import { goals, plans } from "@/content/plans";
import { derive } from "@/lib/live";
import { getGoal, getServerGoal, setGoal, subscribe, type Goal } from "@/lib/goal-store";

const countFor = (id: Goal) => (id === "all" ? plans.length : plans.filter((p) => p.goal === id).length);
const base: { id: Goal; label: string }[] = [{ id: "all", label: "All plans" }, ...goals.map((g) => ({ id: g.id as Goal, label: g.label }))];
const tabs: Tab<Goal>[] = derive(() => base.map((t) => ({ ...t, count: countFor(t.id) })));

/** Goal tabs + the plan cards. The selected goal is shared with the hero buttons through goal-store. */
export function PlanBrowser() {
  const goal = useSyncExternalStore(subscribe, getGoal, getServerGoal);
  const shown = goal === "all" ? plans : plans.filter((p) => p.goal === goal);

  return (
    <div className="mt-10">
      <TabRow tabs={tabs} value={goal} onChange={setGoal} label="Filter plans by goal" idPrefix="goal" panelId="plan-panel" />

      <div id="plan-panel" role="tabpanel" aria-labelledby={`goal-tab-${goal}`} className="mt-8">
        <p className="sr-only" aria-live="polite">
          Showing {shown.length} {shown.length === 1 ? "plan" : "plans"}
        </p>
        <SwipeRow key={goal} label="Diet plans" itemLabel="plan">
          {shown.map((plan, i) => (
            <PlanCard key={plan.id} plan={plan} index={i} />
          ))}
        </SwipeRow>
      </div>
    </div>
  );
}
