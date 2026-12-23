import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight } from "@/components/ui/Icons";
import { ResultCard } from "@/components/ui/ResultCard";
import { Section } from "@/components/ui/Section";
import { clientResults, resultsNote } from "@/content/client-results";
import { home } from "@/content/home";

/** The three columns travel at different speeds on wider screens */
const depth = [18, 64, -14];

/** Before and after photos of real clients. Phones show one here, and the rest on /transformations. */
export function ResultsV2() {
  return (
    <Section id="results" className="py-16 md:py-28">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={home.results.title} /></h2>
          <p data-reveal="up" className="mt-4 text-base text-muted md:text-lg">{home.results.intro}</p>
        </div>
        <Link href="/transformations" className="text-link shrink-0 self-start md:self-auto">All results <ArrowRight width={16} height={16} /></Link>
      </div>
      <ul className="mt-10 grid gap-6 md:mt-24 md:grid-cols-3">
        {clientResults.slice(0, 3).map((r, i) => (
          <li key={r.id} className={i > 0 ? "hidden md:block" : ""}>
            <div className="px-view" style={{ ["--px" as string]: `${depth[i]}px` } as CSSProperties}>
              <div data-reveal="wipe" style={{ ["--i" as string]: i } as CSSProperties}><ResultCard result={r} /></div>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted md:mt-20">{resultsNote}</p>
    </Section>
  );
}
