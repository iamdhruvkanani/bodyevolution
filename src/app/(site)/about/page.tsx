import type { Metadata } from "next";
import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { ConsultCta } from "@/components/home-v2/ConsultCta";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight } from "@/components/ui/Icons";
import { PageHero } from "@/components/ui/PageHero";
import { CoachPhoto } from "@/components/ui/CoachPhoto";
import { Section } from "@/components/ui/Section";
import { coach } from "@/content/coach";
import { statements } from "@/content/quotes";
import { alternatesFor } from "@/i18n/config";

export const metadata: Metadata = {
  title: "About",
  description: `${coach.name} coaches at Body Evolution. Every plan starts with a one-to-one conversation.`,
  alternates: alternatesFor("/about"),
};

/** Who is behind Body Evolution. Facts, photo and message: src/content/coach.ts (empty ones stay hidden). */
export default function AboutPage() {
  return (
    <>
      <PageHero crumb="About" title="A lifestyle, not a crash diet." intro="Body Evolution helps you eat and train in a way you can keep up, with a coach who knows you." verse={statements.open.sa} />
      <Section containerClassName="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20" className="py-14 md:py-24">
        <div data-reveal="wipe" className="mx-auto w-full max-w-sm lg:max-w-none"><CoachPhoto /></div>
        <div>
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={coach.name} /></h2>
          <p className="mt-2 font-semibold text-accent-text">{coach.role}</p>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{coach.intro}</p>
          {coach.message && <blockquote className="mt-6 max-w-xl text-xl font-semibold leading-relaxed">&ldquo;{coach.message}&rdquo;</blockquote>}
          {coach.facts.length > 0 && (
            <dl className="mt-8 grid max-w-xl gap-4 sm:grid-cols-2">
              {coach.facts.map(([k, v]) => <div key={k} className="border-t-2 border-accent pt-3"><dt className="text-sm text-muted">{k}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>)}
            </dl>
          )}
          <Link href="/book-consultation" className="btn-brick mt-9 !min-h-14 sm:!px-8">Talk to {coach.name.split(" ")[0]} <ArrowRight width={16} height={16} /></Link>
        </div>
      </Section>
      <Section className="bg-surface py-16 md:py-28" containerClassName="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <div>
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text="How we work." /></h2>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {coach.approach.map((a, i) => (
              <li key={a.title} data-reveal="up" style={{ ["--i" as string]: i } as CSSProperties} className="py-6">
                <h3 className="font-display text-xl font-extrabold md:text-2xl">{a.title}</h3>
                <p className="mt-1.5 max-w-xl leading-relaxed text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </div>
        {/* Two photos moving at different speeds. Stock for now: see docs/IMAGE-CREDITS.md */}
        <div className="relative order-first pb-14 lg:order-none lg:pb-20">
          <div data-reveal="wipe" className="relative ml-auto aspect-[4/3] w-[82%] overflow-clip rounded-2xl bg-panel lg:aspect-[4/5]"><ParallaxPhoto src="/images/stock/plan-diabetes-balance.jpg" sizes="(min-width: 1024px) 34vw, 78vw" /></div>
          <div className="px-view absolute bottom-0 left-0 w-[46%]" style={{ ["--px" as string]: "-36px" } as CSSProperties}>
            <div data-reveal="wipe" style={{ ["--i" as string]: 2 } as CSSProperties} className="relative aspect-square overflow-clip rounded-2xl border-4 border-surface bg-panel"><ParallaxPhoto src="/images/stock/program-home-starter.jpg" position="50% 40%" distance={18} sizes="(min-width: 1024px) 20vw, 44vw" /></div>
          </div>
        </div>
      </Section>
      <ConsultCta />
    </>
  );
}
