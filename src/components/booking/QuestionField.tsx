"use client";

import type { ReactNode } from "react";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { Info } from "@/components/ui/Icons";
import type { Question } from "@/content/booking";
import type { Answer } from "@/lib/booking";

const input =
  "min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus-visible:outline-offset-0 aria-invalid:border-accent";
const labelCls = "block text-[0.95rem] font-bold leading-snug";

const Optional = () => <span className="ml-1.5 text-xs font-normal text-muted">optional</span>;

/** Only digits and one dot, so stray letters cannot break a number */
const numeric = (v: string) => v.replace(",", ".").replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 6);

/** One question from src/content/booking.ts, drawn by its type, with its hint, error and note. */
export function QuestionField({ q, value, error, onChange }: { q: Question; value: Answer | undefined; error?: string; onChange: (v: Answer) => void }) {
  const id = `q-${q.id}`;
  const text = typeof value === "string" ? value : "";
  const picked = Array.isArray(value) ? value : value ? [value] : [];
  const describedBy = [error && `${id}-err`, q.hint && (q.options || !error) && `${id}-hint`].filter(Boolean).join(" ") || undefined;

  const messages = (
    <>
      {error && <p id={`${id}-err`} role="alert" className="mt-1.5 text-sm font-semibold text-accent-text">{error}</p>}
      {q.note && picked.some((p) => q.note!.is.includes(p)) && (
        <p role="status" className="mt-3 flex items-start gap-2.5 rounded-[3px] bg-accent/10 p-3.5 text-sm leading-relaxed">
          <Info width={18} height={18} className="mt-0.5 shrink-0 text-accent" /> {q.note.text}
        </p>
      )}
    </>
  );
  const hint = q.hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{q.hint}</p>;

  if (q.type === "slot") {
    return (
      <fieldset id={id} tabIndex={-1} aria-describedby={describedBy} aria-invalid={error ? true : undefined} className="min-w-0 outline-none">
        <legend className={labelCls}>{q.label}</legend>
        {messages}
        <SlotPicker name={id} value={text} onChange={onChange} />
      </fieldset>
    );
  }

  if (q.options) {
    const many = q.type === "many";
    const toggle = (opt: string) => {
      if (!many) return onChange(opt);
      if (picked.includes(opt)) return onChange(picked.filter((p) => p !== opt));
      // "None of these" clears the rest, and picking anything else clears it
      onChange(opt === q.none ? [opt] : [...picked.filter((p) => p !== q.none), opt]);
    };
    return (
      <fieldset id={id} tabIndex={-1} aria-describedby={describedBy} aria-invalid={error ? true : undefined} className="min-w-0 outline-none">
        <legend className={labelCls}>{q.label}{!q.required && <Optional />}</legend>
        {hint}
        <div className="mt-2.5 flex flex-wrap gap-2">
          {q.options.map((o) => (
            <label
              key={o.id}
              className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[3px] border border-line-strong bg-background px-4 text-sm font-semibold transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input type={many ? "checkbox" : "radio"} name={id} value={o.id} checked={picked.includes(o.id)} onChange={() => toggle(o.id)} className="size-4 shrink-0 accent-[#db4642] outline-none" />
              {o.label}
            </label>
          ))}
        </div>
        {messages}
      </fieldset>
    );
  }

  const shared = {
    id,
    value: text,
    placeholder: q.placeholder,
    autoComplete: q.autoComplete ?? "off",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    "aria-required": q.required || undefined,
  };
  let control: ReactNode;
  if (q.type === "area") {
    control = <textarea {...shared} rows={3} maxLength={1500} onChange={(e) => onChange(e.target.value)} className={`${input} block resize-y py-3 leading-relaxed`} />;
  } else if (q.type === "mobile") {
    control = (
      <div className="flex">
        <span aria-hidden="true" className="grid min-h-12 place-items-center rounded-l-[3px] border border-r-0 border-line-strong bg-foreground/[0.05] px-3 text-sm font-bold text-muted">+91</span>
        <input {...shared} type="tel" inputMode="numeric" maxLength={16} onChange={(e) => onChange(e.target.value.replace(/[^\d\s+-]/g, ""))} className={`${input} rounded-l-none`} />
      </div>
    );
  } else if (q.type === "number") {
    control = (
      <div className="relative">
        <input {...shared} type="text" inputMode="decimal" onChange={(e) => onChange(numeric(e.target.value))} className={`${input} pr-16`} />
        {q.unit && <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">{q.unit}</span>}
      </div>
    );
  } else {
    control = <input {...shared} type={q.type === "email" ? "email" : "text"} inputMode={q.type === "email" ? "email" : undefined} maxLength={200} onChange={(e) => onChange(e.target.value)} className={input} />;
  }
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{q.label}{q.unit && <span className="sr-only"> in {q.unit}</span>}{!q.required && <Optional />}</label>
      <div className="mt-2.5">{control}</div>
      {!error && hint}
      {messages}
    </div>
  );
}
