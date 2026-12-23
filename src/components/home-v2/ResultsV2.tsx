import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";
import { ResultCard } from "@/components/ui/ResultCard";
import { Section } from "@/components/ui/Section";
import { clientResults, resultsNote } from "@/content/client-results";
import { home } from "@/content/home";

/** Before and after photos of real clients. Phones show one here, and the rest on /transformations. */
export function ResultsV2() {
  return (
    <Section id="results">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{home.results.title}</h2>
          <p className="mt-4 text-base text-muted md:text-lg">{home.results.intro}</p>
        </div>
        <Link href="/transformations" className="text-link shrink-0 self-start md:self-auto">All results <ArrowRight width={16} height={16} /></Link>
      </div>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {clientResults.slice(0, 3).map((r, i) => (
          <li key={r.id} className={i > 0 ? "hidden md:block" : ""}><ResultCard result={r} /></li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">{resultsNote}</p>
    </Section>
  );
}
