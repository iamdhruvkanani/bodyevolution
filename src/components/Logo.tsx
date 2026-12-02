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

/**
 * The Body Evolution logo as inline SVG so its parts can animate:
 *  - entrance (after the splash, see --logo-delay): it is written out. The
 *    B, every letter and the tagline trace their outline, then fill in, and
 *    the coral bricks build up one by one
 *  - then it keeps going on a 4s loop: the bricks do a wave, like reps, and
 *    a light sweep crosses the logo. Reduced-motion users get a still logo.
 * Colours follow the theme (--logo-ink, --accent). `id` must be unique per
 * instance on a page.
 */
export function Logo({ className = "", id = "hl" }: { className?: string; id?: string }) {
  const label = `${siteConfig.name}: ${siteConfig.tagline}`;
  const maskId = `${id}-mask`;
  const gradId = `${id}-grad`;

  return (
    <svg className={`alogo ${className}`} viewBox={HLOGO_VIEWBOX} role="img" aria-label={label} focusable="false">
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
