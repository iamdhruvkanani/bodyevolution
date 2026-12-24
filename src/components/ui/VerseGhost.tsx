import type { CSSProperties } from "react";
import { verses, type VersePlace } from "@/content/verses";

/**
 * The Sanskrit verse for one place, large and faint, behind a section. Which verse
 * goes where: src/content/verses.ts, or the admin. It is background only:
 * no translation, not selectable, and hidden from screen readers. The text is
 * drawn by CSS from a data attribute (see .verse-ghost in globals.css).
 *
 * It slides slowly sideways as you scroll (see parallax.css).
 *
 * Put it first inside a `relative overflow-clip` section (overflow-hidden would
 * stop the movement) and place it with
 * `className` (for example "bottom-4 left-0"). Give it clear space: it should
 * not run behind small text.
 */
export function VerseGhost({ at, tone = "default", className = "", size, drift = 70 }: { at: VersePlace; tone?: "default" | "onDark" | "onAccent"; className?: string; /** e.g. "7rem"; scales with the screen by default */ size?: string; /** How far it slides, in px each way */ drift?: number }) {
  const { sa, show, strength } = verses[at];
  if (!show || !sa.trim()) return null;
  return (
    <div
      aria-hidden="true"
      data-strength={strength}
      data-tone={tone}
      className={`verse-ghost pointer-events-none absolute select-none ${className}`}
      style={size ? ({ ["--vg-size" as string]: size } as CSSProperties) : undefined}
    >
      <span data-t={sa} className="px-drift block" style={{ ["--px" as string]: `${drift}px` } as CSSProperties} />
    </div>
  );
}
