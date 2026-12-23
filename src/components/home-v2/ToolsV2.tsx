import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { MacroPreview } from "@/components/home-v2/MacroPreview";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight, Calculator, Chart, Dumbbell, Leaf } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { allTools, toolNames } from "@/content/tools";

const icons = { chart: Chart, leaf: Leaf, dumbbell: Dumbbell, calculator: Calculator };
/** The free calculators, led by macros. The real ones are on /free-tools. */
export function ToolsV2() {
  return (
    <Section id="tools" className="bg-surface py-16 md:py-28" containerClassName="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div>
        <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={home.tools.title} /></h2>
        <p data-reveal="up" className="mt-4 max-w-lg text-base leading-relaxed text-muted md:text-lg">{home.tools.intro}</p>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {allTools.map((t, i) => {
            const Icon = icons[t.icon];
            return (
              <li key={t.id} data-reveal="up" style={{ ["--i" as string]: i } as CSSProperties}>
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
      <MacroPreview />
    </Section>
  );
}
