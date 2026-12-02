import type { ReactNode } from "react";
import type { Verse } from "@/content/quotes";
import { VerseWhisper } from "@/components/ui/VerseWhisper";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  invert = false,
  verse,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: string;
  align?: "left" | "center";
  /** true on navy backgrounds */
  invert?: boolean;
  /** Tier 2 quote: a one-line whisper next to the label (from content/quotes.ts `whispers`) */
  verse?: Verse | null;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <div className={`relative flex flex-wrap items-center gap-x-3 gap-y-1 ${align === "center" ? "justify-center" : ""}`}>
        <p className={`eyebrow ${invert ? "!text-[#ef7873]" : ""}`}>{eyebrow}</p>
        {verse && (
          <>
            <i aria-hidden="true" className={`hidden h-3 w-px sm:block ${invert ? "bg-white/30" : "bg-line-strong"}`} />
            <VerseWhisper verse={verse} invert={invert} />
          </>
        )}
      </div>
      <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{title}</h2>
      {intro && (
        <p className={`mt-4 text-base leading-relaxed md:text-lg ${invert ? "text-white/70" : "text-muted"}`}>{intro}</p>
      )}
    </div>
  );
}
