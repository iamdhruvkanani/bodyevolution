"use client";

import { useId, useState } from "react";

const cls = "min-h-13 w-full rounded-[3px] border border-line-strong bg-background px-4 pr-18 text-base outline-none transition-colors focus:border-accent aria-invalid:border-accent";

/** A password box with Show and Hide. Give value + onChange, or a name for a plain form. */
export function PasswordField({ label, hint, error, value, onChange, ...p }: { label: string; hint?: string; error?: string; value?: string; onChange?: (v: string) => void; name?: string; autoComplete: "current-password" | "new-password" }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="block text-[0.95rem] font-bold">{label}{hint && <span className="font-normal text-muted"> {hint}</span>}</label>
      <div className="relative mt-2">
        <input id={id} type={show ? "text" : "password"} required maxLength={200} value={value} onChange={onChange && ((e) => onChange(e.target.value))} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} className={cls} {...p} />
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label="Show password" className="absolute inset-y-0 right-1 min-w-16 text-sm font-bold text-accent-text">{show ? "Hide" : "Show"}</button>
      </div>
      {error && <p id={`${id}-e`} role="alert" className="mt-2 text-sm font-semibold text-accent-text">{error}</p>}
    </div>
  );
}
