"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Verse } from "@/content/quotes";
import { Bricks } from "@/components/ui/Bricks";
import { VerseBackdrop } from "@/components/ui/VerseBackdrop";
import { Plus } from "@/components/ui/Icons";

type Tone = "surface" | "panel" | "accent";

/** Splits `sa` into words; a word containing a `key` piece gets that piece highlighted. */
function Words({ verse }: { verse: Verse }) {
  const keys = verse.key?.split(" ") ?? [];
  const words = verse.sa.split(" ");
  return (
    <>
      {words.map((w, i) => {
        const k = keys.find((x) => w.includes(x));
        const at = k ? w.indexOf(k) : -1;
        return (
          <span key={i}>
            <span className="vw" style={{ ["--w" as string]: i } as CSSProperties}>
              {k ? (
                <>
                  {w.slice(0, at)}
                  <span className="vs-key">{k}</span>
                  {w.slice(at + k.length)}
                </>
              ) : (
                w
              )}
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </>
  );
}

const tones: Record<Tone, { en: string; src: string; btn: string; note: string; iast: string }> = {
  surface: {
    en: "text-foreground/80",
    src: "text-accent-text",
    btn: "border-line-strong text-foreground hover:border-accent",
    note: "text-muted",
    iast: "text-foreground/70",
  },
  panel: {
    en: "text-white/80",
    src: "text-[#ef7873]",
    btn: "border-white/25 text-white hover:border-[#ef7873]",
    note: "text-white/65",
    iast: "text-white/70",
  },
  accent: {
    en: "text-white/90",
    src: "text-white/80",
    btn: "border-white/50 text-white hover:border-white",
    note: "text-white/85",
    iast: "text-white/85",
  },
};

/**
 * Tier 1: a big verse that is written in word by word when it scrolls into
 * view, with the translation and source fading in after, and a "Meaning" tap
 * for the transliteration and a note on why it fits.
 *
 * variant "band"   = a full-width section (with a faint verse texture at the edges)
 * variant "inline" = just the verse block, for use inside another section
 */
export function VerseStatement({
  verse,
  tone = "surface",
  variant = "band",
}: {
  verse: Verse;
  tone?: Tone;
  variant?: "band" | "inline";
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const t = tones[tone];
  const count = verse.sa.split(" ").length;
  const afterWords = `${(count * 0.2 + 0.55).toFixed(2)}s`;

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
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const big = variant === "band";
  const body = (
    <figure
      ref={ref}
      data-in={inView}
      data-tone={tone}
      className="vs mx-auto text-center"
      style={{ ["--after" as string]: afterWords } as CSSProperties}
    >
      <blockquote
        lang="sa"
        style={big ? ({ ["--px" as string]: "26px" } as CSSProperties) : undefined}
        className={`${big ? "px-view " : ""}mx-auto font-sanskrit ${
          big ? "max-w-5xl text-[clamp(2.1rem,6vw,4.5rem)] leading-[1.3]" : "max-w-2xl text-[clamp(1.75rem,4.4vw,2.75rem)] leading-[1.3]"
        }`}
      >
        <Words verse={verse} />
      </blockquote>

      <figcaption className="vs-fade" style={{ ["--d" as string]: "0s" } as CSSProperties}>
        {/* Inner wrapper: the fade-in animation sits on figcaption, so the parallax needs its own element */}
        <div className={big ? "px-view" : ""} style={{ ["--px" as string]: "14px" } as CSSProperties}>
        <p className={`mx-auto mt-6 max-w-xl ${big ? "text-lg md:text-xl" : "text-base md:text-lg"} leading-relaxed ${t.en}`}>{verse.en}</p>
        <p className={`mt-3 text-xs font-bold uppercase tracking-[0.18em] ${t.src}`}>{verse.src}</p>
        </div>
      </figcaption>

      {(verse.iast || verse.note) && (
        <details className="vs-fade group mt-7" style={{ ["--d" as string]: "0.25s" } as CSSProperties}>
          <summary
            className={`inline-flex min-h-10 list-none items-center gap-2 rounded-[3px] border px-4 text-[0.72rem] font-extrabold uppercase tracking-[0.12em] transition-colors [&::-webkit-details-marker]:hidden ${t.btn}`}
          >
            Meaning
            <Plus width={14} height={14} className="transition-transform group-open:rotate-45" />
          </summary>
          <div className="mx-auto mt-5 max-w-lg">
            {verse.iast && <p className={`font-sanskrit text-lg italic ${t.iast}`}>{verse.iast}</p>}
            {verse.note && <p className={`mt-3 text-sm leading-relaxed ${t.note}`}>{verse.note}</p>}
          </div>
        </details>
      )}
    </figure>
  );

  if (!big) return body;

  return (
    <section
      className={`relative overflow-clip py-20 md:py-28 ${tone === "panel" ? "bg-panel text-white" : "bg-surface text-foreground"}`}
    >
      <VerseBackdrop verse={verse.sa} focus="edges" tone={tone === "panel" ? "onDark" : "default"} rows={20} parallax />
      <div className="container-page relative">
        <div className="px-view mb-8 flex justify-center" style={{ ["--px" as string]: "14px" } as CSSProperties}>
          <Bricks />
        </div>
        {body}
      </div>
    </section>
  );
}
