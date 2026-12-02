import type { ReactNode } from "react";

export function DashHeading({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{title}</h1>
        {sub && <p className="mt-1.5 text-sm text-muted md:text-base">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-line bg-card p-5 shadow-card md:p-6 ${className}`}>{children}</div>
);

export function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4 shadow-card md:p-5">
      <p className="text-[0.6875rem] font-extrabold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold leading-none tabular-nums md:text-4xl">{value}</p>
      {note && <p className="mt-1.5 text-xs text-muted">{note}</p>}
    </div>
  );
}

export function Bar({ pct, label }: { pct: number; label?: string }) {
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={label} className="h-2 overflow-hidden rounded-[2px] bg-foreground/10">
      <i className="block h-full rounded-[2px] bg-accent transition-[width] duration-500" style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

/** Quiet placeholder shown until the browser knows today's date (avoids a server/client mismatch) */
export const Skeleton = () => <div aria-hidden="true" className="min-h-[60vh]" />;
