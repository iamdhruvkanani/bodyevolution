/** @jsxImportSource react */
"use client";

import Image from "next/image";
import { createContext, use, useState } from "react";
import type { Field as F, ListOf } from "@/admin/fields";
import type { Part } from "@/admin/screens";
import { Area, Panel, Pills, SaveBar, Select, Sure, Tag, Text, Toggle, inputCls, smallBtn, useAct } from "@/components/admin/kit";
import { PhotoField, PhotoShelf, type Pic } from "@/components/admin/PhotoField";
import { ChevronDown, Close, Plus } from "@/components/ui/Icons";
import { resetPart, savePart, undoChange } from "@/server/actions/content";

type Obj = Record<string, unknown>;
type Bad = { at: string; message: string }[];
const Problems = createContext<Bad>([]);
const join = (a: string, b: string | number) => (a ? `${a}.${b}` : `${b}`);
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const makeKey = () => Math.random().toString(36).slice(2);
/** One stable key per row, so moving rows keeps what is open and typed */
function useKeys(n: number) {
  const [keys, setKeys] = useState<string[]>(() => Array.from({ length: n }, makeKey));
  const now = keys.length === n ? keys : keys.length > n ? keys.slice(0, n) : [...keys, ...Array.from({ length: n - keys.length }, (_, i) => `x${keys.length + i}`)];
  return [now, setKeys] as const;
}
const move = <T,>(a: T[], i: number, to: number) => { const c = [...a]; const [x] = c.splice(i, 1); c.splice(to, 0, x); return c; };

const RowTools = ({ i, n, name, onMove, onRemove, sure = false }: { i: number; n: number; name: string; onMove: (to: number) => void; onRemove?: () => void; sure?: boolean }) => (
  <span className="flex shrink-0 items-center">
    <button type="button" disabled={i === 0} aria-label={`Move ${name} up`} onClick={() => onMove(i - 1)} className="grid size-10 place-items-center text-muted hover:text-accent-text disabled:opacity-25"><ChevronDown width={17} height={17} className="rotate-180" /></button>
    <button type="button" disabled={i === n - 1} aria-label={`Move ${name} down`} onClick={() => onMove(i + 1)} className="grid size-10 place-items-center text-muted hover:text-accent-text disabled:opacity-25"><ChevronDown width={17} height={17} /></button>
    {onRemove && (sure
      ? <Sure className="grid size-10 place-items-center text-muted hover:text-accent-text" ask={`This removes ${name}. You can still bring it back from Earlier versions.`} yes="Remove it" onYes={onRemove}><Close width={16} height={16} /><span className="sr-only">Remove {name}</span></Sure>
      : <button type="button" aria-label={`Remove ${name}`} onClick={onRemove} className="grid size-10 place-items-center text-muted hover:text-accent-text"><Close width={16} height={16} /></button>)}
  </span>
);

/* ---------------------------------------------------------- one control */
function One({ f, value, onChange, at, all, set }: { f: F; value: unknown; onChange: (v: unknown) => void; at: string; all: Obj; set: (k: string, v: unknown) => void }) {
  const error = use(Problems).find((p) => p.at === at)?.message;
  const base = { label: f.label, hint: f.hint, error };
  switch (f.type) {
    case "text":
      return f.long ? <Area {...base} value={String(value ?? "")} placeholder={f.placeholder} onChange={(e) => onChange(e.target.value)} /> : <Text {...base} value={String(value ?? "")} placeholder={f.placeholder} maxLength={f.max ?? 300} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return (
        <Text {...base} label={f.unit ? <>{f.label} <span className="font-normal text-muted">({f.unit})</span></> : f.label} inputMode="decimal" value={value === undefined || value === null ? "" : String(value)} onChange={(e) => {
          const v = e.target.value.replace(/[^\d.]/g, "");
          onChange(v === "" ? null : v.endsWith(".") ? v : Number(v));
        }} />
      );
    case "toggle":
      return <Toggle label={f.label} hint={f.hint} on={value === true} onChange={onChange} />;
    case "pick":
      return <Select {...base} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>{!value && <option value="">Choose</option>}{f.options.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</Select>;
    case "picks": {
      const on = (value as string[] | undefined) ?? [];
      const toggle = (id: string) => onChange(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
      return (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-bold">{f.label}</legend>
          <div className="flex flex-wrap gap-2">{f.options.map(([id, l]) => <label key={id} className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[3px] border border-line-strong bg-background px-3.5 text-sm font-semibold has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="checkbox" checked={on.includes(id)} onChange={() => toggle(id)} className="size-4 accent-[#db4642] outline-none" />{l}</label>)}</div>
          {(error || f.hint) && <p className={`mt-1.5 text-sm ${error ? "font-semibold text-accent-text" : "text-muted"}`}>{error ?? f.hint}</p>}
        </fieldset>
      );
    }
    case "photo":
      return <PhotoField {...base} value={value as string | undefined} onChange={onChange} required={f.required} focus={f.focus ? (all[f.focus] as string | undefined) : undefined} onFocus={f.focus ? (v) => set(f.focus!, v) : undefined} />;
    case "link":
      return <Text {...base} type="text" inputMode="url" placeholder="https:// or /page" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "date":
      return <Text {...base} type="date" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "group":
      return <fieldset className="min-w-0 border-t border-line pt-5"><legend className="float-left mb-4 w-full font-display text-lg font-extrabold">{f.label}</legend><div className="clear-both"><Fields all={f.fields} value={(value as Obj) ?? {}} onChange={onChange} at={at} /></div></fieldset>;
    case "lines":
      return <Lines f={f} value={(value as string[]) ?? []} onChange={onChange} error={error} />;
    case "week": {
      const v = (value as (string | null)[]) ?? [];
      return (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-bold">{f.label}</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{DAYS.map((d, i) => <label key={d} className="block"><span className="mb-1 block text-xs font-semibold text-muted">{d}</span><input value={v[i] ?? ""} placeholder="Rest" maxLength={60} onChange={(e) => onChange(DAYS.map((_, j) => (j === i ? e.target.value : v[j]) || null))} className={inputCls} /></label>)}</div>
          <p className={`mt-1.5 text-sm ${error ? "font-semibold text-accent-text" : "text-muted"}`}>{error ?? f.hint}</p>
        </fieldset>
      );
    }
    case "pairs": {
      const v = (value as string[][]) ?? [];
      const put = (i: number, j: number, t: string) => onChange(v.map((r, k) => (k === i ? (j ? [r[0], t] : [t, r[1]]) : r)));
      return (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-sm font-bold">{f.label}</legend>
          <ul className="space-y-2">{v.map((r, i) => <li key={i} className="flex items-center gap-2"><input aria-label={`${f.heads[0]} ${i + 1}`} placeholder={f.heads[0]} value={r[0]} onChange={(e) => put(i, 0, e.target.value)} className={inputCls} /><input aria-label={`${f.heads[1]} ${i + 1}`} placeholder={f.heads[1]} value={r[1]} onChange={(e) => put(i, 1, e.target.value)} className={inputCls} /><button type="button" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(v.filter((_, k) => k !== i))} className="grid size-10 shrink-0 place-items-center text-muted hover:text-accent-text"><Close width={16} height={16} /></button></li>)}</ul>
          <button type="button" onClick={() => onChange([...v, ["", ""]])} className={`${smallBtn} mt-2`}><Plus width={15} height={15} />{f.add}</button>
        </fieldset>
      );
    }
    case "list":
      return <fieldset className="min-w-0"><legend className="mb-3 text-sm font-bold">{f.label}</legend>{f.hint && <p className="-mt-1 mb-3 text-sm text-muted">{f.hint}</p>}<Rows f={f} value={(value as Obj[]) ?? []} onChange={onChange} at={at} inner /></fieldset>;
  }
}

function Fields({ all, value, onChange, at }: { all: F[]; value: Obj; onChange: (v: Obj) => void; at: string }) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return <div className="grid gap-x-5 gap-y-5 md:grid-cols-2">{all.map((f) => <div key={f.name} className={`min-w-0 ${f.half ? "" : "md:col-span-2"}`}><One f={f} value={value[f.name]} onChange={(v) => set(f.name, v)} all={value} set={set} at={join(at, f.name)} /></div>)}</div>;
}

/** A list of plain lines */
function Lines({ f, value, onChange, error }: { f: { label: string; hint?: string; add: string; max?: number; long?: boolean }; value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const [keys, setKeys] = useKeys(value.length);
  return (
    <fieldset className="min-w-0">
      {f.label && <legend className="mb-2 text-sm font-bold">{f.label}</legend>}
      <ul className="space-y-2">
        {value.map((t, i) => (
          <li key={keys[i]} className="flex items-start gap-1">
            <textarea rows={1} aria-label={`${f.label || "Line"} ${i + 1}`} value={t} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} className={`${inputCls} block resize-none py-3 leading-normal [field-sizing:content]`} />
            <RowTools i={i} n={value.length} name={`line ${i + 1}`} onMove={(to) => { setKeys(move(keys, i, to)); onChange(move(value, i, to)); }} onRemove={() => { setKeys(keys.filter((_, k) => k !== i)); onChange(value.filter((_, k) => k !== i)); }} />
          </li>
        ))}
      </ul>
      {(!f.max || value.length < f.max) && <button type="button" onClick={() => { setKeys([...keys, makeKey()]); onChange([...value, ""]); }} className={`${smallBtn} mt-2`}><Plus width={15} height={15} />{f.add}</button>}
      {(error || f.hint) && <p className={`mt-1.5 text-sm ${error ? "font-semibold text-accent-text" : "text-muted"}`}>{error ?? f.hint}</p>}
    </fieldset>
  );
}

/** A list of entries: each row opens to its fields */
function Rows({ f, value, onChange, at, inner = false }: { f: ListOf; value: Obj[]; onChange: (v: Obj[]) => void; at: string; inner?: boolean }) {
  const bad = use(Problems);
  const [keys, setKeys] = useKeys(value.length);
  const [open, setOpen] = useState<string | null>(null);
  const idName = f.id === "" ? null : (f.id ?? "id");
  const add = (made: Obj) => {
    const k = makeKey();
    setKeys([...keys, k]);
    onChange([...value, made]);
    setOpen(k);
  };
  return (
    <div>
      <ul className={inner ? "space-y-2" : "space-y-3"}>
        {value.map((row, i) => {
          const k = keys[i];
          const kind = f.kinds?.find((x) => x.is in row);
          const fields = kind?.fields ?? f.fields;
          const first = kind ? row[kind.is] : row[f.title];
          const name = String((Array.isArray(first) ? first.flat().join(", ") : first) || "").trim();
          const shown = name || (kind?.label ?? "New entry");
          const wrong = bad.some((p) => p.at.startsWith(`${join(at, i)}.`));
          const isOpen = open === k || wrong;
          const photo = ["photo", "after"].map((n) => row[n]).find((p) => typeof p === "string" && p) as string | undefined;
          const locked = idName && (f.locked?.includes(String(row[idName])) || f.protect?.includes(String(row[idName])));
          return (
            <li key={k} className={`rounded-[5px] border bg-background transition-colors ${isOpen ? "border-foreground/30" : "border-line"} ${wrong ? "!border-accent" : ""}`}>
              <div className="flex items-center gap-2 p-1.5 pl-2">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : k)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 px-1.5 text-left">
                  {photo && <Image src={photo} alt="" width={88} height={66} className="h-10 w-13 shrink-0 rounded-[3px] object-cover" />}
                  <span className="min-w-0 flex-1 truncate font-semibold">{kind && <span className="mr-2 text-xs font-bold text-muted">{kind.label}</span>}{shown}</span>
                  {row.hidden === true && <Tag tone="wait">Hidden</Tag>}
                  {row.draft === true && <Tag tone="wait">Draft</Tag>}
                  {row.sample === true && <Tag>Sample</Tag>}
                  {typeof row.price === "number" && <span className="shrink-0 text-sm font-bold tabular-nums text-muted">₹{(row.price as number).toLocaleString("en-IN")}</span>}
                </button>
                <RowTools i={i} n={value.length} name={shown.slice(0, 40)} sure={!inner} onMove={(to) => { setKeys(move(keys, i, to)); onChange(move(value, i, to)); }} onRemove={(f.add || f.kinds) && !locked ? () => { setKeys(keys.filter((_, x) => x !== i)); onChange(value.filter((_, x) => x !== i)); } : undefined} />
              </div>
              {isOpen && <div className="adm-open border-t border-line p-4 md:p-5"><Fields all={fields} value={row} at={join(at, i)} onChange={(v) => onChange(value.map((r, x) => (x === i ? v : r)))} /></div>}
            </li>
          );
        })}
      </ul>
      {value.length === 0 && <p className="text-muted">Nothing here yet.</p>}
      {f.kinds
        ? <div className="mt-3 flex flex-wrap gap-2">{f.kinds.map((x) => <button key={x.is} type="button" onClick={() => add(x.is === "list" ? { list: [""] } : x.is === "table" ? { table: [["", ""]], caption: "" } : x.is === "link" ? { link: "/", label: "" } : { [x.is]: "" })} className={smallBtn}><Plus width={15} height={15} />{x.label}</button>)}</div>
        : f.add && value.length < (f.max ?? 100) && <button type="button" onClick={() => add({ ...f.make })} className={`${smallBtn} mt-3`}><Plus width={15} height={15} />{f.add}</button>}
    </div>
  );
}

/* ------------------------------------------------------------- one part */
export type Past = { id: string; when: string; who: string };
export type Loaded = { part: Part; value: unknown; changed: boolean; past: Past[] };

function PartEditor({ part, value: start, changed, past }: Loaded) {
  const [base, setBase] = useState(start);
  const [value, setValue] = useState(start);
  const [bad, setBad] = useState<Bad>([]);
  const [busy, run] = useAct();
  const dirty = JSON.stringify(value) !== JSON.stringify(base);
  const save = () =>
    run(async () => {
      const r = await savePart(part.key, value);
      setBad(r.problems ?? []);
      if (r.ok) { setBase(r.value); setValue(r.value); }
      return r;
    }, "Saved. It is on the website now.");
  const lines = !!part.list && part.list.fields.length === 0 && !part.list.kinds;
  return (
    <Problems value={bad}>
      {part.help && <p className="mb-5 text-muted">{part.help}</p>}
      {lines ? <Lines f={{ label: "", add: "Add a line" }} value={value as string[]} onChange={setValue} /> : part.list ? <Rows f={part.list} value={value as Obj[]} onChange={setValue} at="" /> : <Fields all={part.fields ?? []} value={value as Obj} onChange={setValue} at="" />}
      <SaveBar dirty={dirty} busy={busy} onSave={save} onUndo={() => { setValue(base); setBad([]); }} />
      {changed && <History partKey={part.key} past={past} busy={busy} run={run} />}
    </Problems>
  );
}

export function History({ partKey, past, busy, run }: { partKey: string; past: Past[]; busy: boolean; run: ReturnType<typeof useAct>[1] }) {
  return (
    <details className="group mt-8 border-t border-line pt-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-bold text-muted hover:text-foreground [&::-webkit-details-marker]:hidden">Earlier versions <ChevronDown width={15} height={15} className="transition-transform group-open:rotate-180" /></summary>
      <ul className="divide-y divide-line">
        {past.map((v) => (
          <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
            <span>{v.when} <span className="text-muted">by {v.who}</span></span>
            <Sure disabled={busy} ask="The website goes back to how it was before this change. You can undo that too." yes="Go back" onYes={() => run(() => undoChange(v.id), "Done. The website is back to how it was.", () => location.reload())}>Go back to before this</Sure>
          </li>
        ))}
        <li className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm"><span>The starting text</span><Sure disabled={busy} ask="This puts back the text the website came with. You can undo that too." yes="Put it back" onYes={() => run(() => resetPart(partKey), "The starting text is back.", () => location.reload())}>Put it back</Sure></li>
      </ul>
    </details>
  );
}

/** One screen of the website editor: its parts as tabs. Every tab keeps what you typed. */
export function ScreenEditor({ parts, pics }: { parts: Loaded[]; pics: Pic[] }) {
  const [at, setAt] = useState(parts[0].part.key);
  return (
    <PhotoShelf start={pics}>
      {parts.length > 1 && <div className="mb-6"><Pills label="Parts of this page" value={at} onChange={setAt} options={parts.map((p) => [p.part.key, p.part.title])} /></div>}
      {parts.map((p, i) => <div key={p.part.key} hidden={p.part.key !== at}><Panel title={p.part.title} i={i ? 0 : 2} className="!overflow-visible"><PartEditor {...p} /></Panel></div>)}
    </PhotoShelf>
  );
}
