import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight } from "@/components/ui/Icons";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { CoachPhoto } from "@/components/ui/CoachPhoto";
import { coach } from "@/content/coach";
import { whispers } from "@/content/quotes";

/** Who you will talk to. Facts and photo: src/content/coach.ts */
export function CoachV2() {
  return (
    <section id="coach" className="relative scroll-mt-20 overflow-clip bg-surface pb-32 pt-16 md:pb-44 md:pt-28">
      <VerseGhost verse={whispers.transformations!.sa} drift={120} className="-bottom-2 left-1/2 -translate-x-1/2" />
      <div className="container-page relative grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div data-reveal="wipe" className="mx-auto w-full max-w-sm lg:max-w-none"><CoachPhoto /></div>
        <div>
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={`Meet ${coach.name}.`} /></h2>
          <p data-reveal="up" className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{coach.intro}</p>
          {coach.message && <blockquote data-reveal="up" className="mt-6 max-w-xl text-xl font-semibold leading-relaxed">&ldquo;{coach.message}&rdquo;</blockquote>}
          <ul className="mt-8 max-w-xl divide-y divide-line border-y border-line">
            {coach.approach.map((a, i) => (
              <li key={a.title} data-reveal="up" style={{ ["--i" as string]: i } as CSSProperties} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <h3 className="font-display text-base font-extrabold">{a.title}</h3>
                <p className="text-[0.95rem] leading-relaxed text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
          <div data-reveal="up" className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7">
            <Link href="/book-consultation" className="btn-brick !min-h-12">Talk to Yash <ArrowRight width={16} height={16} /></Link>
            <Link href="/about" className="text-link self-start sm:self-auto">About us <ArrowRight width={16} height={16} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
