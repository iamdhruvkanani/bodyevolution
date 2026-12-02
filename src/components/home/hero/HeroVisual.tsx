import Image from "next/image";
import type { CSSProperties } from "react";
import { HLOGO_BRICKS, HLOGO_MARK } from "@/components/logo-geometry";
import { Play } from "@/components/ui/Icons";
import { hero } from "@/content/hero";

const px = (v: number): CSSProperties => ({ ["--px" as string]: `${v}px` }) as CSSProperties;
const delay = (d: number): CSSProperties => ({ ["--d" as string]: `${d}s` }) as CSSProperties;

/** The brand mark (B + bricks) drawn large as artwork: used until a real photo is set in content/hero.ts */
function BrandArt() {
  return (
    <div className="px-hero absolute inset-0" style={px(70)}>
    <svg
      viewBox="-1 -1 32.8 32.8"
      className="hero-mark absolute left-1/2 top-1/2 w-[64%] -translate-x-1/2 -translate-y-1/2"
      aria-hidden="true"
    >
      <path d={HLOGO_MARK} pathLength={1} className="hm-outline" fill="rgb(255 255 255 / 0.05)" stroke="rgb(255 255 255 / 0.35)" strokeWidth="0.35" strokeLinejoin="round" />
      {HLOGO_BRICKS.map((b, i) => (
        <rect key={i} className="hm-brick" style={{ ["--i" as string]: i } as CSSProperties} x={b.x} y={b.y} width={b.w} height={b.h} fill="#db4642" />
      ))}
    </svg>
    </div>
  );
}

/** A decorative "what the client sees" composition. Labelled as an example. */
export function HeroVisual() {
  const { workout, checkin, streak } = hero.preview;
  const [done, total] = workout.dayOf;

  return (
    <div className="relative mx-auto w-full max-w-[26rem] py-7 lg:max-w-none" aria-hidden="true">
      {/* Panel */}
      <div className="hero-in relative aspect-[4/5] overflow-hidden rounded-3xl bg-panel" style={delay(0.15)}>
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(70% 55% at 80% 15%, rgb(219 70 66 / 0.4), transparent 70%), linear-gradient(165deg, rgb(255 255 255 / 0.05), transparent 45%)" }}
        />
        {hero.photo ? (
          <>
            <Image src={hero.photo} alt={hero.photoAlt} fill priority sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" style={{ objectPosition: hero.photoPosition }} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071c37]/70 via-transparent to-transparent" />
          </>
        ) : (
          <BrandArt />
        )}
        <p className="absolute bottom-4 left-5 text-[0.625rem] font-bold uppercase tracking-[0.2em] text-white/45">Example view</p>
      </div>

      {/* Card: today's workout */}
      <div className="px-hero absolute left-3 top-0 w-[68%] sm:-left-6 lg:-left-10" style={px(-38)}>
      <div
        className="hero-card rounded-2xl border border-line-strong bg-background p-3.5 shadow-[0_24px_48px_-20px_rgb(7_28_55/0.5)] sm:p-4"
        style={delay(0.5)}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-panel">
            <span className="grid size-8 place-items-center rounded-full bg-accent text-white">
              <Play width={13} height={13} />
            </span>
          </span>
          <div className="min-w-0">
            <p className="text-[0.625rem] font-extrabold uppercase tracking-[0.14em] text-accent-text">{workout.kicker}</p>
            <p className="font-display text-[0.95rem] font-bold leading-snug text-foreground">{workout.title}</p>
            <p className="text-xs text-muted">{workout.meta}</p>
          </div>
        </div>
        <div className="mt-3.5 flex items-center gap-2">
          <div className="flex flex-1 gap-1">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className="relative h-2 flex-1 overflow-hidden rounded-[2px] bg-foreground/10">
                {i < done && <i className="hero-seg absolute inset-0 bg-accent" style={{ ["--i" as string]: i } as CSSProperties} />}
              </span>
            ))}
          </div>
          <span className="text-[0.6875rem] font-bold text-muted">Day {done} of {total}</span>
        </div>
      </div>
      </div>

      {/* Card: weekly check-in */}
      <div className="px-hero absolute bottom-0 right-3 w-[60%] sm:-right-4 lg:-right-6" style={px(-70)}>
      <div
        className="hero-card rounded-2xl border border-line-strong bg-background p-3.5 shadow-[0_24px_48px_-20px_rgb(7_28_55/0.5)] sm:p-4"
        style={delay(0.8)}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-[0.625rem] font-extrabold uppercase tracking-[0.14em] text-muted">{checkin.kicker}</p>
          <span className="rounded-[2px] bg-foreground/[0.07] px-1.5 py-0.5 text-[0.5625rem] font-extrabold uppercase tracking-wider text-muted">Example</span>
        </div>
        <p className="mt-1 font-display text-3xl font-extrabold leading-none text-accent">{checkin.value}</p>
        <svg viewBox="0 0 120 44" className="mt-3 h-10 w-full overflow-visible" fill="none">
          <polyline
            className="hero-spark"
            pathLength={1}
            points="2,8 19,10 36,15 53,14 70,24 87,28 104,34 118,37"
            stroke="var(--accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle className="hero-dot" cx="118" cy="37" r="4" fill="var(--accent)" />
        </svg>
        <div className="mt-1 flex justify-between text-[0.625rem] font-semibold text-muted">
          <span>Wk 1</span>
          <span>{checkin.note}</span>
          <span>Wk 8</span>
        </div>
      </div>
      </div>

      {/* Badge: streak */}
      <div className="px-hero absolute right-4 top-[30%] sm:-right-2" style={px(-24)}>
      <div
        className="hero-card flex items-center gap-2.5 rounded-[3px] bg-accent px-3 py-2 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-white shadow-[0_14px_28px_-12px_rgb(219_70_66/0.8)]"
        style={delay(1.1)}
      >
        <span className="flex flex-col gap-[3px]">
          <i className="block h-[3px] w-3.5 rounded-[1px] bg-white" />
          <i className="block h-[3px] w-2 rounded-[1px] bg-white" />
        </span>
        {streak}
      </div>
      </div>
    </div>
  );
}
