import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { MembershipSection } from "@/components/home/MembershipSection";
import { PlansSection } from "@/components/home/PlansSection";
import { ProgramsSection } from "@/components/home/ProgramsSection";
import { StatsBand } from "@/components/home/StatsBand";
import { Testimonials } from "@/components/home/Testimonials";
import { ToolsSection } from "@/components/home/ToolsSection";
import { TransformationsSection } from "@/components/home/TransformationsSection";
import { VerseStatement } from "@/components/ui/VerseStatement";
import { statements } from "@/content/quotes";

/**
 * THE ORIGINAL HOME PAGE, kept so it can be brought back at any time.
 * See it at /design/home-v1. To make it the Home page again, set
 * `homeVersion: "v1"` in src/config/features.ts.
 * Its sections all live in src/components/home/. Please do not delete them.
 */
export function HomeV1() {
  return (
    <>
      <Hero />
      <VerseStatement verse={statements.open} tone="surface" />
      <StatsBand />
      <PlansSection />
      <ProgramsSection />
      <HowItWorksSection />
      <VerseStatement verse={statements.mid} tone="panel" />
      <TransformationsSection />
      <MembershipSection />
      <Testimonials />
      <ToolsSection />
      <Faq />
      <FinalCta />
    </>
  );
}
