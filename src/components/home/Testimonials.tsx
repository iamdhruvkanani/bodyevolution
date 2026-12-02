import { ReviewCard } from "@/components/home/reviews/ReviewCard";
import { Stars } from "@/components/home/reviews/Stars";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { whispers } from "@/content/quotes";
import { reviewStats, reviews, reviewsNote } from "@/content/reviews";

/**
 * Reviews: a rating summary (average, stars, 5-to-1 bars, all worked out from the
 * review list) beside the review cards. Cards swipe sideways on phones.
 * Content: src/content/reviews.ts
 */
export function Testimonials() {
  const s = reviewStats();
  return (
    <Section id="reviews">
      <SectionHeading eyebrow="Reviews" title="What clients say." verse={whispers.reviews} />

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[0.62fr_1.6fr] lg:gap-12">
        {/* Summary */}
        <aside aria-label="Rating summary" className="rounded-2xl bg-panel p-6 text-white md:p-8 lg:sticky lg:top-28">
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-white/60">Average rating</p>
          <p className="mt-3 flex items-end gap-2">
            <span className="font-display text-6xl font-extrabold leading-none tabular-nums">{s.average.toFixed(1)}</span>
            <span className="pb-1.5 text-lg font-semibold text-white/60">/ 5</span>
          </p>
          <div className="mt-3">
            <Stars value={s.average} size={20} emptyClass="text-white/20" />
          </div>
          <p className="mt-2 text-sm text-white/70">
            Based on {s.count} {s.count === 1 ? "review" : "reviews"}
          </p>

          <ul className="mt-6 space-y-2.5" aria-label="Rating breakdown">
            {s.bars.map((b) => (
              <li key={b.stars} className="flex items-center gap-3 text-xs">
                <span className="w-9 shrink-0 font-bold text-white/80">{b.stars} star</span>
                <span className="relative h-2 flex-1 overflow-hidden rounded-[2px] bg-white/12">
                  <i className="absolute inset-y-0 left-0 rounded-[2px] bg-accent" style={{ width: `${b.pct}%` }} />
                </span>
                <span className="w-7 shrink-0 text-right tabular-nums text-white/60">{b.n}</span>
              </li>
            ))}
          </ul>

          <p className="mt-6 border-t border-white/12 pt-4 text-xs leading-relaxed text-white/55">{reviewsNote}</p>
          {s.sample && <p className="mt-3 text-[0.625rem] font-bold uppercase tracking-[0.14em] text-white/40">Sample reviews for design review</p>}
        </aside>

        {/* Cards */}
        <div className="min-w-0">
          <SwipeRow label="Client reviews" itemLabel="review" gridClassName="md:grid-cols-2 md:items-stretch">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </SwipeRow>
        </div>
      </div>
    </Section>
  );
}
