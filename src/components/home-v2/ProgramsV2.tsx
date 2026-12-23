import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/Icons";
import { Section } from "@/components/ui/Section";
import { home } from "@/content/home";
import { levels, programs } from "@/content/programs";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Three programs as photo cards. Which three: home.programs.show in src/content/home.ts */
export function ProgramsV2() {
  const shown = home.programs.show.flatMap((id) => programs.filter((p) => p.id === id));
  return (
    <Section id="programs">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl">{home.programs.title}</h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">{home.programs.intro}</p>
        </div>
        <Link href="/workout-programs" className="text-link shrink-0 self-start md:self-auto">All {programs.length} programs <ArrowRight width={16} height={16} /></Link>
      </div>

      <ul className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
        {shown.map((p) => (
          <li key={p.id}>
            <Link href={`/workout-programs/${p.id}`} className="group relative flex h-full min-h-56 flex-col justify-end overflow-hidden rounded-2xl bg-[#071c37] text-white md:min-h-[27rem]">
              {p.photo && <Image src={p.photo} alt="" fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: p.photoPosition }} />}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071c37] via-[#071c37]/55 via-40% to-transparent to-75%" />
              <span className="relative flex items-end justify-between gap-4 p-5 md:p-6">
                <span>
                  <span className="block font-display text-2xl font-extrabold leading-tight">{p.name}</span>
                  <span className="mt-1.5 block text-sm text-white/85">{levels.find((l) => l.id === p.level)?.label}, {p.weeks} weeks, {p.where === "home" ? "at home" : "in the gym"}</span>
                  <span className="mt-3 block font-display text-xl font-extrabold">{rupee(p.price)}</span>
                </span>
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[3px] bg-accent transition-transform group-hover:translate-x-1"><ArrowRight width={18} height={18} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

    </Section>
  );
}
