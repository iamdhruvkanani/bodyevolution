import { BundleBanner } from "@/components/home/plans/BundleBanner";
import { PlanTrust } from "@/components/home/plans/PlanTrust";
import { PlanBrowser } from "@/components/home/plans/PlanBrowser";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";


/**
 * "Find your plan": goal tabs + plan cards, then a bundle offer and a trust row.
 * The hero's goal buttons select a tab here. Content: src/content/plans.ts
 */
export function PlansSection() {
  return (
    <Section id="plans" className="bg-surface py-16 md:py-24">
      <SectionHeading
        eyebrow="Diet plans"
        title="Find the plan that fits you."
        intro="Ready-made Indian meal plans for your goal. Open them online or download the PDF the moment you pay."
        verse={whispers.plans}
      />

      <PlanBrowser />

      <BundleBanner />
      <PlanTrust />
    </Section>
  );
}
