import Link from "@/i18n/Link";
import { howArt } from "@/components/home-v2/HowArt";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { consultSteps } from "@/content/booking";
import { home } from "@/content/home";
import { statements } from "@/content/quotes";

/**
 * Consultation first. The heading stays put while the four steps stack up on
 * top of each other as you scroll. Steps: consultSteps in src/content/booking.ts
 */
export function HowV2() {
  return (
    <section id="how" className="relative scroll-mt-20 overflow-clip bg-panel text-white">
      <div className="container-page relative grid gap-10 pb-36 pt-16 md:pb-48 md:pt-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <VerseGhost verse={statements.mid.sa} tone="onDark" className="-bottom-1 left-5 md:left-8" size="clamp(3.25rem, 6.6vw, 6.25rem)" />
        <div className="lg:sticky lg:top-36 lg:self-start">
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-5xl xl:text-6xl"><RiseText text={home.how.title} /></h2>
          <p data-reveal="up" className="mt-5 max-w-md text-base leading-relaxed text-white/75 md:text-lg">{home.how.intro}</p>
          <Link data-reveal="up" href="/book-consultation" className="btn-brick btn-brick--light mt-8 !min-h-13">Start the form <ArrowRight width={16} height={16} /></Link>
        </div>

        <ol className="space-y-5 md:space-y-6">
          {consultSteps.map((s, i) => (
            <li key={s.title} data-reveal="play" className="sticky rounded-2xl bg-background text-foreground shadow-[0_-18px_40px_-24px_rgb(7_28_55/0.55)] ring-1 ring-line" style={{ top: `calc(5.25rem + ${i * 0.9}rem)` }}>
              <div className="grid items-center gap-5 p-5 sm:grid-cols-[1fr_1.05fr] sm:gap-8 sm:p-8 md:min-h-[22rem]">
                <div>
                  <span className="grid size-11 place-items-center rounded-[3px] bg-accent font-display text-xl font-extrabold text-white">{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl font-extrabold leading-tight tracking-tight md:text-[1.75rem]">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
                </div>
                <div aria-hidden="true" className="rounded-xl bg-surface p-4 sm:p-6">{howArt[i]}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
