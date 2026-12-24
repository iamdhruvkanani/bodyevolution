/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition, type ComponentProps, type ReactNode } from "react";
import { ArrowRight, Check, Close } from "@/components/ui/Icons";
import type { Result } from "@/admin/types";
import { inputCls, order, smallBtn } from "./look";

export { inputCls, order, smallBtn };

/* The pieces every admin screen is made of. English only, and never touched by the site's own wording changes. */

export const textBtn = "inline-flex min-h-10 items-center gap-2 text-sm font-bold text-accent-text underline underline-offset-4 hover:no-underline disabled:opacity-50";

/* -------------------------------------------------------------- messages */
type Note = { id: number; text: string; bad: boolean };
let notes: Note[] = [];
const none: Note[] = [];
const ears = new Set<() => void>();
const tell = () => ears.forEach((f) => f());
export function toast(text: string, bad = false) {
  const n = { id: Date.now() + Math.random(), text, bad };
  notes = [...notes.slice(-2), n];
  tell();
  setTimeout(() => {
    notes = notes.filter((x) => x.id !== n.id);
    tell();
  }, bad ? 7000 : 3200);
}
export function Toasts() {
  const all = useSyncExternalStore((f) => (ears.add(f), () => void ears.delete(f)), () => notes, () => none);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-5 lg:bottom-8">
      {all.map((n) => (
        <p key={n.id} className={`adm-pop flex max-w-md items-center gap-3 rounded-[3px] px-5 py-3.5 text-sm font-semibold text-white shadow-card ring-1 ring-white/15 ${n.bad ? "bg-[#a92a27]" : "bg-[#071c37]"}`}>
          {!n.bad && <Check width={17} height={17} strokeWidth={3} className="shrink-0 text-[#ef7873]" />}{n.text}
        </p>
      ))}
    </div>
  );
}

/** Runs a server action and says how it went. `busy` while it is on its way. */
export function useAct() {
  const [busy, start] = useTransition();
  const run = <R extends Result>(fn: () => Promise<R>, said = "Saved", then?: (r: R) => void) =>
    start(async () => {
      try {
        const r = await fn();
        if (r.ok) toast(r.note ?? said);
        else toast(r.error, true);
        if (r.ok) then?.(r);
      } catch (e) {
        if (typeof (e as { digest?: string }).digest === "string") throw e; // a redirect, e.g. after signing out
        toast("No connection. Please try again.", true);
      }
    });
  return [busy, run] as const;
}

/** For an "Add" window: opens by a button, or by a link that ends in ?new=1. That part of the address goes away again, so going back does not open it twice. */
export function useAsked() {
  const asked = useSearchParams().get("new") === "1", [was, setWas] = useState(false), [open, setOpen] = useState(false);
  if (asked !== was) {
    setWas(asked);
    if (asked) setOpen(true);
  }
  useEffect(() => {
    if (!asked) return;
    const u = new URL(location.href);
    if (u.searchParams.get("new") !== "1") return;
    u.searchParams.delete("new");
    window.history.replaceState(null, "", u.pathname + u.search);
  }, [asked]);
  return [open, setOpen] as const;
}

/* ---------------------------------------------------------------- layout */
export function Head({ title, sub, right, back }: { title: string; sub?: ReactNode; right?: ReactNode; back?: [href: string, label: string] }) {
  return (
    <header className="mb-7 md:mb-9">
      {back && <Link href={back[0]} className="mb-3 inline-flex min-h-9 items-center gap-2 text-sm font-bold text-muted transition-colors hover:text-foreground"><ArrowRight width={15} height={15} className="rotate-180" />{back[1]}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="dash-in font-display text-3xl font-extrabold leading-[1.1] tracking-tight [overflow-wrap:anywhere] md:text-[2.75rem]">{title}</h1>
          {sub && <p className="dash-in mt-2 max-w-2xl text-muted md:text-lg" style={order(1)}>{sub}</p>}
        </div>
        {right && <div className="flex flex-wrap items-center gap-2 sm:gap-3">{right}</div>}
      </div>
    </header>
  );
}
export const Panel = ({ title, right, children, className = "", i = 0, id }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; i?: number; id?: string }) => (
  <section id={id} className={`dash-in rounded-2xl border border-line bg-card p-5 md:p-7 ${className}`} style={order(i)}>
    {title && <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><h2 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">{title}</h2>{right}</div>}
    {children}
  </section>
);
export const Empty = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="grid justify-items-start gap-4 rounded-2xl border border-dashed border-line-strong p-6 text-muted md:p-8"><p>{children}</p>{action}</div>
);

const tones = { good: "bg-[#1d7a4c]/12 text-[#17663f] dark-good", wait: "bg-[#b7791f]/15 text-[#8a5a10] dark-wait", bad: "bg-accent/12 text-accent-text", plain: "bg-foreground/[0.07] text-muted" };
export const Tag = ({ tone = "plain", children }: { tone?: keyof typeof tones; children: ReactNode }) => <span className={`inline-flex whitespace-nowrap rounded-[3px] px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
export const stateTone = (s: string): keyof typeof tones => (["confirmed", "paid", "active", "done"].includes(s) ? "good" : ["waiting", "lead", "paused"].includes(s) ? "wait" : ["missed", "refunded"].includes(s) ? "bad" : "plain");

/** Small buttons in a row, one picked */
export function Pills<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string, number?][]; label: string }) {
  return (
    <div role="group" aria-label={label} className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      {options.map(([id, text, n]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className="flex min-h-11 shrink-0 items-center gap-2 rounded-[3px] border border-line-strong px-4 text-sm font-bold text-muted transition-colors hover:border-accent hover:text-foreground aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white">
          {text}{n !== undefined && n > 0 && <span className="tabular-nums opacity-75">{n}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- fields */
export function Field({ label, hint, error, children, className = "" }: { label: ReactNode; hint?: ReactNode; error?: string; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: true }) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">{label}</label>
      {children({ id, ...(hint || error ? { "aria-describedby": `${id}-h` } : {}), ...(error ? { "aria-invalid": true as const } : {}) })}
      {(hint || error) && <p id={`${id}-h`} className={`mt-1.5 text-sm ${error ? "font-semibold text-accent-text" : "text-muted"}`}>{error ?? hint}</p>}
    </div>
  );
}
export const Text = ({ label, hint, error, className, ...p }: { label: ReactNode; hint?: ReactNode; error?: string } & ComponentProps<"input">) => <Field label={label} hint={hint} error={error} className={className}>{(a) => <input {...p} {...a} className={inputCls} />}</Field>;
/** Grows with what is written in it */
export const Area = ({ label, hint, error, className, rows = 3, ...p }: { label: ReactNode; hint?: ReactNode; error?: string } & ComponentProps<"textarea">) => <Field label={label} hint={hint} error={error} className={className}>{(a) => <textarea rows={rows} {...p} {...a} className={`${inputCls} block resize-y py-3 leading-relaxed [field-sizing:content]`} />}</Field>;
export const Select = ({ label, hint, error, className, children, ...p }: { label: ReactNode; hint?: ReactNode; error?: string } & ComponentProps<"select">) => <Field label={label} hint={hint} error={error} className={className}>{(a) => <select {...p} {...a} className={inputCls}>{children}</select>}</Field>;

export function Toggle({ label, hint, on, onChange, disabled }: { label: ReactNode; hint?: ReactNode; on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-5">
      <span className="min-w-0"><label htmlFor={id} className="block cursor-pointer font-bold">{label}</label>{hint && <span id={`${id}-h`} className="mt-1 block text-sm text-muted">{hint}</span>}</span>
      <button id={id} type="button" role="switch" aria-checked={on} aria-describedby={hint ? `${id}-h` : undefined} disabled={disabled} onClick={() => onChange(!on)} className="group relative h-8 w-14 shrink-0 rounded-[5px] bg-foreground/20 transition-colors after:absolute after:-inset-2 aria-checked:bg-accent disabled:opacity-50">
        <span className="absolute left-1 top-1 size-6 rounded-[3px] bg-white shadow transition-transform duration-300 group-aria-checked:translate-x-6" />
      </button>
    </div>
  );
}

/** Asks once more before something that cannot be undone */
export function Sure({ children, ask, yes, onYes, className = smallBtn, disabled }: { children: ReactNode; ask: ReactNode; yes: string; onYes: () => void; className?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" disabled={disabled} onClick={() => setOpen(true)} className={className}>{children}</button>
      {open && (
        <Dialog title="Are you sure?" onClose={() => setOpen(false)}>
          <p className="text-muted">{ask}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => { setOpen(false); onYes(); }} className="btn-brick">{yes}</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-brick btn-brick--outline">Keep it</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

export function Dialog({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = box.current;
    if (el && !el.open) el.showModal();
    // Next keeps the last screen hidden for a while. A window left open there would block every click on the new one.
    return () => el?.close();
  }, []);
  return (
    <dialog ref={box} aria-labelledby={id} onClose={() => !box.current?.open && onClose()} onClick={(e) => e.target === box.current && box.current?.close()} className={`adm-dialog m-auto max-h-[88dvh] w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-line bg-background p-0 text-foreground shadow-card backdrop:bg-[#071c37]/60 ${wide ? "max-w-4xl" : "max-w-lg"}`}>
      <div className="p-5 md:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={id} className="font-display text-2xl font-extrabold tracking-tight">{title}</h2>
          <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-[3px] text-muted hover:text-foreground"><Close width={20} height={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/** The bar that appears at the bottom while something is not saved yet */
export function SaveBar({ dirty, busy, onSave, onUndo, label = "Save and publish" }: { dirty: boolean; busy: boolean; onSave: () => void; onUndo: () => void; label?: string }) {
  useEffect(() => {
    if (!dirty) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    // Links inside the admin do not reload the page, so ask before following one
    const link = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.target !== "_blank" && !e.metaKey && !e.ctrlKey && !window.confirm("Leave without saving your changes?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", stay);
    document.addEventListener("click", link, true);
    return () => {
      window.removeEventListener("beforeunload", stay);
      document.removeEventListener("click", link, true);
    };
  }, [dirty]);
  if (!dirty) return null;
  return (
    <div className="adm-bar sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#071c37] p-3 pl-5 text-white shadow-card ring-1 ring-white/15 lg:bottom-6">
      <p className="text-sm font-semibold">Not saved yet</p>
      <div className="flex gap-2">
        <button type="button" onClick={onUndo} disabled={busy} className="min-h-11 rounded-[3px] px-4 text-sm font-bold text-white/80 hover:text-white">Undo</button>
        <button type="button" onClick={onSave} disabled={busy} className="btn-brick disabled:opacity-60">{busy ? "Saving" : label}</button>
      </div>
    </div>
  );
}
