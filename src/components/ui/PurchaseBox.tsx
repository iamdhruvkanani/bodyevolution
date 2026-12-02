"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { ArrowRight } from "@/components/ui/Icons";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * The buy box shared by plan and program pages: price, saving, an optional
 * choice (`children`), the buy button, reassurances, and on phones a slim price
 * bar that appears once the real box has scrolled out of view.
 * Buying is wired in Phase 1: for now `href` leads to the cart placeholder.
 */
export function PurchaseBox({
  price,
  was,
  weeks,
  buyLabel,
  href,
  bullets,
  caution,
  children,
  after,
}: {
  price: number;
  was: number;
  weeks: number;
  buyLabel: string;
  href: string;
  bullets: { Icon: ComponentType<{ width?: number; height?: number; className?: string }>; text: string }[];
  caution?: string;
  /** Shown between the price and the buy button (e.g. a food-style choice) */
  children?: ReactNode;
  /** Shown under the reassurances */
  after?: ReactNode;
}) {
  const [barOn, setBarOn] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const save = Math.round(((was - price) / was) * 100);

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
          <span className="font-display text-5xl font-extrabold leading-none">{rupee(price)}</span>
          <span className="text-base text-muted line-through">{rupee(was)}</span>
        </p>
        <p className="mt-2 text-xs font-extrabold uppercase tracking-[0.12em] text-accent-text">
          Save {save}% <span className="font-semibold normal-case tracking-normal text-muted">· about {rupee(Math.round(price / weeks))} a week</span>
        </p>

        {children}

        <Link href={href} className="btn-brick mt-6 !min-h-14 w-full">
          {buyLabel} <ArrowRight width={16} height={16} />
        </Link>
        <Link href="/book-consultation" className="mt-2 flex min-h-11 items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-foreground/80 transition-colors hover:text-accent-text">
          Ask a coach first <ArrowRight width={14} height={14} />
        </Link>

        <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
          {bullets.map(({ Icon, text }) => (
            <li key={text} className="flex items-center gap-2.5">
              <Icon width={16} height={16} className="shrink-0 text-accent" />
              {text}
            </li>
          ))}
        </ul>
        {after}
        {caution && <p className="mt-5 rounded-[3px] bg-accent/10 p-3 text-xs leading-relaxed text-foreground/80">{caution}</p>}
      </div>

      <div
        aria-hidden={!barOn}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 px-5 py-3 backdrop-blur transition-transform duration-300 lg:hidden ${barOn ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto flex max-w-md items-center justify-between gap-4">
          <p className="leading-tight">
            <span className="block font-display text-2xl font-extrabold">{rupee(price)}</span>
            <span className="block text-xs text-muted line-through">{rupee(was)}</span>
          </p>
          <Link href={href} tabIndex={barOn ? 0 : -1} className="btn-brick !min-h-12 flex-1 !px-4">
            {buyLabel} <ArrowRight width={15} height={15} />
          </Link>
        </div>
      </div>
    </>
  );
}
