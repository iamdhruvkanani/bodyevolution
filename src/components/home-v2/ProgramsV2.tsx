import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { RiseText } from "@/components/motion/RiseText";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { levels, programs } from "@/content/programs";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** One large program and two beside it. Which three: home.programs.show in src/content/home.ts */
export function ProgramsV2() {
  const shown = home.programs.show.flatMap((id) => programs.filter((p) => p.id === id));
  return (
    <Section id="programs" className="py-16 md:py-28">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 data-reveal="words" className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight md:text-6xl"><RiseText text={home.programs.title} /></h2>
          <p data-reveal="up" className="mt-4 text-base leading-relaxed text-muted md:text-lg">{home.programs.intro}</p>
        </div>
        <Link href="/workout-programs" className="text-link shrink-0 self-start md:self-auto">All {programs.length} programs <ArrowRight width={16} height={16} /></Link>
      </div>

      <ul className="mt-10 grid gap-4 md:mt-14 md:grid-cols-[1.25fr_1fr] md:gap-6">
        {shown.map((p, i) => (
          <li key={p.id} data-reveal="wipe" style={{ ["--i" as string]: i } as CSSProperties} className={i === 0 ? "md:row-span-2" : ""}>
            <Link href={`/workout-programs/${p.id}`} className={`group relative flex h-full flex-col justify-end overflow-clip rounded-2xl bg-[#071c37] text-white ${i === 0 ? "min-h-80 md:min-h-[40rem]" : "min-h-60 md:min-h-0"}`}>
              {p.photo && <ParallaxPhoto src={p.photo} distance={i === 0 ? 44 : 26} position={p.photoPosition} sizes="(min-width: 768px) 55vw, 92vw" imageClassName="transition-transform duration-700 group-hover:scale-105" />}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071c37] via-[#071c37]/50 via-35% to-transparent to-70%" />
              <span className="relative flex items-end justify-between gap-4 p-5 md:p-7">
                <span>
                  <span className={`block font-display font-extrabold leading-tight ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}>{p.name}</span>
                  <span className="mt-1.5 block text-sm text-white/85 md:text-base">{levels.find((l) => l.id === p.level)?.label}, {p.weeks} weeks, {p.where === "home" ? "at home" : "in the gym"}</span>
                  <span className="mt-3 block font-display text-xl font-extrabold">{rupee(p.price)}</span>
                </span>
                <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-[3px] bg-accent transition-transform duration-300 group-hover:translate-x-1"><ArrowRight width={20} height={20} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
