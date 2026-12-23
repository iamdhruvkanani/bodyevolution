import type { CSSProperties } from "react";

/**
 * One Sanskrit verse, large and faint, behind a section. It is background only:
 * no translation, not selectable, and hidden from screen readers. The text is
 * drawn by CSS from a data attribute (see .verse-ghost in globals.css).
 *
 * Put it first inside a `relative overflow-hidden` section and place it with
 * `className` (for example "bottom-4 left-0"). Give it clear space: it should
 * not run behind small text.
 */
export function VerseGhost({ verse, tone = "default", className = "", size }: { verse: string; tone?: "default" | "onDark" | "onAccent"; className?: string; /** e.g. "7rem"; scales with the screen by default */ size?: string }) {
  return (
    <div
      aria-hidden="true"
      data-t={verse}
      data-tone={tone}
      className={`verse-ghost pointer-events-none absolute select-none ${className}`}
      style={size ? ({ ["--vg-size" as string]: size } as CSSProperties) : undefined}
    />
  );
}
