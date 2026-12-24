import Link from "@/i18n/Link";
import { ArrowRight, Check, Plus } from "@/components/ui/Icons";
import { PlanCover } from "@/components/home/plans/PlanCover";
import { saving, type Plan } from "@/content/plans";
import type { CSSProperties } from "react";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** One plan: cover, who it is for, what is inside, price, and an openable sample day. */
export function PlanCard({ plan, index, className = "" }: { plan: Plan; index: number; className?: string }) {
  const total = plan.sampleDay.reduce((sum, m) => sum + m.kcal, 0);
  return (
    <article
      className={`plan-in flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card transition-shadow hover:shadow-[0_24px_48px_-24px_rgb(7_28_55/0.4)] ${className}`}
      style={{ ["--i" as string]: index } as CSSProperties}
    >
      <PlanCover plan={plan} />

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="font-display text-xl font-extrabold leading-tight tracking-tight">{plan.name}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted md:min-h-[2.8rem]">{plan.forWho}</p>

        <ul className="mt-4 space-y-2">
          {plan.inside.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <Check width={16} height={16} className="mt-0.5 shrink-0 text-accent" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-5 md:flex-row md:items-end md:justify-between md:gap-3">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-extrabold leading-none">{rupee(plan.price)}</span>
              {plan.was > plan.price && <span className="text-sm text-muted line-through">{rupee(plan.was)}</span>}
            </p>
            {plan.was > plan.price && <p className="mt-1.5 text-xs font-extrabold uppercase tracking-[0.1em] text-accent-text">Save {saving(plan)}%</p>}
          </div>
          <Link href={`/diet-plans/${plan.id}`} className="btn-brick !min-h-11 !px-4 md:shrink-0">
            View plan <ArrowRight width={15} height={15} />
          </Link>
        </div>

        <details className="group mt-4 border-t border-line pt-3">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between text-xs font-extrabold uppercase tracking-[0.12em] text-foreground/80 transition-colors hover:text-accent-text [&::-webkit-details-marker]:hidden">
            See a sample day
            <Plus width={16} height={16} className="text-accent transition-transform group-open:rotate-45" />
          </summary>
          <ol className="mt-2 divide-y divide-line">
            {plan.sampleDay.map((m) => (
              <li key={m.time} className="grid grid-cols-[4.2rem_1fr_auto] gap-3 py-2.5 text-sm">
                <span className="font-semibold text-muted">{m.time}</span>
                <span>{m.meal}</span>
                <span className="text-xs font-bold text-muted">{m.kcal}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-muted">About {total.toLocaleString("en-IN")} kcal for the day. Example only; your plan is built for you.</p>
        </details>
      </div>
    </article>
  );
}
