import type { Verse } from "@/content/quotes";

/**
 * The readable quote: Devanagari, translation and source. Sits under a
 * section heading. `tone` matches the background it sits on.
 */
export function VerseCaption({
  verse,
  tone = "default",
  align = "left",
}: {
  verse: Verse;
  tone?: "default" | "onDark" | "onAccent";
  align?: "left" | "center";
}) {
  const dark = tone !== "default";
  const body = dark ? "text-white/80" : "text-muted";
  const source = tone === "onAccent" ? "text-white/70" : dark ? "text-white/55" : "text-muted/80";
  const rule = tone === "onAccent" ? "border-white/70" : "border-accent";
  return (
    <figure
      className={`mt-6 max-w-md ${
        align === "center" ? "mx-auto border-t-2 pt-4 text-center" : "border-l-2 pl-4"
      } ${rule}`}
    >
      <blockquote lang="sa" className={`font-sanskrit text-lg leading-snug ${dark ? "text-white" : "text-foreground"}`}>
        {verse.sa}
      </blockquote>
      <figcaption className={`mt-1 text-sm leading-relaxed ${body}`}>
        {verse.en} <span className={source}>· {verse.src}</span>
      </figcaption>
    </figure>
  );
}
