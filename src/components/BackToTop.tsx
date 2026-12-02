"use client";

import { ArrowUp } from "@/components/ui/Icons";

/** Scrolls smoothly to the top (instantly for reduced motion). */
export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      className="group inline-flex min-h-11 items-center gap-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white"
    >
      Back to top
      <span className="grid size-8 place-items-center rounded-[3px] border border-white/25 transition-colors group-hover:border-accent group-hover:bg-accent">
        <ArrowUp width={15} height={15} />
      </span>
    </button>
  );
}
