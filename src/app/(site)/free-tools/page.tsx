import type { Metadata } from "next";
import { Suspense } from "react";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { ToolCalculators } from "@/components/home/tools/ToolCalculators";
import { FreeTools } from "@/components/tools/FreeTools";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { whispers } from "@/content/quotes";
import { allTools, macroInfo, macroMethod, methods, mifflin } from "@/content/tools";

export const metadata: Metadata = {
  title: "Macro, calorie, BMI and protein calculators",
  description: "Free macro calculator using the Mifflin-St Jeor formula, plus daily calories, BMI on the Asian scale and protein. Worked out on your device, nothing is saved.",
  alternates: { canonical: "/free-tools" },
};

/** The calculators. Maths: src/lib/calculators.ts. Words: src/content/tools.ts */
export default function FreeToolsPage() {
  return (
    <>
      <PageHero crumb="Free tools" title="Know your numbers." intro="Work out your calories and macros in under a minute. Then see what they look like as real food." verse={whispers.tools.sa} />
      <Section className="py-12 md:py-16">
        {/* ?tool=... in the address picks the calculator, so the page can still be built ahead of time */}
        <Suspense fallback={<ToolCalculators tools={allTools} initial="macros" next="consult" />}><FreeTools /></Suspense>
      </Section>

      <Section className="bg-surface py-14 md:py-20" containerClassName="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-4xl">Where macros come from</h2>
          <dl className="mt-7 divide-y divide-line border-y border-line">
            {Object.values(macroInfo).map((m) => (
              <div key={m.label} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
                <dt className="flex items-center gap-2.5 font-display font-extrabold"><i aria-hidden="true" className="size-2.5 rounded-[2px]" style={{ background: m.color }} />{m.label}</dt>
                <dd className="text-muted">{m.foods}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-10 font-display text-xl font-extrabold">The Mifflin-St Jeor formula</h3>
          <p className="mt-2 text-muted">It estimates the calories your body burns at rest.</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="font-bold">Men</dt><dd className="mt-0.5 text-muted">{mifflin.male}</dd></div>
            <div><dt className="font-bold">Women</dt><dd className="mt-0.5 text-muted">{mifflin.female}</dd></div>
          </dl>
        </div>
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-4xl">How we work it out</h2>
          <dl className="mt-7 space-y-6">
            {[macroMethod, ...methods].map((m) => (
              <div key={m.name}><dt className="font-display text-lg font-extrabold">{m.name}</dt><dd className="mt-1 leading-relaxed text-muted">{m.text}</dd></div>
            ))}
          </dl>
        </div>
      </Section>
      <ConsultCta title="Numbers are a start. A plan is next." intro="Bring your result to a consultation and turn it into meals and training you can follow." />
    </>
  );
}
