import type { ReactNode } from "react";
import type { Verse } from "@/content/quotes";
import { VerseBackdrop } from "@/components/ui/VerseBackdrop";

/**
 * Standard page section: spacing, optional anchor id, and (when a verse is
 * given) the verse texture behind the content. The readable caption is added
 * by <SectionHeading verse={...}> or <VerseCaption>.
 *
 * Pass `verse={quotes.something}`; null or undefined means no texture.
 */
export function Section({
  id,
  verse,
  focus = "right",
  tone = "default",
  className = "py-16 md:py-24",
  containerClassName = "",
  children,
}: {
  id?: string;
  verse?: Verse | null;
  focus?: "left" | "center" | "right";
  tone?: "default" | "onDark" | "onAccent";
  className?: string;
  containerClassName?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`relative overflow-hidden ${id ? "scroll-mt-20" : ""} ${className}`}>
      {verse && <VerseBackdrop verse={verse.sa} focus={focus} tone={tone} />}
      <div className={`container-page relative ${containerClassName}`}>{children}</div>
    </section>
  );
}
