import Link from "@/i18n/Link";
import { ProgramBrowser } from "@/components/home/programs/ProgramBrowser";
import { ArrowRight, Lock } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";
import { programTrust } from "@/content/programs";

/**
 * Workout programs: level tabs + a home/gym switch, then video-first program
 * cards, then a membership cross-sell. Content: src/content/programs.ts
 */
export function ProgramsSection() {
  return (
    <Section id="programs">
      <SectionHeading
        eyebrow="Workout programs"
        title="Know exactly what to do today."
        intro="Follow-along videos arranged by week and day. Resume where you stopped and mark each workout done."
        verse={whispers.programs}
      />

      <ProgramBrowser />

      {/* Membership cross-sell */}
      <div className="mt-12 flex flex-col gap-5 border-y border-line py-7 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">Want every program? Join as a member.</h3>
          <p className="mt-1.5 flex items-start gap-2 text-sm text-muted">
            <Lock width={15} height={15} className="mt-0.5 shrink-0 text-accent" />
            {programTrust}
          </p>
        </div>
        <Link href="#membership" className="text-link shrink-0 self-start md:self-auto">
          See membership <ArrowRight width={16} height={16} />
        </Link>
      </div>
    </Section>
  );
}
