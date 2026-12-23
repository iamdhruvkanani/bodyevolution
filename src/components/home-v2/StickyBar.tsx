"use client";

import Link from "@/i18n/Link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Phone } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";

/** Phones only: the main action stays in reach after the opening, and steps aside once the closing block is on screen. */
export function StickyBar() {
  const mark = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  const { whatsapp } = siteConfig;

  useEffect(() => {
    const start = mark.current;
    const end = document.querySelector("[data-consult-cta]");
    if (!start || !end) return;
    let pastStart = false;
    let reachedEnd = false;
    // The endless top margin counts everything above the screen as "seen", so
    // jumping straight to the top or bottom of the page is noticed too.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.target === start) pastStart = e.isIntersecting;
          else reachedEnd = e.isIntersecting;
        }
        setOn(pastStart && !reachedEnd);
      },
      { rootMargin: "1000000px 0px 0px 0px" },
    );
    io.observe(start);
    io.observe(end);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <span ref={mark} aria-hidden="true" className="block h-px" />
      <div inert={!on} className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 lg:hidden ${on ? "" : "translate-y-full"}`}>
        <div className="mx-auto flex max-w-md gap-2.5">
          <Link href="/book-consultation" className="btn-brick !min-h-12 flex-1">Book a consultation <ArrowRight width={15} height={15} /></Link>
          {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-brick btn-brick--outline !min-h-12"><Phone width={16} height={16} /> WhatsApp</a>}
        </div>
      </div>
    </>
  );
}
