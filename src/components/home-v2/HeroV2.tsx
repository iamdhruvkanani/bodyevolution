import Image from "next/image";
import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { RiseText } from "@/components/motion/RiseText";
import { HLOGO_BRICKS } from "@/components/logo-geometry";
import { ArrowRight, Calendar, Chart, Dumbbell, Heart, Leaf } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { consultation } from "@/content/booking";
import { home } from "@/content/home";
import { statements } from "@/content/quotes";
import "@/components/home/hero.css";

const icons = { chart: Chart, dumbbell: Dumbbell, heart: Heart, leaf: Leaf };
const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as CSSProperties;
const px = (n: number) => ({ ["--px" as string]: `${n}px` }) as CSSProperties;

/**
 * Opening: one promise, one main action. On the right, layers at different
 * depths: the logo's bricks far behind, the coach photo, the plate and the
 * booking card in front. They part as you scroll.
 */
export function HeroV2() {
  const { hero } = home;
  return (
    <section className="relative overflow-clip bg-surface">
      <VerseGhost verse={statements.open.sa} drift={0} className="-bottom-2 left-1/2 -translate-x-1/2 lg:left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:translate-x-0" />
      <div className="container-page relative grid items-center gap-12 pb-32 pt-8 md:pb-40 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-48 lg:pt-10">
        <div>
          <h1 className="hero-rise font-display text-[2.75rem] font-extrabold leading-[1.04] tracking-tight sm:text-6xl xl:text-[4.75rem]">
            <RiseText text={hero.before.trim()} />{" "}
            <span className="hero-accent">{hero.accent}</span>
            <RiseText text={hero.after} />
          </h1>
          <p className="hero-in mt-6 max-w-lg text-lg leading-relaxed text-muted" style={d(0.35)}>{hero.subline}</p>

          <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-7" style={d(0.45)}>
            <Link href="/book-consultation" className="btn-brick !min-h-14 sm:!px-8">Book a consultation <ArrowRight width={16} height={16} /></Link>
            <Link href="/workout-programs" className="text-link self-start whitespace-nowrap sm:self-auto">See workout programs <ArrowRight width={16} height={16} /></Link>
          </div>

          <div className="hero-in mt-10" style={d(0.55)}>
            <p id="goals-h" className="text-sm font-semibold text-muted">{hero.goalsLabel}</p>
            <ul aria-labelledby="goals-h" className="mt-3 flex flex-wrap gap-2">
              {hero.goals.map((g) => {
                const Icon = icons[g.icon];
                return (
                  <li key={g.goal}>
                    <Link href={`/book-consultation?goal=${g.goal}`} className="chip"><Icon width={16} height={16} /> {g.label}</Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          {/* Far: the logo's bricks */}
          <div aria-hidden="true" className="px-hero absolute -right-3 top-0 w-[58%] lg:-right-9" style={px(120)}>
            <svg viewBox="-1 5 16 20" className="hero-mark w-full overflow-visible opacity-90">
              {HLOGO_BRICKS.map((b, i) => <rect key={i} className="hm-brick" style={{ ["--i" as string]: i } as CSSProperties} x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--accent)" />)}
            </svg>
          </div>

          {/* Middle: the coach */}
          <div className="hero-in relative mr-[10%] lg:mr-[14%]" style={d(0.15)}>
            <div className="relative aspect-[4/5] overflow-clip rounded-2xl bg-panel">
              <ParallaxPhoto by="hero" src={hero.photo} alt={hero.photoAlt} preload distance={56} position="50% 25%" sizes="(min-width: 1024px) 38vw, 84vw" />
            </div>
          </div>

          {/* Near: the plate, then the booking card */}
          <div className="px-hero absolute -bottom-10 right-0 w-[40%]" style={px(-64)}>
            <div className="hero-in relative aspect-square overflow-hidden rounded-2xl border-[6px] border-surface bg-panel" style={d(0.4)}>
              <Image src={hero.food} alt={hero.foodAlt} fill sizes="(min-width: 1024px) 17vw, 38vw" className="object-cover" />
            </div>
          </div>
          <div className="px-hero absolute -left-1 bottom-[24%] sm:-left-6 lg:-left-14" style={px(-110)}>
            <div className="hero-card flex items-center gap-3.5 rounded-xl bg-[#071c37] py-3.5 pl-3.5 pr-5 text-white shadow-[0_24px_48px_-20px_rgb(7_28_55/0.7)] ring-1 ring-white/10" style={d(0.6)}>
              <span className="grid size-11 shrink-0 place-items-center rounded-[3px] bg-accent"><Calendar width={20} height={20} /></span>
              <p>
                <span className="block font-display text-base font-extrabold leading-tight">1:1 with {consultation.coach}</span>
                <span className="mt-0.5 block text-sm text-white/75">{consultation.where}, ₹{consultation.deposit} deposit</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
