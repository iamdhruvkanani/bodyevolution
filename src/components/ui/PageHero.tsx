import type { CSSProperties, ReactNode } from "react";
import "@/components/home/hero.css";
import { RiseText } from "@/components/motion/RiseText";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { VerseGhost } from "@/components/ui/VerseGhost";
import type { VersePlace } from "@/content/verses";

/** The opening of an inner page: where you are, the title, one short intro, and a faint verse behind. */
const later = { ["--d" as string]: "0.25s" } as CSSProperties;

export function PageHero({ crumb, title, intro, verse, verseClass = "", children }: { crumb: string; title: string; intro: string; /** Leave out where something overlaps the bottom of the hero */ verse?: VersePlace; verseClass?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-clip bg-surface">
      {verse && <VerseGhost at={verse} className={`-bottom-3 left-0 md:left-auto md:right-0 ${verseClass}`} size="clamp(3rem, 6.4vw, 6rem)" />}
      <div className="container-page relative pb-24 pt-10 md:pb-32 md:pt-14">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: crumb }]} />
        <h1 className="hero-rise mt-6 max-w-3xl text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl"><RiseText text={title} /></h1>
        <p className="hero-in mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg" style={later}>{intro}</p>
        {children}
      </div>
    </section>
  );
}
