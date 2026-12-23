import Link from "@/i18n/Link";
import type { CSSProperties } from "react";
import { ParallaxPhoto } from "@/components/motion/ParallaxPhoto";
import { ArrowRight } from "@/components/ui/Icons";
import { levels, type Program } from "@/content/programs";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const programFacts = (p: Program) => `${levels.find((l) => l.id === p.level)?.label}, ${p.weeks} weeks, ${p.where === "home" ? "at home" : "in the gym"}`;

/** One program as a photo card: name, level, length, place and price. Everything else is on its own page. */
export function ProgramTile({ program: p, i = 0 }: { program: Program; i?: number }) {
  return (
    <li data-reveal="up" style={{ ["--i" as string]: i % 3 } as CSSProperties}>
      <Link href={`/workout-programs/${p.id}`} className="group relative flex h-full min-h-64 flex-col justify-end overflow-clip rounded-2xl bg-[#071c37] text-white md:min-h-[27rem]">
        {p.photo && <ParallaxPhoto src={p.photo} distance={26} position={p.photoPosition} sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw" imageClassName="transition-transform duration-700 group-hover:scale-105" />}
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071c37] via-[#071c37]/50 via-40% to-transparent to-75%" />
        {p.tag && <span className="absolute left-5 top-5 rounded-[3px] bg-white px-2.5 py-1 text-xs font-bold text-[#071c37]">{p.tag}</span>}
        <span className="relative flex items-end justify-between gap-4 p-5 md:p-6">
          <span>
            <span className="block font-display text-2xl font-extrabold leading-tight md:text-[1.7rem]">{p.name}</span>
            <span className="mt-1.5 block text-sm text-white/85">{programFacts(p)}</span>
            <span className="mt-3 block font-display text-xl font-extrabold">{rupee(p.price)}</span>
          </span>
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[3px] bg-accent transition-transform duration-300 group-hover:translate-x-1"><ArrowRight width={19} height={19} /></span>
        </span>
      </Link>
    </li>
  );
}
