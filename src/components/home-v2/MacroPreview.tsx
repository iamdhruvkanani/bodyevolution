"use client";

import Link from "@/i18n/Link";
import { useState } from "react";
import { MacroRing } from "@/components/tools/MacroRing";
import { ArrowRight } from "@/components/ui/Icons";
import { goalOptions, macroInfo } from "@/content/tools";
import { bmr, calorieTarget, macroSplit, maintenanceCalories, round, type CalorieGoal } from "@/lib/calculators";

/** A made-up person, worked out with the same maths as the real calculator */
const example = { sex: "male", age: 30, height: 172, weight: 74 } as const;

/** Switch the goal and watch the day change. The real calculator is on /free-tools. */
export function MacroPreview() {
  const [goal, setGoal] = useState<CalorieGoal>("lose");
  const target = calorieTarget(maintenanceCalories(bmr(example.sex, example.weight, example.height, example.age), "light"), goal, example.sex).target;
  const macros = macroSplit(round(target), example.weight, goal, "balanced");
  return (
    <figure data-reveal="play" className="rounded-2xl bg-panel p-5 text-white sm:p-7 md:p-10">
      <div role="group" aria-label="Goal" className="grid grid-cols-3 gap-1.5 rounded-[5px] bg-white/8 p-1.5">
        {goalOptions.map((g) => (
          <button key={g.id} type="button" aria-pressed={goal === g.id} onClick={() => setGoal(g.id)} className="min-h-11 rounded-[3px] px-1 text-sm font-bold leading-tight text-white/75 transition-colors hover:text-white aria-pressed:bg-accent aria-pressed:text-white">{g.label}</button>
        ))}
      </div>
      <div className="mt-8 grid items-center gap-8 sm:grid-cols-[auto_1fr]">
        <MacroRing macros={macros} className="mx-auto size-48" />
        <dl className="space-y-4" aria-live="polite">
          {(["protein", "carbs", "fat"] as const).map((k) => (
            <div key={k} className="flex items-baseline justify-between gap-4 border-b border-white/12 pb-3 last:border-0 last:pb-0">
              <dt className="flex items-center gap-2.5 font-semibold"><i aria-hidden="true" className="size-2.5 rounded-[2px]" style={{ background: macroInfo[k].color }} />{macroInfo[k].label}</dt>
              <dd className="font-display text-2xl font-extrabold tabular-nums">{macros[k].grams} g</dd>
            </div>
          ))}
        </dl>
      </div>
      <figcaption className="mt-7 text-sm leading-relaxed text-white/70">An example: a lightly active man of {example.age}, {example.height} cm and {example.weight} kg.</figcaption>
      <Link href="/free-tools" className="btn-brick mt-5 !min-h-12 w-full">Work out my macros <ArrowRight width={16} height={16} /></Link>
    </figure>
  );
}
