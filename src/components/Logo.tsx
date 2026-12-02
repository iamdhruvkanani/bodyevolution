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
 *  - entrance: bricks slide in, the B fades in, letters rise, a shine sweeps
 *    across (waits for the splash via --logo-delay, see globals.css)
 *  - hover (when wrapped in an element with class "alogo-link"): the bricks
 *    rebuild and the shine sweeps again
 * Colours follow the theme (--logo-ink and --accent), so one component serves
 * light and dark. `id` must be unique per instance on a page.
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
        <g key={i} className="lg-hover-brick" style={{ ["--i" as string]: i }}>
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
        <rect className="lg-shine lg-shine-intro" x="-40" y="-6" width="34" height="44" fill={`url(#${gradId})`} />
        <rect className="lg-shine lg-shine-hover" x="-40" y="-6" width="34" height="44" fill={`url(#${gradId})`} />
      </g>
    </svg>
  );
}
