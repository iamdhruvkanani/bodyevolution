"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HLOGO_BRICKS, HLOGO_MARK } from "@/components/logo-geometry";
import "./cta.css";

/** The brand mark (B + bricks) as large, quiet artwork behind the closing block. Decorative. */
export function CtaArt({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-in={inView} aria-hidden="true" className={`cta-art pointer-events-none ${className}`}>
      <svg viewBox="-1 -1 32.8 32.8" className="h-full w-full">
        <path d={HLOGO_MARK} pathLength={1} className="ca-outline" fill="rgb(255 255 255 / 0.07)" stroke="rgb(255 255 255 / 0.45)" strokeWidth="0.3" strokeLinejoin="round" />
        {HLOGO_BRICKS.map((b, i) => (
          <rect key={i} className="ca-brick" style={{ ["--i" as string]: i } as CSSProperties} x={b.x} y={b.y} width={b.w} height={b.h} fill="rgb(255 255 255 / 0.32)" />
        ))}
      </svg>
    </div>
  );
}
