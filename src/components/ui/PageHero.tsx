import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { VerseGhost } from "@/components/ui/VerseGhost";

/** The opening of an inner page: where you are, the title, one short intro, and a faint verse behind. */
export function PageHero({ crumb, title, intro, verse, children }: { crumb: string; title: ReactNode; intro: string; verse: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-surface">
      <VerseGhost verse={verse} className="-bottom-3 left-0 md:left-auto md:right-0" size="clamp(3rem, 6.4vw, 6rem)" />
      <div className="container-page relative pb-24 pt-10 md:pb-32 md:pt-14">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: crumb }]} />
        <h1 className="mt-6 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{title}</h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-lg">{intro}</p>
        {children}
      </div>
    </section>
  );
}
