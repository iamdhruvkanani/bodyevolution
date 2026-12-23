import Link from "@/i18n/Link";
import { StepCards } from "@/components/home/how/StepCards";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { consultPath, howIntro } from "@/content/how-it-works";
import { whispers } from "@/content/quotes";

/**
 * How it works: four steps (choose, pay, start, track) drawn as small product
 * screens, then a second route for people who want to talk to the coach first.
 * Words: src/content/how-it-works.ts
 */
export function HowItWorksSection() {
  return (
    <Section id="how-it-works" className="bg-surface py-16 md:py-24">
      <SectionHeading
        eyebrow="How it works"
        title="From first tap to first workout in minutes."
        intro={howIntro}
        verse={whispers.howItWorks}
      />

      <StepCards />

      {/* Second route */}
      <div className="mt-8 grid gap-6 rounded-2xl border border-line bg-card p-6 shadow-card md:p-8 lg:grid-cols-[0.9fr_1.4fr_auto] lg:items-center lg:gap-10">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">{consultPath.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{consultPath.body}</p>
        </div>

        <ol className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {consultPath.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-3 text-sm font-semibold">
              <span className="grid size-7 shrink-0 place-items-center rounded-[3px] border border-line-strong font-display text-xs font-extrabold text-accent-text">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        <Link href={consultPath.cta.href} className="btn-brick !min-h-12">
          {consultPath.cta.label} <ArrowRight width={16} height={16} />
        </Link>
      </div>
    </Section>
  );
}
