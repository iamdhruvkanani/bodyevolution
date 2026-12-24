import { CoachV2 } from "@/components/home-v2/CoachV2";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { HeroV2 } from "@/components/home-v2/HeroV2";
import { HowV2 } from "@/components/home-v2/HowV2";
import { MembershipV2 } from "@/components/home-v2/MembershipV2";
import { ProgramsV2 } from "@/components/home-v2/ProgramsV2";
import { ResultsV2 } from "@/components/home-v2/ResultsV2";
import { ReviewsV2 } from "@/components/home-v2/ReviewsV2";
import { StickyBar } from "@/components/home-v2/StickyBar";
import { ToolsV2 } from "@/components/home-v2/ToolsV2";
import { RiseText } from "@/components/motion/RiseText";
import { Accordion } from "@/components/ui/Accordion";
import { Section } from "@/components/ui/Section";
import { home, homeFaqs } from "@/content/home";

/** The current Home page: consultation first. Words: src/content/home.ts. The original is HomeV1. */
export function HomeV2() {
  return (
    <>
      <HeroV2 />
      <StickyBar />
      <HowV2 />
      <ResultsV2 />
      <ReviewsV2 />
      <CoachV2 />
      <ProgramsV2 />
      <MembershipV2 />
      <ToolsV2 />
      <Section id="faq" className="pt-16 md:pt-28" containerClassName="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={home.faq.title} /></h2>
        <div data-reveal="up"><Accordion items={homeFaqs} /></div>
      </Section>
      <ConsultCta verse="home.cta" />
    </>
  );
}
