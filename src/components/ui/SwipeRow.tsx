"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "@/components/ui/Icons";

const GAP = 16; // px, matches gap-4 below

/**
 * Cards in a row. On phones: a horizontal swipe row (cards snap into place and
 * the next one peeks in) with a brick progress marker, a counter and arrow
 * buttons. From tablet up: a grid (`gridClassName` sets the columns).
 *
 * Give it a `key` that changes when its content changes (e.g. the selected
 * filter) so it always starts at the first card.
 */
export function SwipeRow({
  children,
  label,
  itemLabel = "item",
  gridClassName = "md:grid-cols-2 xl:grid-cols-3",
}: {
  children: ReactNode;
  /** Names the group for screen readers, e.g. "Diet plans" */
  label: string;
  /** Singular noun for the arrow buttons, e.g. "plan" */
  itemLabel?: string;
  gridClassName?: string;
}) {
  const items = Children.toArray(children);
  const count = items.length;
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [index, setIndex] = useState(0);

  const step = () => {
    const first = ref.current?.firstElementChild as HTMLElement | null;
    return first ? first.offsetWidth + GAP : 0;
  };

  function onScroll() {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const s = step();
      if (!ref.current || !s) return;
      setIndex(Math.min(count - 1, Math.max(0, Math.round(ref.current.scrollLeft / s))));
    });
  }

  function go(dir: 1 | -1) {
    ref.current?.scrollBy({ left: dir * step(), behavior: "smooth" });
  }

  const arrow =
    "grid size-10 place-items-center rounded-[3px] border border-line-strong transition-colors enabled:hover:border-accent disabled:opacity-35";

  return (
    <>
      <div
        ref={ref}
        onScroll={onScroll}
        role="group"
        aria-roledescription="carousel"
        aria-label={label}
        className={`-mx-5 flex snap-x snap-mandatory items-start gap-4 overflow-x-auto px-5 pb-4 [scroll-padding-inline:1.25rem] [scrollbar-width:none] md:mx-0 md:grid md:snap-none md:gap-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden ${gridClassName}`}
      >
        {items.map((child, i) => (
          <div key={i} className="w-[84%] max-w-[23rem] shrink-0 snap-start md:w-auto md:max-w-none">
            {child}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-3 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {items.map((_, i) => (
              <span key={i} className={`h-2 rounded-[2px] transition-all duration-300 ${i === index ? "w-7 bg-accent" : "w-3 bg-foreground/20"}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <p className="mr-1 text-xs font-bold text-muted" aria-live="polite">
              {index + 1} / {count}
            </p>
            <button type="button" aria-label={`Previous ${itemLabel}`} disabled={index === 0} onClick={() => go(-1)} className={arrow}>
              <ArrowRight width={16} height={16} className="rotate-180" />
            </button>
            <button type="button" aria-label={`Next ${itemLabel}`} disabled={index === count - 1} onClick={() => go(1)} className={arrow}>
              <ArrowRight width={16} height={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
