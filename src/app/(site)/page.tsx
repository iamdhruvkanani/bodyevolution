import { Faq } from "@/components/home/Faq";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { PlansSection } from "@/components/home/PlansSection";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { MembershipSection } from "@/components/home/MembershipSection";
import { ProgramsSection } from "@/components/home/ProgramsSection";
import { StatsBand } from "@/components/home/StatsBand";
import { Testimonials } from "@/components/home/Testimonials";
import { ToolsSection } from "@/components/home/ToolsSection";
import { TransformationsSection } from "@/components/home/TransformationsSection";
import { VerseStatement } from "@/components/ui/VerseStatement";
import { statements } from "@/content/quotes";

/** Each section is its own component in src/components/home/ so it can be designed and changed on its own. */
export default function Home() {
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
