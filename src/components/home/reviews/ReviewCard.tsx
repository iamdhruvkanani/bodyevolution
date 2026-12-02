import { Stars } from "@/components/home/reviews/Stars";
import { Shield } from "@/components/ui/Icons";
import type { Review } from "@/content/reviews";

/** One review: stars, the words, who said it, what they bought. */
export function ReviewCard({ review: r }: { review: Review }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-card p-6 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <Stars value={r.rating} />
        {r.sample && <span className="rounded-[2px] bg-foreground/[0.07] px-1.5 py-0.5 text-[0.5625rem] font-extrabold uppercase tracking-wider text-muted">Sample</span>}
      </div>

      <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed">&ldquo;{r.text}&rdquo;</blockquote>

      <footer className="mt-6 border-t border-line pt-4">
        <p className="text-sm font-bold">
          {r.name} <span className="font-normal text-muted">· {r.city}</span>
        </p>
        <p className="mt-2.5 inline-flex items-center gap-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-[var(--success)]">
          <Shield width={13} height={13} />
          Verified buyer
        </p>
        <p className="mt-1 text-xs text-muted">
          {r.product} <span aria-hidden="true">·</span> {r.date}
        </p>
      </footer>
    </article>
  );
}
