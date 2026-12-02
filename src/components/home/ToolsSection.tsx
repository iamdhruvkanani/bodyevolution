import { ToolCalculators } from "@/components/home/tools/ToolCalculators";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { methods, toolsIntro } from "@/content/tools";
import { whispers } from "@/content/quotes";

/**
 * Free tools: three working calculators (BMI, daily calories, daily protein).
 * Maths: src/lib/calculators.ts. Words: src/content/tools.ts
 */
export function ToolsSection() {
  return (
    <Section id="free-tools" className="bg-surface py-16 md:py-24" containerClassName="grid items-start gap-10 lg:grid-cols-[0.7fr_1.5fr] lg:gap-14">
      <div className="lg:sticky lg:top-28">
        <SectionHeading eyebrow="Free tools" title="Know your numbers first." intro={toolsIntro} verse={whispers.tools} />
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-muted">How we work it out</p>
          <dl className="mt-4 space-y-4">
            {methods.map((m) => (
              <div key={m.name}>
                <dt className="font-display text-sm font-bold">{m.name}</dt>
                <dd className="mt-0.5 text-sm leading-relaxed text-muted">{m.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <ToolCalculators />
    </Section>
  );
}
