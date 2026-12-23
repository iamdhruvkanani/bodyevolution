import Link from "@/i18n/Link";
import { levels, type Program } from "@/content/programs";

const rupee = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** All shown programs side by side. Price per week tells programs of different lengths apart. */
export function ProgramTable({ list }: { list: Program[] }) {
  return (
    <div className="relative -mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <table className="w-full min-w-[54rem] border-collapse text-left text-sm">
        <caption className="sr-only">Compare workout programs: level, where, length, days per week, session length, equipment, price and price per week</caption>
        <thead>
          <tr className="border-b-2 border-foreground/80 text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">
            {["Program", "Level", "Where", "Length", "Days / week", "Session", "You need"].map((h) => (
              <th key={h} scope="col" className="py-3 pr-4">{h}</th>
            ))}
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
              <td className="py-4 pr-4 text-muted">{levels.find((l) => l.id === p.level)?.label}</td>
              <td className="py-4 pr-4 text-muted">{p.where === "home" ? "Home" : "Gym"}</td>
              <td className="py-4 pr-4 text-muted">{p.weeks} weeks</td>
              <td className="py-4 pr-4 text-muted">{p.daysPerWeek}</td>
              <td className="py-4 pr-4 text-muted">{p.minutes} min</td>
              <td className="py-4 pr-4 text-muted">{p.equipment}</td>
              <td className="py-4 pr-4 text-right font-display font-extrabold">{rupee(p.price)}</td>
              <td className="py-4 pr-4 text-right font-semibold text-muted">{rupee(Math.round(p.price / p.weeks))}</td>
              <td className="py-4 text-right">
                <Link href={`/workout-programs/${p.id}`} aria-label={`View ${p.name}`} className="text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-accent-text hover:underline">View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
