import { ContactForm } from "@/components/contact/ContactForm";
import { ContactWays } from "@/components/contact/ContactWays";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { RiseText } from "@/components/motion/RiseText";
import { Accordion } from "@/components/ui/Accordion";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { homeFaqs } from "@/content/home";
import { alternatesFor } from "@/i18n/config";
import { mailOn } from "@/server/mail";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/contact", () => ({
  title: "Contact",
  description: "Message Body Evolution on WhatsApp or by email, or book a one-to-one consultation with your coach.",
  alternates: alternatesFor("/contact"),
}));

/** Ways to reach us. Number, email, hours, address and social links: src/config/site.ts */
export default function ContactPage() {
  return (
    <>
      <PageHero crumb="Contact" title="Talk to us." intro="Ask about coaching, programs, membership or an order." verse="contact" verseClass="lg:hidden" />
      <div className="container-page relative grid grid-cols-[minmax(0,1fr)] items-start gap-12 py-12 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div className="relative overflow-clip lg:self-stretch">
          <VerseGhost at="contact" className="bottom-0 left-0 hidden lg:block" size="clamp(3rem, 4.4vw, 4.5rem)" drift={24} />
          <ContactWays />
        </div>
        <div className="lg:-mt-52"><ContactForm mail={mailOn()} /></div>
      </div>
      <Section className="bg-surface py-16 md:py-24" containerClassName="grid items-start gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text="Common questions." /></h2>
        <Accordion items={homeFaqs} firstOpen={false} />
      </Section>
      <ConsultCta verse="contact.cta" title="Is it about your body?" intro="Food, health and training are best talked through one to one." />
    </>
  );
}
