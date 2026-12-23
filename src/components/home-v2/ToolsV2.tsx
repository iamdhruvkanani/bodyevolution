import Link from "next/link";
import { MacroRing } from "@/components/tools/MacroRing";
import { ArrowRight, Calculator, Chart, Dumbbell, Leaf } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { allTools, macroInfo, toolNames } from "@/content/tools";
import { bmr, calorieTarget, macroSplit, maintenanceCalories, round } from "@/lib/calculators";

const icons = { chart: Chart, leaf: Leaf, dumbbell: Dumbbell, calculator: Calculator };
/** A made-up person for the picture, worked out with the same maths as the real calculator */
const example = { sex: "male", age: 30, height: 172, weight: 74 } as const;

/** The free calculators, led by macros. The real ones are on /free-tools. */
export function ToolsV2() {
  const target = calorieTarget(maintenanceCalories(bmr(example.sex, example.weight, example.height, example.age), "light"), "lose", example.sex).target;
  const macros = macroSplit(round(target), example.weight, "lose", "balanced");
  return (
    <Section id="tools" className="bg-surface py-16 md:py-24" containerClassName="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div>
        <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{home.tools.title}</h2>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-muted md:text-lg">{home.tools.intro}</p>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {allTools.map((t) => {
            const Icon = icons[t.icon];
            return (
              <li key={t.id}>
                <Link href={`/free-tools?tool=${t.id}`} className="group flex min-h-16 items-center gap-4 py-2">
                  <Icon width={22} height={22} className="shrink-0 text-accent" />
                  <span className="flex-1"><span className="block font-display font-extrabold transition-colors group-hover:text-accent-text">{toolNames[t.id]}</span><span className="block text-sm text-muted">{t.short}</span></span>
                  <ArrowRight width={18} height={18} className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <figure className="rounded-2xl bg-panel p-7 text-white md:p-10">
        <div className="grid items-center gap-8 sm:grid-cols-[auto_1fr]">
          <MacroRing macros={macros} className="mx-auto size-48" />
          <dl className="space-y-4">
            {(["protein", "carbs", "fat"] as const).map((k) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-white/12 pb-3 last:border-0 last:pb-0">
                <dt className="flex items-center gap-2.5 font-semibold"><i aria-hidden="true" className="size-2.5 rounded-[2px]" style={{ background: macroInfo[k].color }} />{macroInfo[k].label}</dt>
                <dd className="font-display text-2xl font-extrabold tabular-nums">{macros[k].grams} g</dd>
              </div>
            ))}
          </dl>
        </div>
        <figcaption className="mt-7 text-sm leading-relaxed text-white/70">An example: a lightly active man of {example.age}, {example.height} cm and {example.weight} kg, who wants to lose fat.</figcaption>
        <Link href="/free-tools" className="btn-brick mt-6 !min-h-12 w-full">Work out my macros <ArrowRight width={16} height={16} /></Link>
      </figure>
    </Section>
  );
}
