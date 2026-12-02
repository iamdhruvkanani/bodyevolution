import type { CSSProperties } from "react";

/**
 * A Sanskrit verse as quiet background texture: small type repeated in
 * staggered rows (like the logo's bricks) that drift very slowly. Purely
 * decorative. The repeated text is CSS-generated from a data attribute (see
 * .verse-row in globals.css), so it is not real page text: screen readers and
 * search engines see nothing, and it cannot be selected. Always pair it with a
 * readable caption (verse + translation) in front.
 *
 * Put it inside a `relative overflow-hidden` section, behind the content.
 * `focus` is where the texture is strongest ("edges" = both sides, clear middle).
 */
export function VerseBackdrop({
  verse,
  rows = 14,
  focus = "right",
  tone = "default",
}: {
  verse: string;
  rows?: number;
  focus?: "left" | "center" | "right" | "edges";
  /** default = on the page background; onDark = on a navy panel; onAccent = on a coral block */
  tone?: "default" | "onDark" | "onAccent";
}) {
  const at = focus === "left" ? "15%" : focus === "right" ? "85%" : "50%";
  // "edges" keeps the middle clear (for a big centred verse) and shows the texture to the sides
  const mask =
    focus === "edges"
      ? "radial-gradient(ellipse 60% 100% at 50% 50%, transparent 0%, transparent 55%, #000 100%)"
      : `radial-gradient(ellipse 75% 95% at ${at} 50%, #000 0%, transparent 78%)`;
  return (
    <div
      aria-hidden="true"
      className={`verse-backdrop ${tone === "onDark" ? "verse-backdrop--on-dark" : tone === "onAccent" ? "verse-backdrop--on-accent" : ""} pointer-events-none absolute inset-0 select-none overflow-hidden`}
      style={{ ["--verse-mask" as string]: mask } as CSSProperties}
    >
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          data-t={verse}
          className={`verse-row ${i % 2 ? "verse-row--rev" : ""}`}
          style={{ ["--i" as string]: i } as CSSProperties}
        />
      ))}
    </div>
  );
}
