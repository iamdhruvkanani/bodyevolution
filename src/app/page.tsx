import { Faq } from "@/components/home/Faq";
import { FeaturedPlans } from "@/components/home/FeaturedPlans";
import { FinalCta } from "@/components/home/FinalCta";
import { Goals } from "@/components/home/Goals";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { MembershipTeaser } from "@/components/home/MembershipTeaser";
import { Programs } from "@/components/home/Programs";
import { StatsBand } from "@/components/home/StatsBand";
import { Testimonials } from "@/components/home/Testimonials";
import { ToolsTeaser } from "@/components/home/ToolsTeaser";
import { Transformations } from "@/components/home/Transformations";
import { VerseStatement } from "@/components/ui/VerseStatement";
import { statements } from "@/content/quotes";

/** Each section is its own component in src/components/home/ so it can be designed and changed on its own. */
export default function Home() {
  return (
    <>
      <Hero />
      <VerseStatement verse={statements.open} tone="surface" />
      <StatsBand />
      <Goals />
      <FeaturedPlans />
      <Programs />
      <HowItWorks />
      <VerseStatement verse={statements.mid} tone="panel" />
      <Transformations />
      <MembershipTeaser />
      <Testimonials />
      <ToolsTeaser />
      <Faq />
      <FinalCta />
    </>
  );
}
