import { H2 } from "@/components/plan-page/PlanSections";
import { Check } from "@/components/ui/Icons";
import { phaseRanges } from "@/content/plan-detail";
import { workoutCheckFirst } from "@/content/program-detail";
import type { Program } from "@/content/programs";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** What you get, worked out from the program's own facts */
export function ProgramIncludes({ program }: { program: Program }) {
  const items = [
    `${program.weeks} weeks of follow-along videos`,
    `${program.daysPerWeek} workouts a week, about ${program.minutes} minutes each`,
    "Arranged week by week and day by day",
    "Resume where you stopped, and mark each workout done",
    ...(program.weeklyUnlock ? ["A new week unlocks every Monday, to keep you on track"] : []),
    "Watch on any phone, tablet or laptop",
  ];
  return (
    <div>
      <H2>What you get</H2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-3 rounded-[3px] border border-line bg-card p-4 text-sm font-semibold">
            <span className="grid size-6 shrink-0 place-items-center rounded-[3px] bg-accent text-white"><Check width={14} height={14} strokeWidth={3} /></span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A typical week, day by day */
export function WeekPlan({ program }: { program: Program }) {
  return (
    <div>
      <H2>A typical week</H2>
      <p className="mt-2 max-w-xl text-sm text-muted">The same layout repeats, with the work getting a little harder as the weeks go on.</p>
      <ol className="mt-6 grid gap-2 sm:grid-cols-7">
        {program.week.map((session, i) => (
          <li key={DAYS[i]} className={`rounded-[3px] p-3 sm:text-center ${session ? "bg-accent text-white" : "border border-line text-muted"}`}>
            <span className={`block text-[0.625rem] font-extrabold uppercase tracking-[0.12em] ${session ? "text-white/80" : "text-muted"}`}>
              <span className="sm:hidden">{DAYS[i]}</span>
              <span className="hidden sm:inline">{DAYS[i].slice(0, 3)}</span>
            </span>
            <span className="mt-1 block text-sm font-bold leading-snug">{session ?? "Rest"}</span>
            {session && <span className="mt-0.5 block text-[0.6875rem] text-white/75">{program.minutes} min</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Three phases across the program's weeks */
export function ProgramPhases({ program, phases }: { program: Program; phases: { name: string; body: string }[] }) {
  const ranges = phaseRanges(program.weeks);
  return (
    <div>
      <H2>Your {program.weeks} weeks</H2>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {phases.map((p, i) => (
          <li key={p.name} className="border-t-2 border-accent pt-5">
            <span className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-accent-text">{ranges[i]}</span>
            <h3 className="mt-1.5 font-display text-lg font-extrabold">{p.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** What you will need, then good fit / check first */
export function ProgramFit({ program, goodFor }: { program: Program; goodFor: string[] }) {
  const need = [
    { k: "Equipment", v: program.equipment },
    { k: "Where", v: program.where === "home" ? "At home, in a clear space" : "At a gym" },
    { k: "Time", v: `${program.minutes} minutes, ${program.daysPerWeek} days a week` },
  ];
  return (
    <div>
      <H2>Is this program for you?</H2>
      <dl className="mt-6 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {need.map((n) => (
          <div key={n.k} className="px-0 py-4 sm:px-5 sm:first:pl-0">
            <dt className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">You need: {n.k.toLowerCase()}</dt>
            <dd className="mt-1.5 font-display text-lg font-bold">{n.v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card p-6">
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-[var(--success)]">A good fit if</p>
          <ul className="mt-4 space-y-3 text-sm">
            {goodFor.map((t) => <li key={t} className="flex items-start gap-2.5"><Check width={16} height={16} className="mt-0.5 shrink-0 text-[var(--success)]" />{t}</li>)}
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-card p-6">
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-accent-text">Check with your doctor first if</p>
          <ul className="mt-4 space-y-3 text-sm">
            {workoutCheckFirst.map((t) => <li key={t} className="flex items-start gap-2.5"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-[1px] bg-accent" />{t}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
