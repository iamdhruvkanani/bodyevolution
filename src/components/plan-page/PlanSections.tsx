import { Check } from "@/components/ui/Icons";
import { checkFirst, commonIncludes, phaseRanges } from "@/content/plan-detail";
import type { Plan } from "@/content/plans";

export const H2 = ({ children, id }: { children: React.ReactNode; id?: string }) => (
  <h2 id={id} className="font-display text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">{children}</h2>
);

/** What the plan includes: its own three points, then what every plan has */
export function Includes({ plan }: { plan: Plan }) {
  return (
    <div>
      <H2>What you get</H2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {[...plan.inside, ...commonIncludes].map((t) => (
          <li key={t} className="flex items-start gap-3 rounded-[3px] border border-line bg-card p-4 text-sm font-semibold">
            <span className="grid size-6 shrink-0 place-items-center rounded-[3px] bg-accent text-white"><Check width={14} height={14} strokeWidth={3} /></span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Three phases across the plan's weeks */
export function Phases({ plan, phases }: { plan: Plan; phases: { name: string; body: string }[] }) {
  const ranges = phaseRanges(plan.weeks);
  return (
    <div>
      <H2>Your {plan.weeks} weeks</H2>
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {phases.map((p, i) => (
          <li key={p.name} className="relative border-t-2 border-accent pt-5">
            <span className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-accent-text">{ranges[i]}</span>
            <h3 className="mt-1.5 font-display text-lg font-extrabold">{p.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One example day as a timeline with a calorie bar per meal */
export function SampleDay({ plan }: { plan: Plan }) {
  const total = plan.sampleDay.reduce((s, m) => s + m.kcal, 0);
  const max = Math.max(...plan.sampleDay.map((m) => m.kcal));
  return (
    <div>
      <H2>A sample day</H2>
      <p className="mt-2 max-w-xl text-sm text-muted">One example so you can see the style. Your plan covers every day, and is matched to the food style you pick.</p>
      <ol className="mt-6 divide-y divide-line border-y border-line">
        {plan.sampleDay.map((m) => (
          <li key={m.time} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[5rem_1fr_9rem]">
            <span className="text-sm font-bold text-muted">{m.time}</span>
            <span className="text-[0.95rem] font-semibold">{m.meal}</span>
            <span className="col-span-2 flex items-center gap-3 sm:col-span-1">
              <span className="relative h-2 flex-1 overflow-hidden rounded-[2px] bg-foreground/10" aria-hidden="true">
                <i className="absolute inset-y-0 left-0 rounded-[2px] bg-accent" style={{ width: `${(m.kcal / max) * 100}%` }} />
              </span>
              <span className="w-14 shrink-0 text-right text-xs font-bold tabular-nums text-muted">{m.kcal} kcal</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-muted">About {total.toLocaleString("en-IN")} kcal for this example day. Example only, not a prescription.</p>
    </div>
  );
}

/** Good fit / check first */
export function Fit({ goodFor }: { goodFor: string[] }) {
  return (
    <div>
      <H2>Is this plan for you?</H2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-card p-6">
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-[var(--success)]">A good fit if</p>
          <ul className="mt-4 space-y-3 text-sm">
            {goodFor.map((t) => (
              <li key={t} className="flex items-start gap-2.5"><Check width={16} height={16} className="mt-0.5 shrink-0 text-[var(--success)]" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-line bg-card p-6">
          <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-accent-text">Check with your doctor first if</p>
          <ul className="mt-4 space-y-3 text-sm">
            {checkFirst.map((t) => (
              <li key={t} className="flex items-start gap-2.5"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-[1px] bg-accent" />{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
