import type { CSSProperties, ReactNode } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { Check } from "@/components/ui/Icons";

/** Place in the opening sequence: 0 first, then 1, 2 ... (see dashboard.css) */
export const order = (i: number) => ({ ["--i" as string]: i }) as CSSProperties;

export function DashHeading({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-9">
      <div>
        <h1 className="dash-rise font-display text-3xl font-extrabold leading-[1.1] tracking-tight md:text-5xl"><RiseText text={title} /></h1>
        {sub && <p className="mt-2 text-muted md:text-lg">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export const Card = ({ children, className = "", i = 0, id }: { children: ReactNode; className?: string; i?: number; id?: string }) => (
  <section id={id} className={`dash-in rounded-2xl border border-line bg-card p-5 md:p-7 ${className}`} style={order(i)}>{children}</section>
);

export const CardTitle = ({ children }: { children: ReactNode }) => <h2 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">{children}</h2>;

export function Bar({ pct, label, onDark = false }: { pct: number; label?: string; onDark?: boolean }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={label} className={`h-1.5 overflow-hidden rounded-[2px] ${onDark ? "bg-white/20" : "bg-foreground/10"}`}>
      <i className="dash-bar block h-full rounded-[2px] bg-accent" style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

/** A ring that fills up, with a number in the middle */
export function Ring({ pct, label, children, className = "size-32" }: { pct: number; label: string; children: ReactNode; className?: string }) {
  const p = Math.min(100, Math.max(0, pct));
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p)} aria-label={label} className={`relative grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="9" />
        {p > 0 && <circle className="dash-ring" cx="50" cy="50" r="42" fill="none" stroke="var(--accent)" strokeWidth="9" strokeDasharray={`${(p / 100) * 264} 264`} />}
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}

/** The square that fills with a tick (meals, groceries, workouts) */
export const TickBox = ({ on, small = false }: { on: boolean; small?: boolean }) => (
  <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-[3px] border-2 transition-colors ${small ? "size-5" : "size-7"} ${on ? "border-accent bg-accent text-white" : "border-line-strong"}`}>
    {on && <Check width={small ? 12 : 16} height={small ? 12 : 16} strokeWidth={3} className="dash-tick" />}
  </span>
);

/** Quiet placeholder shown until the browser knows today's date (avoids a server/client mismatch) */
export const Skeleton = () => <div aria-hidden="true" className="min-h-[60vh]" />;
