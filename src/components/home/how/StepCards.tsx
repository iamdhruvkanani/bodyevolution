"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { StepArt } from "@/components/home/how/StepArt";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { howSteps } from "@/content/how-it-works";
import "./how.css";

/**
 * The four steps. A swipe row on phones, a 2 x 2 grid on tablets and a single
 * row of four on desktop, joined by coral brick connectors. The drawn details
 * inside each card play once when the section scrolls into view.
 */
export function StepCards() {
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
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-in={inView} className="hiw mt-12">
      <SwipeRow label="How it works, in four steps" itemLabel="step" gridClassName="md:grid-cols-2 md:items-stretch lg:grid-cols-4">
        {howSteps.map((s, i) => (
          <article
            key={s.title}
            className="hiw-rise relative flex h-full flex-col rounded-2xl border border-line bg-card p-5 shadow-card md:p-6"
            style={{ ["--i" as string]: i } as CSSProperties}
          >
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-[3px] bg-accent font-display text-base font-extrabold text-white">{i + 1}</span>
              <span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-muted">Step {i + 1}</span>
            </div>

            <div className="mt-5">
              <StepArt kind={s.art} />
            </div>

            <h3 className="mt-6 font-display text-xl font-extrabold leading-tight tracking-tight">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>

            {/* Brick connector to the next step (desktop row only) */}
            {i < howSteps.length - 1 && (
              <span
                aria-hidden="true"
                className="hiw-link absolute -right-6 top-[2.1rem] hidden h-[3px] w-6 bg-accent lg:block"
                style={{ ["--i" as string]: i } as CSSProperties}
              />
            )}
          </article>
        ))}
      </SwipeRow>
    </div>
  );
}
