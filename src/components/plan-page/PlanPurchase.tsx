"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Download, Lock } from "@/components/ui/Icons";
import { DietMark } from "@/components/home/plans/DietMark";
import { saving, type Plan } from "@/content/plans";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * The buy box (sticks beside the page on desktop) and, on phones, a slim price
 * bar that appears once the real buy box has scrolled out of view.
 * Buying is wired in Phase 1: for now the button leads to the cart placeholder.
 */
export function PlanPurchase({ plan, caution }: { plan: Plan; caution?: string }) {
  const [diet, setDiet] = useState(plan.diet[0]);
  const [barOn, setBarOn] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const href = `/cart?plan=${plan.id}&diet=${diet}`;

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div ref={boxRef} className="rounded-2xl border border-line bg-card p-6 shadow-card lg:sticky lg:top-28">
        <p className="flex items-baseline gap-3">
          <span className="font-display text-5xl font-extrabold leading-none">{rupee(plan.price)}</span>
          <span className="text-base text-muted line-through">{rupee(plan.was)}</span>
        </p>
        <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] text-accent-text">
          Save {saving(plan)}% <span className="font-semibold normal-case tracking-normal text-muted">· about {rupee(Math.round(plan.price / plan.weeks))} a week</span>
        </p>

        {plan.diet.length > 1 && (
          <div className="mt-6">
            <p id="diet-choice" className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">Food style</p>
            <div role="radiogroup" aria-labelledby="diet-choice" className="mt-2 grid grid-cols-2 gap-2">
              {plan.diet.map((d) => (
                <button key={d} type="button" role="radio" aria-checked={diet === d} onClick={() => setDiet(d)} className="chip !min-h-12 justify-center aria-checked:!border-accent aria-checked:!bg-accent aria-checked:!text-white">
                  <DietMark kind={d} decorative />
                  {d === "veg" ? "Veg" : "Non-veg"}
                </button>
              ))}
            </div>
          </div>
        )}

        <Link href={href} className="btn-brick mt-6 !min-h-14 w-full">
          Buy this plan <ArrowRight width={16} height={16} />
        </Link>
        <Link href="/book-consultation" className="mt-2 flex min-h-11 items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-foreground/80 transition-colors hover:text-accent-text">
          Ask a coach first <ArrowRight width={14} height={14} />
        </Link>

        <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
          <li className="flex items-center gap-2.5"><Check width={16} height={16} className="shrink-0 text-accent" />Instant access after payment</li>
          <li className="flex items-center gap-2.5"><Download width={16} height={16} className="shrink-0 text-accent" />Read online or download the PDF</li>
          <li className="flex items-center gap-2.5"><Lock width={16} height={16} className="shrink-0 text-accent" />Secure Razorpay checkout</li>
        </ul>
        {caution && <p className="mt-5 rounded-[3px] bg-accent/10 p-3 text-xs leading-relaxed text-foreground/80">{caution}</p>}
      </div>

      {/* Phone bar */}
      <div
        aria-hidden={!barOn}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 px-5 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${barOn ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto flex max-w-md items-center justify-between gap-4">
          <p className="leading-tight">
            <span className="block font-display text-2xl font-extrabold">{rupee(plan.price)}</span>
            <span className="block text-xs text-muted line-through">{rupee(plan.was)}</span>
          </p>
          <Link href={href} tabIndex={barOn ? 0 : -1} className="btn-brick !min-h-12 flex-1 !px-4">
            Buy this plan <ArrowRight width={15} height={15} />
          </Link>
        </div>
      </div>
    </>
  );
}
