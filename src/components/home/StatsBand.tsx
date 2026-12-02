import { CountUp } from "@/components/home/stats/CountUp";
import { plans } from "@/content/plans";
import { programs } from "@/content/programs";
import { reviewStats } from "@/content/reviews";
import { manualStats } from "@/content/stats";

/**
 * Four facts in a strip. Only the client count is typed by hand (src/content/stats.ts);
 * the rest are counted from the site's own content, so they cannot drift from the truth.
 */
export function StatsBand() {
  const r = reviewStats();
  const items: { label: string; value: number; decimals?: number; suffix?: string; note?: string }[] = [
    { label: manualStats.clients.label, value: manualStats.clients.value, suffix: manualStats.clients.suffix },
    { label: "Diet plans", value: plans.length, note: "for 4 goals" },
    { label: "Workout programs", value: programs.length, note: "home and gym" },
    ...(r.count > 0
      ? [{ label: "Average rating", value: Number(r.average.toFixed(1)), decimals: 1, suffix: "/5", note: `from ${r.count} reviews` }]
      : []),
  ];

  return (
    <section aria-label="Highlights" className="bg-panel text-white">
      <div className="container-page py-10 md:py-14">
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {items.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col px-3 py-5 md:px-8 md:py-2 ${i === 0 ? "md:pl-0" : ""} ${i % 2 === 1 ? "border-l border-white/12" : ""} ${i > 1 ? "border-t border-white/12 md:border-t-0" : ""} ${i > 0 ? "md:border-l md:border-white/12" : ""}`}
            >
              <span aria-hidden="true" className="mb-4 flex gap-1">
                <i className="h-[3px] w-5 rounded-[1px] bg-accent" />
                <i className="h-[3px] w-2.5 rounded-[1px] bg-accent" />
              </span>
              <dd className="order-2 font-display text-4xl font-extrabold leading-none tracking-tight tabular-nums md:text-5xl">
                <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </dd>
              <dt className="order-3 mt-3 text-[0.6875rem] font-extrabold uppercase tracking-[0.16em] text-white/80">{s.label}</dt>
              {s.note && <p className="order-4 mt-1 text-xs text-white/50">{s.note}</p>}
            </div>
          ))}
        </dl>
        {manualStats.clients.sample && <p className="mt-6 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-white/40">Sample figures for design review</p>}
      </div>
    </section>
  );
}
