/**
 * PLAN DETAIL PAGE: the shared wording for /diet-plans/<plan>.
 * Each plan's own facts (name, weeks, price, inside, sample day) live in
 * src/content/plans.ts. This file holds what is common to every plan of a goal.
 *
 * SAMPLE CONTENT for design review. Describe only what your plans really do,
 * and make no promises about results or health outcomes. A lawyer should check
 * the "check first" and medical wording before launch.
 */
import { live } from "@/lib/live";
import type { GoalId } from "@/content/plans";

export const goalDetails: Record<GoalId, { phases: { name: string; body: string }[]; goodFor: string[]; extraCaution?: string }> = live("goalDetails", {
  "fat-loss": {
    phases: [
      { name: "Reset", body: "Settle into regular meals, a balanced plate and more water. No crash cuts, no skipped meals." },
      { name: "Tighten", body: "Portions and protein firm up. Swap lists keep restaurants, travel and festivals on track." },
      { name: "Lock in", body: "Build the habits that last, with a simple plan for after the plan so the change stays." },
    ],
    goodFor: ["You want steady, sustainable fat loss", "You eat mostly home-cooked Indian food", "You prefer clear meals over counting every gram"],
  },
  "muscle-gain": {
    phases: [
      { name: "Foundation", body: "Hit your protein target every day and time meals around your training." },
      { name: "Build", body: "Calories step up gradually, with pre- and post-workout meals dialled in." },
      { name: "Refine", body: "Adjust using your photos and measurements, not guesswork." },
    ],
    goodFor: ["You train and want your food to support it", "You struggle to eat enough protein", "You want a plan that fits Indian meals"],
  },
  pcos: {
    phases: [
      { name: "Steady the base", body: "Regular, low-GI meals at regular times, to keep energy and cravings even." },
      { name: "Add support", body: "Foods to favour and limit are introduced with easy home recipes." },
      { name: "Make it yours", body: "Fit the plan to your routine, and use weekly check-ins to notice how you feel." },
    ],
    goodFor: ["You want practical meals, not a strict diet", "You cook at home most days", "You want a plan you can keep up"],
    extraCaution: "If you have PCOS, are trying to conceive or take medication, check this plan with your doctor first.",
  },
  diabetes: {
    phases: [
      { name: "Steady the base", body: "Low-GI meals with even portions and regular timing." },
      { name: "Learn the pattern", body: "A portion and timing guide, plus tips for eating out, so choices become easy." },
      { name: "Keep it going", body: "Habits you can maintain, with check-ins to see how you feel week to week." },
    ],
    goodFor: ["You want balanced, low-GI Indian meals", "You like clear portion and timing guidance", "You want to eat well without feeling restricted"],
    extraCaution: "If you have diabetes or take medication, check this plan with your doctor before you start, and do not change medication because of a meal plan.",
  },
});

/** Included with every plan */
export const commonIncludes = live("commonIncludes", ["Read it online or download the PDF", "A weekly grocery list", "Easy swaps for the days that go off plan", "Access in your account, any time"]);

/** "Check first if" list, shown on every plan */
export const checkFirst = live("checkFirst", [
  "You are pregnant or breastfeeding",
  "You have a medical condition or take regular medication",
  "You have had an eating disorder",
  "You are under 18",
]);

/** Split a plan's weeks into three phases, e.g. 8 weeks -> weeks 1 to 3, 4 to 6, 7 to 8 */
export function phaseRanges(weeks: number): string[] {
  const a = Math.ceil(weeks / 3);
  const b = Math.ceil((weeks - a) / 2);
  const r = [[1, a], [a + 1, a + b], [a + b + 1, weeks]];
  return r.map(([s, e]) => (s === e ? `Week ${s}` : `Weeks ${s} to ${e}`));
}
