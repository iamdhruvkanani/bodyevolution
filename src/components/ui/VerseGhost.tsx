import type { CSSProperties } from "react";

/**
 * One Sanskrit verse, large and faint, behind a section. It is background only:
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
export function VerseGhost({ verse, tone = "default", className = "", size, drift = 70 }: { verse: string; tone?: "default" | "onDark" | "onAccent"; className?: string; /** e.g. "7rem"; scales with the screen by default */ size?: string; /** How far it slides, in px each way */ drift?: number }) {
  return (
    <div
      aria-hidden="true"
      data-tone={tone}
      className={`verse-ghost pointer-events-none absolute select-none ${className}`}
      style={size ? ({ ["--vg-size" as string]: size } as CSSProperties) : undefined}
    >
      <span data-t={verse} className="px-drift block" style={{ ["--px" as string]: `${drift}px` } as CSSProperties} />
    </div>
  );
}
