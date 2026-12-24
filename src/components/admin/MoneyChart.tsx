/** @jsxImportSource react */
"use client";

import { useState } from "react";
import { order } from "@/components/admin/kit";
import { rupee } from "@/admin/types";

/** Money in, month by month. One colour, one measure. Point at or tab to a bar to read it. */
export function MoneyChart({ months }: { months: { label: string; full: string; total: number }[] }) {
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(1, ...months.map((m) => m.total));
  const i = at ?? months.length - 1;
  return (
    <div>
      <p className="text-sm text-muted">{months[i].full}</p>
      <p className="mt-1 font-display text-4xl font-extrabold tabular-nums leading-none tracking-tight">{rupee(months[i].total)}</p>
      <ul className="mt-6 flex h-32 items-end gap-2 border-b border-line-strong" onPointerLeave={() => setAt(null)}>
        {months.map((m, n) => (
          <li key={m.full} className="h-full flex-1">
            <button type="button" aria-label={`${m.full}: ${rupee(m.total)}`} onPointerEnter={() => setAt(n)} onFocus={() => setAt(n)} onBlur={() => setAt(null)} onClick={() => setAt(n)} className="group flex h-full w-full items-end justify-center">
              <span className={`adm-col block w-full max-w-11 rounded-t-[4px] transition-colors ${n === i ? "bg-accent" : "bg-accent/35 group-hover:bg-accent/60"}`} style={{ ...order(n), height: m.total ? `${Math.max(3, (m.total / top) * 100)}%` : "2px" }} />
            </button>
          </li>
        ))}
      </ul>
      <ul aria-hidden="true" className="mt-2 flex gap-2 text-center text-xs text-muted">{months.map((m) => <li key={m.full} className="flex-1">{m.label}</li>)}</ul>
    </div>
  );
}
