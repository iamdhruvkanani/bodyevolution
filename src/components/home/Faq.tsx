import { faqs } from "@/content/home";
import { Plus } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function Faq() {
  return (
    // Caption only: no background texture here, it would run behind the questions.
    <Section containerClassName="grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading eyebrow="FAQ" title="Questions, answered." verse={quotes.faq} />
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus width={20} height={20} className="shrink-0 text-accent transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
    </Section>
  );
}
