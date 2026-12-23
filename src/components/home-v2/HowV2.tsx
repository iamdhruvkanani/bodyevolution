import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { consultSteps } from "@/content/booking";
import { home } from "@/content/home";
import { statements } from "@/content/quotes";

/** Consultation first: the four steps, in order. Steps: consultSteps in src/content/booking.ts */
export function HowV2() {
  return (
    <Section id="how" className="relative overflow-hidden bg-panel pb-32 pt-16 text-white md:pb-44 md:pt-24" containerClassName="relative">
      <VerseGhost verse={statements.mid.sa} tone="onDark" className="-bottom-32 left-5 md:-bottom-44 md:left-8" size="clamp(3.25rem, 6.6vw, 6.25rem)" />
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{home.how.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-white/75 md:text-lg">{home.how.intro}</p>
        </div>
        <Link href="/book-consultation" className="btn-brick btn-brick--light !min-h-12 shrink-0 self-start md:self-auto">Start the form <ArrowRight width={16} height={16} /></Link>
      </div>

      <ol className="mt-12 grid gap-x-8 gap-y-0 md:mt-16 md:grid-cols-4">
        {consultSteps.map((s, i) => (
          <li key={s.title} className="relative flex gap-5 pb-9 last:pb-0 md:block md:pb-0">
            {/* The line that joins the steps: down on phones, across on wider screens */}
            {i < consultSteps.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[1.4rem] top-12 w-0.5 bg-white/20 md:-right-8 md:bottom-auto md:left-12 md:top-[1.4rem] md:h-0.5 md:w-auto" />}
            <span className="relative grid size-12 shrink-0 place-items-center rounded-[3px] bg-accent font-display text-xl font-extrabold">{i + 1}</span>
            <div className="md:mt-6">
              <h3 className="font-display text-xl font-extrabold leading-tight">{s.title}</h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-white/75">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
