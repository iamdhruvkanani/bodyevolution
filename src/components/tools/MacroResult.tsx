import { MacroRing } from "@/components/tools/MacroRing";
import { macroInfo } from "@/content/tools";
import type { CalorieGoal, Macros } from "@/lib/calculators";

const MEALS = 4;
const kcal = (n: number) => n.toLocaleString("en-IN");

/** Macro calculator result: the ring, grams per day and per meal, and the numbers behind it. */
export function MacroResult({ macros, goal, resting, maintenance, floored }: { macros: Macros; goal: CalorieGoal; resting: number; maintenance: number; floored: string | null }) {
  return (
    <>
      <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-white/60">
        Your day {goal === "lose" ? "to lose fat" : goal === "gain" ? "to build muscle" : "to stay the same"}
      </p>
      <MacroRing macros={macros} className="mx-auto mt-5 size-40 sm:size-44" />

      <table className="mt-6 w-full text-left text-sm">
        <thead>
          <tr className="text-[0.6875rem] font-semibold text-white/60">
            <th scope="col" className="pb-2 font-semibold"><span className="sr-only">Macro</span></th>
            <th scope="col" className="pb-2 text-right font-semibold">A day</th>
            <th scope="col" className="pb-2 text-right font-semibold">A meal, of {MEALS}</th>
          </tr>
        </thead>
        <tbody>
          {(["protein", "carbs", "fat"] as const).map((k) => (
            <tr key={k} className="border-t border-white/12">
              <th scope="row" className="py-2.5 pr-2 font-normal">
                <span className="flex items-center gap-2.5 font-bold">
                  <i aria-hidden="true" className="size-2.5 shrink-0 rounded-[2px]" style={{ background: macroInfo[k].color }} />
                  {macroInfo[k].label}
                  <span className="font-normal text-white/60">{Math.round(macros[k].share * 100)}%</span>
                </span>
              </th>
              <td className="py-2.5 text-right font-display text-xl font-extrabold tabular-nums">{macros[k].grams} g</td>
              <td className="py-2.5 text-right tabular-nums text-white/75">{Math.round(macros[k].grams / MEALS)} g</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-4 text-xs leading-relaxed text-white/65">
        Mifflin-St Jeor: you burn about {kcal(resting)} kcal at rest and {kcal(maintenance)} kcal on a usual day.
      </p>
      {floored && <p className="mt-3 text-xs leading-relaxed text-[#f0a23a]">Your target is held at a safe minimum of {floored} kcal. Eating less than that needs a doctor&apos;s guidance.</p>}
      <p className="mt-3 text-xs leading-relaxed text-white/65">If you have kidney problems or diabetes, ask your doctor before changing your protein or carbs.</p>
    </>
  );
}
