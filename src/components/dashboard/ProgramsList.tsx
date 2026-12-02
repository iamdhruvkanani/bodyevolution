"use client";

import Image from "next/image";
import Link from "next/link";
import { LevelBricks } from "@/components/home/programs/LevelBricks";
import { Bar, DashHeading, Skeleton } from "@/components/dashboard/ui";
import { ArrowRight } from "@/components/ui/Icons";
import { owned } from "@/content/demo-client";
import { programs, type Program } from "@/content/programs";
import { currentWeek } from "@/lib/demo";
import { useDemo, useToday } from "@/lib/demo-store";
import { doneCount, startedAgo, totalSessions } from "@/lib/progress";

function ProgramTile({ p, now, done }: { p: Program; now: Date; done: string[] }) {
  const n = doneCount(p, done);
  const total = totalSessions(p);
  const started = n > 0;
  const week = currentWeek(startedAgo(p.id), p.weeks, now);
  return (
    <li>
      <Link href={`/dashboard/programs/${p.id}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition-shadow hover:shadow-[0_20px_40px_-22px_rgb(7_28_55/0.4)]">
        <div className="relative aspect-[16/9] bg-panel">
          {p.photo && <Image src={p.photo} alt="" fill sizes="(min-width: 1280px) 28vw, (min-width: 768px) 45vw, 92vw" className="object-cover transition-transform duration-500 group-hover:scale-105" style={{ objectPosition: p.photoPosition }} />}
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <span className="absolute bottom-3 left-4 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-white">{started ? `Week ${week} of ${p.weeks}` : `${p.weeks} weeks`}</span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <LevelBricks level={p.level} tone="onLight" />
          <h3 className="mt-2 font-display text-lg font-extrabold">{p.name}</h3>
          <div className="mt-4"><Bar pct={(n / total) * 100} label={`${p.name} progress`} /></div>
          <p className="mt-2 text-xs text-muted">{n} of {total} workouts done</p>
          <span className="mt-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text">{started ? "Continue" : "Start"} <ArrowRight width={14} height={14} className="transition-transform group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </li>
  );
}

/** My programs: the ones in progress first, then the rest of the membership library. */
export function ProgramsList() {
  const now = useToday();
  const demo = useDemo();
  if (!now) return <Skeleton />;
  const mine = programs.filter((p) => owned.programs.some((o) => o.id === p.id));
  const rest = programs.filter((p) => !owned.programs.some((o) => o.id === p.id));
  return (
    <>
      <DashHeading title="My programs" sub="Pick up exactly where you stopped." />
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{mine.map((p) => <ProgramTile key={p.id} p={p} now={now} done={demo.done} />)}</ul>

      <h2 className="mt-12 font-display text-xl font-extrabold">Included with your membership</h2>
      <p className="mt-1 text-sm text-muted">Everything in the library is yours to watch.</p>
      <ul className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{rest.map((p) => <ProgramTile key={p.id} p={p} now={now} done={demo.done} />)}</ul>
    </>
  );
}
