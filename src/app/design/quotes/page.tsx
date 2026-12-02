import type { Metadata } from "next";
import { Bricks } from "@/components/ui/Bricks";
import { VerseBackdrop } from "@/components/ui/VerseBackdrop";

export const metadata: Metadata = {
  title: "Sanskrit quotes: layout options",
  robots: { index: false, follow: false },
};

/**
 * SAMPLE verses to judge layouts only. Replace with the client's own list
 * (Devanagari, transliteration, translation, source) before anything ships.
 */
const v = {
  body: {
    sa: "शरीरमाद्यं खलु धर्मसाधनम्",
    iast: "Śarīram ādyaṃ khalu dharma-sādhanam",
    en: "The body is, indeed, the first instrument of every duty.",
    src: "Kālidāsa, Kumārasambhava 5.33",
  },
  effort: {
    sa: "उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः",
    iast: "Udyamena hi sidhyanti kāryāṇi na manorathaiḥ",
    en: "Work is accomplished through effort, not by wishing.",
    src: "Hitopadeśa",
  },
  skill: {
    sa: "योगः कर्मसु कौशलम्",
    iast: "Yogaḥ karmasu kauśalam",
    en: "Yoga is skill in action.",
    src: "Bhagavad Gītā 2.50",
  },
};

function Label({ n, title, note }: { n: string; title: string; note: string }) {
  return (
    <div className="container-page pt-14">
      <p className="eyebrow">Option {n}</p>
      <h2 className="mt-2 font-display text-2xl font-extrabold">{title}</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">{note}</p>
    </div>
  );
}

export default function QuoteOptions() {
  return (
    <div>
      <header className="container-page pt-14">
        <p className="eyebrow">Internal</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-5xl">Sanskrit quotes: layout options</h1>
        <p className="mt-3 max-w-2xl text-muted">
          Early exploration. The Home page now uses two tiers (big written-in statements and one-line whispers); see docs/QUOTES.md. The verses below are stand-ins.
        </p>
      </header>

      {/* A: verse as the opening line of each section */}
      <Label n="A" title="Verse above the title (every section)" note="Replaces the small label. Devanagari first, translation right under it, then the normal heading. Quiet, consistent, easy to keep short." />
      <section className="mt-6 border-y border-line bg-surface py-16 md:py-20">
        <div className="container-page">
          <div className="flex items-start gap-4">
            <Bricks className="mt-2 shrink-0 scale-75 origin-top-left" />
            <div>
              <p lang="sa" className="font-sanskrit text-2xl leading-snug text-accent-text md:text-3xl">{v.body.sa}</p>
              <p className="mt-1 text-sm text-muted"><span className="italic">{v.body.en}</span> <span className="text-muted/70">· {v.body.src}</span></p>
            </div>
          </div>
          <h3 className="mt-6 max-w-2xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">Everything for your journey, under one roof.</h3>
        </div>
      </section>

      {/* B: the full verse as small repeating background texture */}
      <Label n="B" title="The full verse as quiet background texture" note="Small Devanagari repeated in staggered rows, like the logo's bricks, fading out toward the heading and drifting very slowly. A small readable caption sits in front. Decorative only, so it suits selected sections." />
      <section className="relative mt-6 overflow-hidden border-y border-line py-16 md:py-24">
        <VerseBackdrop verse={v.effort.sa} focus="right" />
        <div className="container-page relative">
          <p className="eyebrow">Workout programs</p>
          <h3 className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">Know exactly what to do today.</h3>
          <p className="mt-5 max-w-md border-l-2 border-accent pl-4 text-sm leading-relaxed text-muted">
            <span lang="sa" className="block font-sanskrit text-lg text-foreground">{v.effort.sa}</span>
            {v.effort.en} <span className="text-muted/70">· {v.effort.src}</span>
          </p>
        </div>
      </section>

      {/* C: quote band between sections */}
      <Label n="C" title="Quote band between sections (a few key moments)" note="A full-width pause with one verse set large, translation and source below. Best 3 or 4 times on a page, not between every section." />
      <section className="mt-6 bg-panel py-16 text-center text-white md:py-24">
        <div className="container-page">
          <div className="mb-8 flex justify-center"><Bricks /></div>
          <p lang="sa" className="mx-auto max-w-3xl font-sanskrit text-4xl leading-[1.25] md:text-6xl">{v.skill.sa}</p>
          <p className="mx-auto mt-4 font-sanskrit text-base italic text-white/60">{v.skill.iast}</p>
          <p className="mx-auto mt-6 max-w-lg text-lg text-white/85">{v.skill.en}</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#ef7873]">{v.skill.src}</p>
        </div>
      </section>

      {/* A + C together, as it could read on Home */}
      <Label n="A + C" title="Recommended: B as the texture behind selected sections, C at 2 to 3 pauses" note="Sections with a verse get the texture (B) plus the readable caption. A larger band (C) marks the big moments: after the hero, before membership, before the final call to action." />
      <div className="pb-20" />
    </div>
  );
}
