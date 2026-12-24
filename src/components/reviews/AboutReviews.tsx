import type { CSSProperties } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { ReviewQuote } from "@/components/reviews/ReviewQuote";
import { ArrowRight } from "@/components/ui/Icons";
import { reviewsAbout } from "@/content/client-reviews";
import Link from "@/i18n/Link";

/** Up to three reviews about one program or the membership. Nothing when there are none. */
export function AboutReviews({ about, className = "" }: { about: string; className?: string }) {
  const list = reviewsAbout(about).slice(0, 3);
  if (!list.length) return null;
  return (
    <section aria-label="Reviews" className={className}>
      <h2 data-reveal="words" className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl"><RiseText text="From people who did it." /></h2>
      <ul className="mt-8 divide-y divide-line border-y border-line">{list.map((r, i) => <li key={r.id} data-reveal="up" style={{ ["--i" as string]: i } as CSSProperties} className="py-8"><ReviewQuote r={r} about={false} clamp="line-clamp-6" /></li>)}</ul>
      <Link href="/reviews" className="text-link mt-6">All reviews <ArrowRight width={16} height={16} /></Link>
    </section>
  );
}
