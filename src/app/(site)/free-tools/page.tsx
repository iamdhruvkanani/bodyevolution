import { Suspense, type CSSProperties } from "react";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { ToolCalculators } from "@/components/home/tools/ToolCalculators";
import { RiseText } from "@/components/motion/RiseText";
import { FreeTools } from "@/components/tools/FreeTools";
import { Accordion } from "@/components/ui/Accordion";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { allTools, macroInfo, macroMethod, methods, mifflin } from "@/content/tools";
import { alternatesFor } from "@/i18n/config";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/free-tools", () => ({
  title: "Macro, calorie, BMI and protein calculators",
  description: "Free macro calculator using the Mifflin-St Jeor formula, plus daily calories, BMI on the Asian scale and protein. Worked out on your device, nothing is saved.",
  alternates: alternatesFor("/free-tools"),
}));

/** The calculators. Maths: src/lib/calculators.ts. Words: src/content/tools.ts */
export default function FreeToolsPage() {
  return (
    <>
      <PageHero crumb="Free tools" title="Know your numbers." intro="Work out your calories and macros in under a minute. Then see what they look like as real food." verse="tools" />
      <Section className="py-12 md:py-16">
        {/* ?tool=... in the address picks the calculator, so the page can still be built ahead of time */}
        <Suspense fallback={<ToolCalculators tools={allTools} initial="macros" next="consult" />}><FreeTools /></Suspense>
      </Section>

      <Section className="bg-surface py-16 md:py-28">
        <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text="Where macros come from." /></h2>
        <ul data-reveal="play" className="mt-9 grid gap-x-10 gap-y-8 md:mt-14 md:grid-cols-3">
          {Object.values(macroInfo).map((m, i) => (
            <li key={m.label}>
              <i aria-hidden="true" className="mo-grow block h-3 rounded-[3px]" style={{ background: m.color, ["--i" as string]: i * 2 } as CSSProperties} />
              <h3 className="mt-5 font-display text-2xl font-extrabold">{m.label}</h3>
              <p className="mt-1.5 text-lg leading-relaxed text-muted">{m.foods}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section className="pt-16 md:pt-28" containerClassName="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text="How we work it out." /></h2>
        <Accordion firstOpen={false} items={[macroMethod, ...methods].map((m) => ({ id: m.name, q: m.name, a: m.name === "Calories" ? `${m.text} The equation for men: ${mifflin.male}. For women: ${mifflin.female}.` : m.text }))} />
      </Section>
      <ConsultCta verse="tools.cta" title="Numbers are a start. A plan is next." intro="Bring your result to a consultation and turn it into meals and training you can follow." />
    </>
  );
}
