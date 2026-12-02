import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelBricks } from "@/components/home/programs/LevelBricks";
import { ProgramCard } from "@/components/home/programs/ProgramCard";
import { ProgramPurchase } from "@/components/program-page/ProgramPurchase";
import { ProgramFit, ProgramIncludes, ProgramPhases, WeekPlan } from "@/components/program-page/ProgramSections";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { ArrowRight, Calendar, Clock, Dumbbell, House, Play } from "@/components/ui/Icons";
import { SwipeRow } from "@/components/ui/SwipeRow";
import { levelDetails } from "@/content/program-detail";
import { programs } from "@/content/programs";

export function generateStaticParams() {
  return programs.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/workout-programs/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = programs.find((x) => x.id === id);
  if (!p) return { title: "Workout program" };
  return {
    title: p.name,
    description: `${p.blurb} A ${p.weeks}-week ${p.where} program, ${p.daysPerWeek} days a week. Instant access after payment.`,
    alternates: { canonical: `/workout-programs/${p.id}` },
  };
}

/** One program's page. Facts: src/content/programs.ts. Shared wording: src/content/program-detail.ts */
export default async function ProgramPage({ params }: PageProps<"/workout-programs/[id]">) {
  const { id } = await params;
  const program = programs.find((p) => p.id === id);
  if (!program) notFound();

  const detail = levelDetails[program.level];
  const WhereIcon = program.where === "home" ? House : Dumbbell;
  const related = [...programs.filter((p) => p.id !== program.id && p.level === program.level), ...programs.filter((p) => p.id !== program.id && p.level !== program.level)].slice(0, 3);
  const facts = [
    { Icon: Calendar, v: `${program.weeks} weeks · ${program.daysPerWeek} days a week` },
    { Icon: Clock, v: `${program.minutes} minutes a session` },
    { Icon: WhereIcon, v: program.where === "gym" ? "At the gym" : `At home · ${program.equipment === "None" ? "no equipment" : program.equipment.toLowerCase()}` },
  ];

  return (
    <div className="pb-24 lg:pb-0">
      <section className="container-page pt-8 md:pt-10">
        <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Workout programs", href: "/workout-programs" }, { label: program.name }]} />

        {/* A: header and trailer. B: buy box (full height on desktop, right under the trailer on phones). C: the rest. */}
        <div className="mt-8 grid gap-x-14 gap-y-10 lg:grid-cols-[1.45fr_0.85fr] lg:grid-rows-[auto_1fr] lg:gap-y-0">
          <div>
            <LevelBricks level={program.level} tone="onLight" />
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">{program.name}</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">{program.blurb}</p>
            <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold">
              {facts.map(({ Icon, v }) => <li key={v} className="flex items-center gap-2.5"><Icon width={18} height={18} className="text-accent" />{v}</li>)}
            </ul>

            {/* Trailer thumbnail. The video plays here once the video platform is connected. */}
            <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl bg-panel">
              {program.photo ? (
                <Image src={program.photo} alt="" fill priority sizes="(min-width: 1024px) 55vw, 92vw" className="object-cover" style={{ objectPosition: program.photoPosition }} />
              ) : (
                <div aria-hidden="true" className="absolute inset-0" style={{ background: "radial-gradient(70% 90% at 80% 10%, rgb(219 70 66 / 0.4), transparent 70%)" }} />
              )}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="absolute left-4 top-4 flex items-center gap-1.5 rounded-[3px] bg-white/95 px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-[#071c37]"><WhereIcon width={14} height={14} />{program.where === "home" ? "Home" : "Gym"}</span>
              {program.tag && <span className="absolute right-4 top-4 rounded-[3px] bg-accent px-2.5 py-1.5 text-[0.6875rem] font-extrabold uppercase tracking-[0.1em] text-white">{program.tag}</span>}
              <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
                <span className="grid size-20 place-items-center rounded-full bg-accent text-white shadow-[0_12px_30px_-8px_rgb(219_70_66/0.9)]"><Play width={30} height={30} className="ml-1" /></span>
              </span>
              <span className="absolute bottom-4 left-5 text-[0.6875rem] font-extrabold uppercase tracking-[0.18em] text-white/85">Trailer</span>
            </div>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ProgramPurchase program={program} />
          </div>

          <div className="space-y-16 lg:mt-16 lg:space-y-20">
            <ProgramIncludes program={program} />
            <WeekPlan program={program} />
            <ProgramPhases program={program} phases={detail.phases} />
            <ProgramFit program={program} goodFor={detail.goodFor} />
          </div>
        </div>
      </section>

      <section className="mt-16 bg-surface py-14 md:mt-24 md:py-20">
        <div className="container-page">
          <div className="flex flex-col gap-5 border-b border-line pb-10 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Not sure it is the right level?</h2>
              <p className="mt-1.5 max-w-lg text-sm text-muted">A short consultation will point you to the right program, or build one around you.</p>
            </div>
            <Link href="/book-consultation" className="btn-brick !min-h-12 self-start md:self-auto">Book a consultation <ArrowRight width={16} height={16} /></Link>
          </div>
          <h2 className="mt-10 font-display text-2xl font-extrabold tracking-tight md:text-3xl">More programs</h2>
          <div className="mt-6">
            <SwipeRow label="Related workout programs" itemLabel="program">
              {related.map((p, i) => <ProgramCard key={p.id} program={p} index={i} />)}
            </SwipeRow>
          </div>
          <Link href="/workout-programs" className="text-link mt-6">See all programs <ArrowRight width={16} height={16} /></Link>
        </div>
      </section>
    </div>
  );
}
