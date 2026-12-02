import { sampleReviews } from "@/content/home";
import { Star } from "@/components/ui/Icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Section } from "@/components/ui/Section";
import { quotes } from "@/content/quotes";

export function Testimonials() {
  return (
    <Section verse={quotes.reviews}>
        <SectionHeading eyebrow="Reviews" title="What clients say." verse={quotes.reviews} />
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {sampleReviews.map((r) => (
            <li key={r.name} className="rounded-3xl border border-line bg-card p-7 shadow-card">
              <div className="flex gap-0.5 text-accent" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} width={16} height={16} />)}</div>
              <blockquote className="mt-4 text-base leading-relaxed">“{r.text}”</blockquote>
              <p className="mt-5 text-sm font-bold">{r.name} <span className="font-normal text-muted">· {r.city}</span></p>
            </li>
          ))}
        </ul>
    </Section>
  );
}
