import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Calendar, Chart, Dumbbell, Heart, Leaf } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { consultation } from "@/content/booking";
import { home } from "@/content/home";
import { statements } from "@/content/quotes";
import "@/components/home/hero.css";

const icons = { chart: Chart, dumbbell: Dumbbell, heart: Heart, leaf: Leaf };
const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as CSSProperties;

/** Opening: one promise, one main action. The goal buttons open the booking form with that goal picked. */
export function HeroV2() {
  const { hero } = home;
  return (
    <section className="relative overflow-hidden bg-surface">
      <VerseGhost verse={statements.open.sa} className="-bottom-2 left-1/2 -translate-x-1/2 lg:left-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:translate-x-0" />
      <div className="container-page relative grid items-center gap-10 pb-28 pt-10 md:pb-36 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-44 lg:pt-16">
        <div>
          <h1 className="hero-in font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl xl:text-7xl" style={d(0)}>
            {hero.before}
            <span className="hero-accent">{hero.accent}</span>
            {hero.after}
          </h1>
          <p className="hero-in mt-6 max-w-lg text-lg leading-relaxed text-muted" style={d(0.1)}>{hero.subline}</p>

          <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7" style={d(0.2)}>
            <Link href="/book-consultation" className="btn-brick !min-h-14 sm:!px-8">Book a consultation <ArrowRight width={16} height={16} /></Link>
            <Link href="/workout-programs" className="text-link self-start sm:self-auto">See workout programs <ArrowRight width={16} height={16} /></Link>
          </div>

          <div className="hero-in mt-10" style={d(0.3)}>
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

        <div className="hero-in relative mx-auto w-full max-w-md lg:max-w-none" style={d(0.15)}>
          <div className="relative aspect-[5/6] overflow-hidden rounded-2xl bg-panel lg:aspect-[4/5]">
            <Image src={hero.photo} alt={hero.photoAlt} fill priority sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" style={{ objectPosition: "50% 25%" }} />
          </div>
          {/* The offer, in one card */}
          <div className="relative mx-4 -mt-16 flex items-center gap-4 rounded-2xl bg-panel p-5 text-white shadow-[0_24px_48px_-20px_rgb(7_28_55/0.6)] sm:mx-8 lg:absolute lg:-left-12 lg:bottom-10 lg:mx-0 lg:mt-0">
            <span className="grid size-12 shrink-0 place-items-center rounded-[3px] bg-accent"><Calendar width={22} height={22} /></span>
            <p>
              <span className="block font-display text-lg font-extrabold leading-tight">1:1 with {consultation.coach}</span>
              <span className="mt-1 block text-sm text-white/75">{consultation.where}, ₹{consultation.deposit} deposit to book</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
