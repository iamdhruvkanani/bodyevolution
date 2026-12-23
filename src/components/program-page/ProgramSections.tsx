import type { CSSProperties } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { Check } from "@/components/ui/Icons";
import { phaseRanges } from "@/content/plan-detail";
import { workoutCheckFirst } from "@/content/program-detail";
import type { Program } from "@/content/programs";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const nth = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;
const H2 = ({ text }: { text: string }) => <h2 data-reveal="words" className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight md:text-5xl"><RiseText text={text} /></h2>;

/** A typical week as seven bars: training days stand tall, rest days stay low. On phones it is a plain list. */
export function WeekPlan({ program }: { program: Program }) {
  return (
    <section>
      <H2 text="A typical week" />
      <ol data-reveal="play" className="mt-8 divide-y divide-line border-y border-line sm:hidden">
        {program.week.map((s, i) => (
          <li key={i} className="flex min-h-12 items-center gap-4 py-2">
            <i aria-hidden="true" style={nth(i)} className={`mo-pop h-6 w-1.5 shrink-0 rounded-[1px] ${s ? "bg-accent" : "bg-foreground/15"}`} />
            <span className="w-28 text-muted">{DAYS[i]}</span>
            <span className={s ? "font-bold" : "text-muted"}>{s ?? "Rest"}</span>
          </li>
        ))}
      </ol>
      <ol data-reveal="play" className="mt-8 hidden h-52 grid-cols-7 items-end gap-2 sm:grid">
        {program.week.map((s, i) => (
          <li key={i} style={nth(i)} className={`mo-pop flex origin-bottom flex-col justify-between rounded-[3px] p-3 ${s ? "h-full bg-[#c53a37] text-white" : "h-24 bg-foreground/[0.06] text-muted"}`}>
            <span className="text-sm font-semibold"><span className="sr-only">{DAYS[i]}</span><span aria-hidden="true">{DAYS[i].slice(0, 3)}</span></span>
            <span className={`text-[0.9375rem] leading-tight ${s ? "font-bold" : ""}`}>{s ?? "Rest"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Three phases along a line that fills as you reach it */
export function ProgramPhases({ program, phases }: { program: Program; phases: { name: string; body: string }[] }) {
  const ranges = phaseRanges(program.weeks);
  return (
    <section>
      <H2 text={`How the ${program.weeks} weeks build`} />
      <ol data-reveal="play" className="relative mt-10 grid gap-8 pl-8 md:grid-cols-3 md:gap-10 md:pl-0">
        {phases.map((p, i) => (
          <li key={p.name} className="relative md:pt-9">
            <i aria-hidden="true" style={nth(i * 2)} className={`mo-grow absolute left-0 top-2 hidden h-0.5 bg-accent md:block ${i < phases.length - 1 ? "-right-10" : "right-0"}`} />
            {i < phases.length - 1 && <i aria-hidden="true" className="absolute -bottom-10 -left-[1.6rem] top-3 w-0.5 bg-accent/30 md:hidden" />}
            <i aria-hidden="true" style={nth(i * 2)} className="mo-pop absolute -left-8 top-1.5 size-4 rounded-[3px] bg-accent md:left-0 md:top-0.5" />
            <p className="text-sm font-semibold text-accent-text">{ranges[i]}</p>
            <h3 className="mt-1 font-display text-xl font-extrabold">{p.name}</h3>
            <p className="mt-2 leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Who it suits, and when to see a doctor first */
export function ProgramFit({ goodFor }: { goodFor: string[] }) {
  return (
    <section>
      <H2 text="Is it for you?" />
      <ul className="mt-8 space-y-4">
        {goodFor.map((t, i) => (
          <li key={t} data-reveal="up" style={nth(i)} className="flex items-start gap-3.5 text-lg font-semibold leading-snug"><Check width={22} height={22} strokeWidth={3} className="shrink-0 text-accent" />{t}</li>
        ))}
      </ul>
      <div data-reveal="up" className="mt-8 border-l-2 border-accent pl-5">
        <h3 className="font-display font-extrabold">See your doctor first if</h3>
        <ul className="mt-2 list-disc space-y-1 pl-4 text-muted marker:text-accent">{workoutCheckFirst.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>
    </section>
  );
}
