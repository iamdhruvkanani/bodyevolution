"use client";

import Image from "next/image";
import { useMine } from "@/client/Mine";
import { useT } from "@/i18n/client";
import Link from "@/i18n/Link";
import { Bar, DashHeading, Skeleton, order } from "@/components/dashboard/ui";
import { ArrowRight, Play } from "@/components/ui/Icons";
import { levels, programs, type Program } from "@/content/programs";
import { currentWeek } from "@/lib/demo";
import { doneCount, leadFirst, startedAgo, totalSessions } from "@/lib/progress";

/** The program being followed now, large */
function Current({ p, now, done, ago }: { p: Program; now: Date; done: string[]; ago: number }) {
  const n = doneCount(p, done), total = totalSessions(p);
  const t = useT();
  return (
    <Link href={`/dashboard/programs/${p.id}`} className="dash-in group relative flex min-h-80 flex-col justify-end overflow-clip rounded-2xl bg-[#071c37] text-white md:min-h-96" style={order(1)}>
      {p.photo && <Image src={p.photo} alt="" fill preload sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: p.photoPosition }} />}
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071c37] via-[#071c37]/60 via-45% to-[#071c37]/10" />
      <span className="relative flex flex-col gap-6 p-6 md:flex-row md:items-end md:justify-between md:p-9">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-white/80">Week {currentWeek(ago, p.weeks, now)} of {p.weeks}</span>
          <span className="mt-1 block font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{p.name}</span>
          <span className="mt-5 block max-w-md"><Bar pct={(n / total) * 100} label={t("{name} progress", { name: t(p.name) })} onDark /></span>
          <span className="mt-2.5 block text-sm text-white/80">{n} of {total} workouts done</span>
        </span>
        <span className="btn-brick !min-h-14 self-start md:self-auto md:!px-8"><Play width={16} height={16} />{n ? "Continue" : "Start"}</span>
      </span>
    </Link>
  );
}

/** Any other program, as one row */
function Row({ p, i, done }: { p: Program; i: number; done: string[] }) {
  const n = doneCount(p, done);
  return (
    <li className="dash-in" style={order(i)}>
      <Link href={`/dashboard/programs/${p.id}`} className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-3 pr-5 transition-colors hover:border-accent md:gap-5">
        <span className="relative size-20 shrink-0 overflow-clip rounded-xl bg-panel md:size-24">
          {p.photo && <Image src={p.photo} alt="" fill sizes="96px" className="object-cover transition-transform duration-500 group-hover:scale-110" style={{ objectPosition: p.photoPosition }} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-extrabold leading-snug">{p.name}</span>
          <span className="mt-1 block text-sm leading-snug text-muted">{n > 0 ? `${n} of ${totalSessions(p)} workouts done` : `${levels.find((l) => l.id === p.level)?.label}, ${p.weeks} weeks, ${p.where === "home" ? "at home" : "in the gym"}`}</span>
        </span>
        <ArrowRight width={20} height={20} className="shrink-0 text-accent transition-transform group-hover:translate-x-1" />
      </Link>
    </li>
  );
}

/** My programs: the one in progress first, then what is ready to start, then the rest of the membership library. */
export function ProgramsList() {
  const { now, state: demo, programs: owned, library } = useMine();
  if (!now) return <Skeleton />;
  const [lead, ...ready] = leadFirst(owned).flatMap((o) => programs.filter((p) => p.id === o.id));
  const rest = library ? programs.filter((p) => !owned.some((o) => o.id === p.id)) : [];
  return (
    <>
      <DashHeading title="Your programs" />
      {lead ? <Current p={lead} now={now} done={demo.done} ago={startedAgo(owned, lead.id, now)} /> : !library && (
        <section className="dash-in rounded-2xl bg-panel p-6 text-white md:p-10" style={order(1)}>
          <h2 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">No program yet.</h2>
          <p className="mt-3 max-w-lg text-white/80 md:text-lg">Your programs appear here, with every workout and your progress.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row"><Link href="/workout-programs" className="btn-brick !min-h-14 sm:!px-8">See the programs <ArrowRight width={16} height={16} /></Link><Link href="/book-consultation" className="btn-brick btn-brick--ghost-light !min-h-14">Book a consultation</Link></div>
        </section>
      )}

      {ready.length > 0 && (
        <>
          <h2 className="mt-10 font-display text-xl font-extrabold tracking-tight md:text-2xl">Ready when you are</h2>
          <ul className="mt-4 grid gap-4 xl:grid-cols-2">{ready.map((p, i) => <Row key={p.id} p={p} i={i + 2} done={demo.done} />)}</ul>
        </>
      )}

      {rest.length > 0 && <>
      <h2 className={`${lead ? "mt-10" : ""} font-display text-xl font-extrabold tracking-tight md:text-2xl`}>Included with your membership</h2>
      <ul className="mt-4 grid gap-4 xl:grid-cols-2">{rest.map((p, i) => <Row key={p.id} p={p} i={i + 3} done={demo.done} />)}</ul>
      </>}
    </>
  );
}
