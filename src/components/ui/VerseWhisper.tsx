"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Verse } from "@/content/quotes";

/**
 * Tier 2: a single quiet line of Sanskrit next to a section label. Hover (mouse)
 * or tap/click/Enter shows the translation, source and transliteration in a
 * small card. Click again, press Escape or tap elsewhere to close it.
 *
 * The card is positioned against the nearest positioned ancestor (the heading
 * row in SectionHeading), not against the button. That keeps it inside the
 * row's width, so on a phone it can never run off the edge of the screen.
 */
export function VerseWhisper({ verse, invert = false }: { verse: Verse; invert?: boolean }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const cardId = useId();
  const open = hover || pinned;

  useEffect(() => {
    if (!pinned) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setPinned(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPinned(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned]);

  return (
    <span
      ref={ref}
      className="inline-flex"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={cardId}
        onClick={() => setPinned((p) => !p)}
        className={`text-left font-sanskrit text-[0.95rem] leading-snug underline decoration-dotted decoration-1 underline-offset-[6px] transition-colors ${
          invert ? "text-white/70 hover:text-white" : "text-foreground/70 hover:text-foreground"
        }`}
      >
        <span lang="sa">{verse.sa}</span>
        <span className="sr-only"> (show translation)</span>
      </button>

      {open && (
        <span
          id={cardId}
          role="note"
          className="animate-pop-in absolute left-0 top-full z-30 mt-3 block w-[min(22rem,100%)] rounded-xl border border-line-strong bg-background p-4 text-left text-foreground shadow-[0_20px_40px_-16px_rgb(7_28_55/0.4)]"
        >
          <span className="block text-sm leading-relaxed">{verse.en}</span>
          <span className="mt-2 block text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-accent-text">{verse.src}</span>
          {verse.iast && <span className="mt-2 block font-sanskrit text-sm italic text-muted">{verse.iast}</span>}
        </span>
      )}
    </span>
  );
}
