import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { GoalLink } from "@/components/home/plans/GoalLink";
import { HeroVisual } from "@/components/home/hero/HeroVisual";
import { ArrowRight, Chart, Check, Dumbbell, Heart, Leaf, Phone, Shield } from "@/components/ui/Icons";
import { hero } from "@/content/hero";
import "./hero.css";

const goalIcons = { chart: Chart, dumbbell: Dumbbell, heart: Heart, leaf: Leaf };
const proofIcons = { check: Check, shield: Shield, phone: Phone };

/** Stagger helper: each block rises in after the one before it */
const d = (s: number): CSSProperties => ({ ["--d" as string]: `${s}s` }) as CSSProperties;

/**
 * Hero: goal-first. Words live in src/content/hero.ts. The right side is a
 * decorative example of the client dashboard (or the coach's photo once one is set).
 */
export function Hero() {
  const { headline } = hero;
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="px-hero pointer-events-none absolute inset-0"
        style={{
          ["--px" as string]: "60px",
          background:
            "radial-gradient(46rem 34rem at 92% 0%, var(--glow-1), transparent 65%), radial-gradient(40rem 30rem at 0% 95%, var(--glow-2), transparent 65%)",
        }}
      />
      <div className="container-page relative grid items-center gap-14 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-14">
        <div>
          {/* What we sell */}
          <ul className="hero-in flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-accent-text" style={d(0)}>
            {hero.eyebrow.map((item, i) => (
              <li key={item} className="flex items-center gap-3">
                {i > 0 && <span aria-hidden="true" className="size-1 rounded-[1px] bg-accent" />}
                {item}
              </li>
            ))}
          </ul>

          <h1
            className="hero-in mt-5 font-display text-[2.5rem] font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.1rem] xl:text-[4rem]"
            style={d(0.1)}
          >
            {headline.before}
            <span className="hero-accent">{headline.accent}</span>
            {headline.after}
          </h1>

          <p className="hero-in mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg" style={d(0.2)}>
            {hero.subline}
          </p>

          {/* Goal chooser */}
          <div className="hero-in mt-8" style={d(0.3)}>
            <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-muted">{hero.goalsLabel}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {hero.goals.map((g) => {
                const Icon = goalIcons[g.icon as keyof typeof goalIcons];
                return (
                  <li key={g.label}>
                    <GoalLink goal={g.goal} className="chip">
                      <Icon width={16} height={16} />
                      {g.label}
                    </GoalLink>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Actions */}
          <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6" style={d(0.4)}>
            <Link href={hero.primary.href} className="btn-brick !min-h-12 sm:!px-7">
              {hero.primary.label} <ArrowRight width={16} height={16} />
            </Link>
            <Link href={hero.secondary.href} className="text-link self-start sm:self-auto">
              {hero.secondary.label} <ArrowRight width={16} height={16} />
            </Link>
          </div>

          {/* Product facts */}
          <ul className="hero-in mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:flex-wrap sm:gap-x-7" style={d(0.5)}>
            {hero.proof.map((p) => {
              const Icon = proofIcons[p.icon as keyof typeof proofIcons];
              return (
                <li key={p.label} className="flex items-center gap-2.5 text-sm font-semibold text-foreground/80">
                  <Icon width={18} height={18} className="text-accent" />
                  {p.label}
                </li>
              );
            })}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}
