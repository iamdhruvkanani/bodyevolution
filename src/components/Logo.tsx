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
 * The Body Evolution logo as inline SVG so its parts can animate:
 *  - entrance (after the splash, see --logo-delay): bricks slide in, the B
 *    fades in, letters rise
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

      <path className="lg-ink lg-mark" d={HLOGO_MARK} />
      {HLOGO_WORDMARK.map((d, i) => (
        <path key={i} className="lg-ink lg-letter" style={{ ["--i" as string]: i }} d={d} />
      ))}
      {HLOGO_TAGLINE.map((d, i) => (
        <path key={i} className="lg-ink lg-tag" style={{ ["--i" as string]: i }} d={d} />
      ))}

      <g mask={`url(#${maskId})`}>
        <rect className="lg-shine" x="-40" y="-6" width="34" height="44" fill={`url(#${gradId})`} />
      </g>
    </svg>
  );
}
