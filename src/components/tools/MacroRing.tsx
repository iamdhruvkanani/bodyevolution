import type { Macros } from "@/lib/calculators";
import { macroInfo } from "@/content/tools";

const R = 42;
const C = 2 * Math.PI * R;
const GAP = 2.5;

/** The day's calories as a ring in three parts. Always sits on a navy panel, beside the numbers. */
export function MacroRing({ macros, className = "" }: { macros: Macros; className?: string }) {
  const keys = ["protein", "carbs", "fat"] as const;
  const arcs = keys.map((key, i) => {
    const before = keys.slice(0, i).reduce((sum, k) => sum + macros[k].share * C, 0);
    return { key, before, len: macros[key].share * C };
  });
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 100" className="block size-full -rotate-90" aria-hidden="true">
        {arcs.map(({ key, before, len }) => (
          <circle
            key={key}
            cx="50" cy="50" r={R} fill="none" stroke={macroInfo[key].color} strokeWidth="11"
            strokeDasharray={`${Math.max(0, len - GAP)} ${C}`}
            strokeDashoffset={-before}
            className="transition-[stroke-dasharray,stroke-dashoffset] duration-500"
          />
        ))}
      </svg>
      <p className="absolute inset-0 grid place-content-center text-center">
        <span className="block font-display text-2xl font-extrabold leading-none tabular-nums sm:text-3xl">{macros.kcal.toLocaleString("en-IN")}</span>
        <span className="mt-1 block text-xs font-semibold text-white/65">kcal a day</span>
      </p>
    </div>
  );
}
