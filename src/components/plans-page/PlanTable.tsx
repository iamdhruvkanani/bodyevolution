import Link from "@/i18n/Link";
import { DietMark } from "@/components/home/plans/DietMark";
import { goals, type Plan } from "@/content/plans";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** All shown plans side by side. Price per week is what really tells plans apart. */
export function PlanTable({ list }: { list: Plan[] }) {
  return (
    <div className="relative -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
        <caption className="sr-only">Compare diet plans: goal, length, food style, price and price per week</caption>
        <thead>
          <tr className="border-b-2 border-foreground/80 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">
            <th scope="col" className="py-3 pr-4">Plan</th>
            <th scope="col" className="py-3 pr-4">Goal</th>
            <th scope="col" className="py-3 pr-4">Length</th>
            <th scope="col" className="py-3 pr-4">Food</th>
            <th scope="col" className="py-3 pr-4 text-right">Price</th>
            <th scope="col" className="py-3 pr-4 text-right">Per week</th>
            <th scope="col" className="py-3"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {list.map((p) => (
            <tr key={p.id} className="border-b border-line transition-colors hover:bg-foreground/[0.03]">
              <th scope="row" className="py-4 pr-4 font-display text-[0.95rem] font-bold">
                {p.name}
                {p.tag && <span className="ml-2 rounded-[2px] bg-accent/12 px-1.5 py-0.5 align-middle text-[0.5625rem] font-extrabold uppercase tracking-wider text-accent-text">{p.tag}</span>}
              </th>
              <td className="py-4 pr-4 text-muted">{goals.find((g) => g.id === p.goal)?.label}</td>
              <td className="py-4 pr-4 text-muted">{p.weeks} weeks</td>
              <td className="py-4 pr-4">
                <span className="flex gap-1.5">{p.diet.map((d) => <DietMark key={d} kind={d} />)}</span>
              </td>
              <td className="py-4 pr-4 text-right font-display font-extrabold">{rupee(p.price)}</td>
              <td className="py-4 pr-4 text-right font-semibold text-muted">{rupee(Math.round(p.price / p.weeks))}</td>
              <td className="py-4 text-right">
                <Link href={`/diet-plans/${p.id}`} aria-label={`View ${p.name}`} className="text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-accent-text hover:underline">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
