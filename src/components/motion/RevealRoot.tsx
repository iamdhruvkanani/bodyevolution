"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Runs the scroll reveals for the whole site. Any element can take part:
 *   data-reveal="up"     rises and fades in
 *   data-reveal="wipe"   photos: uncovered from left to right
 *   data-reveal="words"  headings: see RiseText
 *   data-reveal="play"   starts the animations inside it (see motion.css)
 * and may add style={{ "--i": n }} to go n-th in a row.
 *
 * Content is visible by default. Only what is still below the screen when the
 * page opens is hidden and then revealed, so nothing can get stuck invisible.
 */
export function RevealRoot() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-state", "in");
          io.unobserve(e.target);
        }
      },
      // The endless top margin also reveals what a jump down the page skipped over
      { rootMargin: "1000000px 0px -12% 0px" },
    );
    for (const el of document.querySelectorAll("[data-reveal]:not([data-state])")) {
      const below = el.getBoundingClientRect().top > window.innerHeight * 0.88;
      el.setAttribute("data-state", below ? "wait" : "in");
      if (below) io.observe(el);
    }
    return () => {
      io.disconnect();
      // Never leave anything hidden behind when the page changes
      document.querySelectorAll('[data-state="wait"]').forEach((el) => el.removeAttribute("data-state"));
    };
  }, [path]);
  return null;
}
