import Image from "next/image";
import type { CSSProperties } from "react";

/**
 * A photo that drifts inside its frame as you scroll. Put it in a frame that is
 * `relative overflow-clip` (not overflow-hidden: that stops the movement).
 */
export function ParallaxPhoto({ src, alt = "", sizes, position, distance = 34, preload, imageClassName = "", by = "view" }: { src: string; alt?: string; sizes: string; position?: string; distance?: number; preload?: boolean; imageClassName?: string; /** "hero" for the first screen, "view" for anything lower */ by?: "view" | "hero" }) {
  // The photo is taller than its frame by the distance it travels, so no edge ever shows
  return (
    <span className={`absolute inset-x-0 block ${by === "hero" ? "px-hero" : "px-view"}`} style={{ ["--px" as string]: `${distance}px`, top: -distance - 2, bottom: by === "hero" ? -2 : -distance - 2 } as CSSProperties}>
      <Image src={src} alt={alt} fill preload={preload} sizes={sizes} className={`object-cover ${imageClassName}`} style={{ objectPosition: position }} />
    </span>
  );
}
