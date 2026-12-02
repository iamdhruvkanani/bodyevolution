"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import {
  HLOGO_BRICKS,
  HLOGO_MARK,
  HLOGO_TAGLINE,
  HLOGO_VIEWBOX,
  HLOGO_WORDMARK,
} from "@/components/logo-geometry";

/** Every visible piece in solid white: the shine only shows where the logo has ink. */
function MaskShapes() {
  return (
    <>
      {HLOGO_BRICKS.map((b, i) => (
        <rect key={`b${i}`} x={b.x} y={b.y} width={b.w} height={b.h} fill="#fff" />
      ))}
      <path d={HLOGO_MARK} fill="#fff" />
      {HLOGO_WORDMARK.map((d, i) => (
        <path key={`w${i}`} d={d} fill="#fff" />
      ))}
      {HLOGO_TAGLINE.map((d, i) => (
        <path key={`t${i}`} d={d} fill="#fff" />
      ))}
    </>
  );
}

/**
 * One piece of ink: the solid shape (fades in) plus a copy of its outline that
 * traces itself first, so the logo looks written out. `at` = when tracing
 * starts (s, after --logo-delay), `dur` = how long the trace takes.
 */
function Ink({ d, at, dur, kind }: { d: string; at: number; dur: number; kind: "mark" | "letter" | "tag" }) {
  const style = { ["--d" as string]: `${at}s`, ["--dur" as string]: `${dur}s` };
  return (
    <>
      <path className={`lg-ink lg-fill lg-fill--${kind}`} style={style} d={d} />
      <path className={`lg-draw lg-draw--${kind}`} style={style} d={d} pathLength={1} />
    </>
  );
}

/** Length of one full cycle (s), counted from when the writing starts. */
const CYCLE = 8;
/** The logo fades out this long before the next cycle begins. */
const FADE_OUT = 0.7;

/**
 * The Body Evolution logo as inline SVG so its parts can animate. It plays one
 * cycle, then repeats forever (CYCLE seconds):
 *  1. written out: the B, every letter and the tagline trace their outline,
 *     then fill in; the coral bricks build up one by one
 *  2. the bricks do a wave, like reps, and a light sweep crosses the logo
 *  3. it holds for a moment, fades out, and is written out again
 * The first cycle waits for the splash (--logo-delay). Each repeat remounts the
 * SVG so every one-shot CSS animation in globals.css restarts. Reduced-motion
 * users get a still, finished logo. Colours follow the theme (--logo-ink,
 * --accent). `id` must be unique per instance on a page.
 */
export function Logo({
  className = "",
  id = "hl",
  animate = true,
  onDark = false,
}: {
  className?: string;
  id?: string;
  /** false = a still, finished logo (used in the footer) */
  animate?: boolean;
  /** true = white lettering, for use on a dark panel in either theme */
  onDark?: boolean;
}) {
  const label = `${siteConfig.name}: ${siteConfig.tagline}`;
  const maskId = `${id}-mask`;
  const gradId = `${id}-grad`;
  const [cycle, setCycle] = useState(0);
  const [out, setOut] = useState(false);

  useEffect(() => {
    if (!animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // First cycle starts after the splash; later cycles start immediately.
    const delay =
      cycle === 0
        ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--logo-delay")) || 0
        : 0;
    const fade = setTimeout(() => setOut(true), (delay + CYCLE - FADE_OUT) * 1000);
    const next = setTimeout(() => {
      setOut(false);
      setCycle((c) => c + 1);
    }, (delay + CYCLE) * 1000);
    return () => {
      clearTimeout(fade);
      clearTimeout(next);
    };
  }, [cycle, animate]);

  return (
    <svg
      key={cycle}
      className={`alogo ${out ? "alogo--out" : ""} ${animate ? "" : "alogo--still"} ${className}`}
      style={{ ...(cycle > 0 ? { ["--logo-delay" as string]: "0s" } : {}), ...(onDark ? { ["--logo-ink" as string]: "#ffffff" } : {}) } as React.CSSProperties}
      viewBox={HLOGO_VIEWBOX}
      role="img"
      aria-label={label}
      focusable="false"
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="180.86" height="30.82">
          <MaskShapes />
        </mask>
        <linearGradient id={gradId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {HLOGO_BRICKS.map((b, i) => (
        <g key={i} className="lg-wave" style={{ ["--i" as string]: i }}>
          <rect className="lg-brick" style={{ ["--i" as string]: i }} x={b.x} y={b.y} width={b.w} height={b.h} />
        </g>
      ))}

      <Ink kind="mark" d={HLOGO_MARK} at={0} dur={0.9} />
      {HLOGO_WORDMARK.map((d, i) => (
        <Ink key={i} kind="letter" d={d} at={0.8 + i * 0.07} dur={0.6} />
      ))}
      {HLOGO_TAGLINE.map((d, i) => (
        <Ink key={i} kind="tag" d={d} at={1.9 + i * 0.03} dur={0.45} />
      ))}

      <g mask={`url(#${maskId})`}>
        <rect className="lg-shine" x="-40" y="-6" width="34" height="44" fill={`url(#${gradId})`} />
      </g>
    </svg>
  );
}
