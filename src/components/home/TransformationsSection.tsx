import Link from "@/i18n/Link";
import { StoryViewer } from "@/components/home/transformations/StoryViewer";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";
import { transformationsNote } from "@/content/transformations";

/**
 * Transformations: a featured before/after slider with the story behind it, and
 * a switcher for more stories. Content: src/content/transformations.ts
 */
export function TransformationsSection() {
  return (
    <Section id="results">
      <SectionHeading
        eyebrow="Real results"
        title="Proof that it works."
        intro="Real clients, real plans, real change. Drag the slider to see the difference."
        verse={whispers.transformations}
      />

      <StoryViewer />

      <div className="mt-10 flex flex-col gap-5 border-t border-line pt-7 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl text-xs leading-relaxed text-muted">{transformationsNote}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <Link href="/transformations" className="text-link">
            See all transformations <ArrowRight width={16} height={16} />
          </Link>
          <Link href="#plans" className="btn-brick !min-h-12">
            Start your own <ArrowRight width={16} height={16} />
          </Link>
        </div>
      </div>
    </Section>
  );
}
