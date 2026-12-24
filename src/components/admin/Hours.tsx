/** @jsxImportSource react */
"use client";

import { useState } from "react";
import { History, type Past } from "@/components/admin/Editor";
import { inputCls, Panel, SaveBar, smallBtn, Text, Toggle, useAct } from "@/components/admin/kit";
import { Close, Plus } from "@/components/ui/Icons";
import { savePart } from "@/server/actions/content";

const days = [["mon", "Monday"], ["tue", "Tuesday"], ["wed", "Wednesday"], ["thu", "Thursday"], ["fri", "Friday"], ["sat", "Saturday"], ["sun", "Sunday"]] as const;
type Hours = { confirmed: boolean; callMinutes: number; gapMinutes: number; noticeHours: number; daysAhead: number; weekly: Record<(typeof days)[number][0], [string, string][]>; daysOff: string[] };

const niceDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function HoursEditor({ start, changed, past, today }: { start: Hours; changed: boolean; past: Past[]; today: string }) {
  const [base, setBase] = useState(start);
  const [v, setV] = useState(start);
  const [off, setOff] = useState("");
  const [busy, run] = useAct();
  const dirty = JSON.stringify(v) !== JSON.stringify(base);
  const week = (d: (typeof days)[number][0], rows: [string, string][]) => setV({ ...v, weekly: { ...v.weekly, [d]: rows } });
  const num = (k: "callMinutes" | "gapMinutes" | "noticeHours" | "daysAhead", label: string) => <Text label={label} inputMode="numeric" value={String(v[k])} onChange={(e) => setV({ ...v, [k]: Number(e.target.value.replace(/\D/g, "")) })} />;
  const calls = Object.values(v.weekly).flat().reduce((n, [a, b]) => { const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)); return n + Math.max(0, Math.floor((m(b) - m(a) + v.gapMinutes) / Math.max(1, v.callMinutes + v.gapMinutes))); }, 0);
  return (
    <>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel title="Your week" right={<span className="text-sm font-semibold tabular-nums text-muted">Up to {calls} calls a week</span>}>
          <ul className="-my-3 divide-y divide-line">
            {days.map(([d, name]) => (
              <li key={d} className="grid gap-3 py-4 sm:grid-cols-[7rem_1fr]">
                <p className="pt-3 font-bold">{name}</p>
                <div className="space-y-2">
                  {v.weekly[d].length === 0 && <p className="pt-3 text-muted">No calls</p>}
                  {v.weekly[d].map(([a, b], i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input type="time" aria-label={`${name}, from`} value={a} onChange={(e) => week(d, v.weekly[d].map((r, k) => (k === i ? [e.target.value, r[1]] : r)))} className={inputCls} />
                      <span className="text-muted">to</span>
                      <input type="time" aria-label={`${name}, until`} value={b} onChange={(e) => week(d, v.weekly[d].map((r, k) => (k === i ? [r[0], e.target.value] : r)))} className={inputCls} />
                      <button type="button" aria-label={`Remove ${a} to ${b} on ${name}`} onClick={() => week(d, v.weekly[d].filter((_, k) => k !== i))} className="grid size-10 shrink-0 place-items-center text-muted hover:text-accent-text"><Close width={16} height={16} /></button>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-2"><button type="button" onClick={() => week(d, [...v.weekly[d], v.weekly[d].length ? ["17:00", "20:00"] : ["09:00", "12:00"]])} className={smallBtn}><Plus width={15} height={15} />Add time</button>{d === "mon" && v.weekly.mon.length > 0 && <button type="button" onClick={() => setV({ ...v, weekly: { ...v.weekly, tue: v.weekly.mon, wed: v.weekly.mon, thu: v.weekly.mon, fri: v.weekly.mon } })} className={smallBtn}>Copy to Tuesday to Friday</button>}</div>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <div className="grid gap-5">
          <Panel title="Rules" i={1}><div className="grid grid-cols-2 gap-4">{num("callMinutes", "Call length (minutes)")}{num("gapMinutes", "Break after (minutes)")}{num("noticeHours", "Notice (hours)")}{num("daysAhead", "Book ahead (days)")}</div></Panel>
          <Panel title="Days off" i={2}>
            <div className="flex items-end gap-2"><Text label="Date" type="date" min={today} value={off} onChange={(e) => setOff(e.target.value)} className="flex-1" /><button type="button" disabled={!off} onClick={() => { setV({ ...v, daysOff: [...new Set([...v.daysOff, off])].sort() }); setOff(""); }} className={`${smallBtn} !min-h-12`}>Add</button></div>
            {v.daysOff.length > 0 && <ul className="mt-4 divide-y divide-line">{v.daysOff.map((d) => <li key={d} className="flex min-h-11 items-center justify-between font-semibold">{niceDate(d)}<button type="button" aria-label={`Remove ${niceDate(d)}`} onClick={() => setV({ ...v, daysOff: v.daysOff.filter((x) => x !== d) })} className="grid size-10 place-items-center text-muted hover:text-accent-text"><Close width={16} height={16} /></button></li>)}</ul>}
          </Panel>
          <Panel i={3}><Toggle label="These are the real hours" hint="Turn on to remove the sample-times note from the booking form." on={v.confirmed} onChange={(confirmed) => setV({ ...v, confirmed })} /></Panel>
        </div>
      </div>
      <SaveBar dirty={dirty} busy={busy} onUndo={() => setV(base)} onSave={() => run(async () => { const r = await savePart("availability", v); if (r.ok) { setBase(r.value as Hours); setV(r.value as Hours); } return r; }, "Saved. The booking form shows these times now.")} />
      {changed && <History partKey="availability" past={past} busy={busy} run={run} />}
    </>
  );
}
