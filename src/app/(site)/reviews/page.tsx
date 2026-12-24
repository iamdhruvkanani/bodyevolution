import { redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { Stars } from "@/components/home/reviews/Stars";
import { ReviewQuote } from "@/components/reviews/ReviewQuote";
import { PageHero } from "@/components/ui/PageHero";
import { Section } from "@/components/ui/Section";
import { averageOf, barsOf, clientReviews, reviewsOn } from "@/content/client-reviews";
import { alternatesFor } from "@/i18n/config";
import { pageMeta } from "@/server/page-meta";

export const generateMetadata = pageMeta("/reviews", () => ({
  title: "Reviews",
  description: "What Body Evolution clients say, in their own words. Only people who had a call or bought a program can write one.",
  alternates: alternatesFor("/reviews"),
}));

/** Every approved review. Until there are three, this address leads to the results instead. */
export default function ReviewsPage() {
  if (!reviewsOn()) redirect("/transformations");
  const n = clientReviews.length, average = averageOf(clientReviews);
  return (
    <>
      <PageHero crumb="Reviews" title="In their own words." intro="Only people who had a call or bought a program can write one. We show the low ones too." />
      <Section className="py-12 md:py-20" containerClassName="grid items-start gap-12 lg:grid-cols-[18rem_1fr] lg:gap-24">
        <aside data-reveal="up" aria-label="In numbers" className="lg:sticky lg:top-28">
          <p className="font-display text-7xl font-extrabold leading-none tracking-tight tabular-nums">{average.toFixed(1)}</p>
          <div className="mt-4"><Stars value={average} size={24} /></div>
          <p className="mt-2 text-muted">{n} reviews</p>
          <ul className="mt-6 grid gap-2.5">
            {barsOf(clientReviews).map((b) => <li key={b.stars} className="flex items-center gap-3 text-sm"><span className="w-14 shrink-0">{b.stars} {b.stars === 1 ? "star" : "stars"}</span><span className="h-2 flex-1 rounded-[2px] bg-foreground/10"><i className="block h-full rounded-[2px] bg-accent" style={{ width: `${(b.n / n) * 100}%` }} /></span><span className="w-5 text-right font-semibold tabular-nums">{b.n}</span></li>)}
          </ul>
        </aside>
        <ul className="divide-y divide-line border-y border-line">
          {clientReviews.map((r, i) => <li key={r.id} id={r.id} data-reveal="up" style={{ ["--i" as string]: Math.min(i, 2) } as CSSProperties} className="scroll-mt-28 py-9 md:py-11"><ReviewQuote r={r} reply /></li>)}
        </ul>
      </Section>
      <ConsultCta verse="results.cta" title="Start your own." />
    </>
  );
}
