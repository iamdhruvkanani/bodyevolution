import { AskCard } from "@/components/home/faq/AskCard";
import { FaqBrowser } from "@/components/home/faq/FaqBrowser";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { whispers } from "@/content/quotes";

/**
 * FAQ: topic tabs, a search box and a smooth accordion, with a "still unsure?"
 * card beside it. Questions: src/content/faq.ts. Contacts: src/config/site.ts
 */
export function Faq() {
  return (
    <Section id="faq" containerClassName="grid items-start gap-10 lg:grid-cols-[0.62fr_1.4fr] lg:gap-16">
      <div className="lg:sticky lg:top-28">
        <SectionHeading eyebrow="FAQ" title="Questions, answered." intro="Quick answers about buying, your plans and videos, membership and consultations." verse={whispers.faq} />
        {/* Beside the heading on desktop; after the questions on phones (see below) */}
        <div className="hidden lg:block">
          <AskCard />
        </div>
      </div>
      <div className="min-w-0">
        <FaqBrowser />
        <div className="lg:hidden">
          <AskCard />
        </div>
      </div>
    </Section>
  );
}
