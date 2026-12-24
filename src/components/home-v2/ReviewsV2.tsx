import type { CSSProperties } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { ReviewQuote } from "@/components/reviews/ReviewQuote";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { averageOf, clientReviews, reviewsOn } from "@/content/client-reviews";
import { home } from "@/content/home";
import Link from "@/i18n/Link";

/** One review in large type and two beside it. Not there at all until three real ones are approved. */
export function ReviewsV2() {
  if (!reviewsOn()) return null;
  const [first, ...rest] = clientReviews.slice(0, 3);
  return (
    <Section id="reviews" className="pb-16 md:pb-32">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={home.reviews.title} /></h2>
          <p data-reveal="up" className="mt-4 text-base text-muted md:text-lg">{averageOf(clientReviews).toFixed(1)} of 5, from {clientReviews.length} reviews.</p>
        </div>
        <Link href="/reviews" className="text-link shrink-0 self-start md:self-auto">All reviews <ArrowRight width={16} height={16} /></Link>
      </div>
      <div className="mt-10 grid gap-10 md:mt-16 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
        <div data-reveal="up"><ReviewQuote r={first} big clamp="line-clamp-[8] md:line-clamp-[7]" /></div>
        <div className="px-view" style={{ ["--px" as string]: "42px" } as CSSProperties}>
          <ul className="divide-y divide-line border-t border-line lg:border-t-0">
            {rest.map((r, i) => <li key={r.id} data-reveal="up" style={{ ["--i" as string]: i + 1 } as CSSProperties} className="py-8 lg:first:pt-0"><ReviewQuote r={r} clamp="line-clamp-5" /></li>)}
          </ul>
        </div>
      </div>
    </Section>
  );
}
