"use client";

import { useState } from "react";
import {
  BRICKS,
  LOGO_VIEWBOX,
  MARK_CENTER,
  MARK_PATH,
  TAGLINE_DASHES,
  TAGLINE_LETTERS,
  WORDMARK,
} from "./logo-paths";

const STORAGE_KEY = "be-splash-seen";

/** Fixed (not random) so server and client markup always match. */
const PARTICLES = [
  { left: 8, size: 3, delay: 0.2, dur: 3.6 },
  { left: 21, size: 2, delay: 0.9, dur: 4.0 },
  { left: 34, size: 4, delay: 0.5, dur: 3.8 },
  { left: 48, size: 2, delay: 1.2, dur: 4.2 },
  { left: 62, size: 3, delay: 0.3, dur: 3.7 },
  { left: 76, size: 2, delay: 1.0, dur: 4.0 },
  { left: 90, size: 4, delay: 0.6, dur: 3.9 },
];

const STRIPES = 6;

// Bricks build the "E" row by row: top to bottom, left to right.
const BRICKS_ORDERED = [...BRICKS].sort((a, b) => a.y - b.y || a.x - b.x);

/** Marks the splash as seen for this browser tab/session. */
function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {}
  document.documentElement.dataset.splash = "done";
}

/** Every visible piece of the logo in solid white, used as the shine mask. */
function LogoMaskShapes() {
  return (
    <>
      {BRICKS.map((b, i) => (
        <rect key={`b${i}`} x={b.x} y={b.y} width={b.w} height={b.h} fill="#fff" />
      ))}
      <path d={MARK_PATH} fill="#fff" />
      {WORDMARK.map((d, i) => (
        <path key={`w${i}`} d={d} fill="#fff" />
      ))}
      {TAGLINE_DASHES.map((d, i) => (
        <path key={`d${i}`} d={d} fill="#fff" />
      ))}
      {TAGLINE_LETTERS.map((d, i) => (
        <path key={`t${i}`} d={d} fill="#fff" />
      ))}
    </>
  );
}

/**
 * Logo reveal splash. Colours come from CSS variables (see globals.css) so it
 * follows the light/dark theme. Timing is pure CSS, so it plays and exits even
 * if JavaScript is slow; JS only handles "tap to skip" and the once-per-session
 * memory.
 */
export function Splash() {
  const [skipped, setSkipped] = useState(false);
  const [gone, setGone] = useState(false);

  if (gone) return null;

  function skip() {
    if (skipped) return;
    // Page content stops waiting for the splash as soon as it is skipped.
    // (The splash itself fades out, then onAnimationEnd marks it as seen.)
    document.documentElement.style.setProperty("--splash-offset", "0s");
    document.documentElement.style.setProperty("--logo-delay", "0s");
    setSkipped(true);
  }

  return (
    <div
      className={`splash${skipped ? " splash--skipped" : ""}`}
      aria-hidden="true"
      onClick={skip}
      onAnimationEnd={(e) => {
        if (
          e.target === e.currentTarget &&
          (e.animationName === "splash-exit" || e.animationName === "splash-skip")
        ) {
          markSeen();
          setGone(true);
        }
      }}
    >
      {/* Solid bars that slide away like bricks at the end, revealing the page */}
      <div className="splash__stripes">
        {Array.from({ length: STRIPES }, (_, i) => (
          <div
            key={i}
            className="splash__stripe"
            style={{ ["--i" as string]: i }}
          />
        ))}
      </div>

      <div className="splash__stage">
      <div className="splash__glow" />

      <div className="splash__particles">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }}
          />
        ))}
      </div>

      <svg
        className="splash__logo"
        viewBox={LOGO_VIEWBOX}
        role="presentation"
        focusable="false"
      >
        <defs>
          {/* Shine only shows where the logo has ink */}
          <mask
            id="be-shine-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="790.6"
            height="359.23"
          >
            <LogoMaskShapes />
          </mask>
          <linearGradient id="be-shine-grad" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          {/* Wordmark letters rise from behind this invisible line */}
          <clipPath id="be-word-clip">
            <rect x="-20" y="236" width="830" height="84" />
          </clipPath>
        </defs>

        {/* Rings expanding when the E locks into the B */}
        <circle
          className="sp-ring"
          cx={MARK_CENTER.x}
          cy={MARK_CENTER.y}
          r="60"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          className="sp-ring sp-ring--2"
          cx={MARK_CENTER.x}
          cy={MARK_CENTER.y}
          r="60"
          vectorEffect="non-scaling-stroke"
        />

        {/* The B: outline draws itself, then fills */}
        <path
          className="sp-mark-stroke"
          d={MARK_PATH}
          pathLength={1}
          vectorEffect="non-scaling-stroke"
        />
        <path className="sp-mark-fill" d={MARK_PATH} />

        {/* The E: bricks slide in and lock into place */}
        {BRICKS_ORDERED.map((b, i) => (
          <rect
            key={i}
            className="sp-brick"
            style={{ ["--i" as string]: i }}
            x={b.x}
            y={b.y}
            width={b.w}
            height={b.h}
          />
        ))}

        {/* Wordmark */}
        <g clipPath="url(#be-word-clip)">
          {WORDMARK.map((d, i) => (
            <path
              key={i}
              className="sp-letter"
              style={{ ["--i" as string]: i }}
              d={d}
            />
          ))}
        </g>

        {/* Tagline */}
        {TAGLINE_DASHES.map((d, i) => (
          <path
            key={i}
            className={`sp-dash ${i === 0 ? "sp-dash--l" : "sp-dash--r"}`}
            d={d}
          />
        ))}
        {TAGLINE_LETTERS.map((d, i) => (
          <path
            key={i}
            className="sp-tag"
            style={{ ["--i" as string]: i }}
            d={d}
          />
        ))}

        {/* Light sweep across the finished logo */}
        <g mask="url(#be-shine-mask)">
          <rect
            className="sp-shine"
            x="-160"
            y="-40"
            width="140"
            height="440"
            fill="url(#be-shine-grad)"
          />
        </g>
      </svg>

      <div className="splash__progress">
        <span className="splash__count" />
        <span className="splash__bar" />
        <span className="splash__skip">Tap to skip</span>
      </div>
      </div>
    </div>
  );
}
