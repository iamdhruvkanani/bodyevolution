import { PricingCards } from "@/components/home/membership/PricingCards";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { Benefits, H2, ValueCompare } from "@/components/membership-page/MembershipSections";
import { AboutReviews } from "@/components/reviews/AboutReviews";
import { Accordion } from "@/components/ui/Accordion";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { features } from "@/config/features";
import { faqs } from "@/content/faq";
import { trial } from "@/content/membership";
import { alternatesFor } from "@/i18n/config";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/membership", () => ({
  title: "Membership",
  description: `One membership, every workout program. New content every month, ${features.dietPlans ? "member-only diet plans, " : ""}weekly check-ins and priority support. Change or cancel any time.`,
  alternates: alternatesFor("/membership"),
}));

/** The Membership page. Plans, perks, trial and billing: src/content/membership.ts. Questions: src/content/faq.ts */
export default function MembershipPage() {
  const questions = faqs.filter((f) => f.category === "membership" && f.id !== "member-gets");
  return (
    <>
      <PageHero crumb="Membership" title="Every program, one membership." intro="The whole workout library and a weekly check-in with your coach. Change or cancel any time." verse="membership" />

      <section id="plans" aria-label="Membership prices" className="scroll-mt-20 bg-panel py-12 text-white md:py-20">
        <div className="container-page">
          {trial.enabled && <p className="mb-9 max-w-2xl text-lg font-semibold md:mb-14 md:text-2xl">{trial.text}</p>}
          <PricingCards />
          <p className="mt-8 text-white/75">Renews automatically, with a reminder before every payment.</p>
        </div>
      </section>

      <Section className="py-16 md:py-28"><Benefits /></Section>
      <Section className="bg-surface py-16 md:py-28"><ValueCompare /></Section>
      <div className="container-page"><AboutReviews about="membership" className="pt-16 md:pt-28" /></div>

      <Section className="pt-16 md:pt-28" containerClassName="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <H2 text="Good to know." />
        <Accordion items={questions} />
      </Section>
      <ConsultCta verse="membership.cta" title="Not sure yet? Talk first." intro="Your coach will tell you if a membership, one program or a personal plan fits you best." />
    </>
  );
}
