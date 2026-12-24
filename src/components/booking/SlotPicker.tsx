"use client";

import { useEffect, useState } from "react";
import { features } from "@/config/features";
import { availability } from "@/content/availability";
import { useLang, useT } from "@/i18n/client";
import { clock, formatDate, longDay } from "@/i18n/dates";
import { calendar, indiaDate, isOpenSlot, partOfDay, type Part } from "@/lib/slots";

const parts: Part[] = ["Morning", "Afternoon", "Evening"];
const WEEK = Array.from({ length: 7 }, (_, i) => Date.UTC(2024, 0, 1 + i, 6)); // a Monday to a Sunday

/** A small calendar of open days, then the open times on the chosen day. Hours: src/content/availability.ts */
export function SlotPicker({ name, value, onChange }: { name: string; value: string; onChange: (v: string) => void }) {
  const lang = useLang();
  const t = useT();
  // The clock moves on while the page is open, so past times drop out
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Times other people already have. The server checks again when the form is sent.
  const [taken, setTaken] = useState<string[]>([]);
  useEffect(() => {
    if (!features.takeBookings) return;
    const stop = new AbortController();
    fetch("/taken-times", { signal: stop.signal }).then((r) => r.json()).then((d: { times: string[] }) => setTaken(d.times)).catch(() => {});
    return () => stop.abort();
  }, []);

  const days = calendar(now).map((d) => (taken.length ? { ...d, slots: d.slots.filter((s) => !taken.includes(s)) } : d));
  const open = days.filter((d) => d.slots.length > 0);
  const [picked, setPicked] = useState<string | null>(() => (value && value !== "other" && isOpenSlot(value, Date.now()) ? indiaDate(Date.parse(value)) : null));
  const day = open.find((d) => d.date === picked) ?? open[0];
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const away = new Date().getTimezoneOffset() !== -330;

  const timeCls = "flex min-h-12 cursor-pointer items-center justify-center rounded-[3px] border border-line-strong bg-background px-3 font-semibold tabular-nums transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";
  return (
    <div className="mt-4">
      {day && (
        <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10">
          <div>
            <div aria-hidden="true" className="grid grid-cols-7 gap-1 pb-1.5 text-center text-xs font-semibold text-muted">
              {WEEK.map((d) => <span key={d}>{formatDate(d, lang, { weekday: "short" })}</span>)}
            </div>
            <ul className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {days.map((d, i) => {
                const num = Number(d.date.slice(8));
                const on = d.date === day.date;
                const showMonth = i === 0 || num === 1;
                const face = <><span className="font-display text-lg font-extrabold leading-none">{num}</span>{showMonth && <span className="mt-1 text-[0.6875rem] font-semibold leading-none">{formatDate(d.at, lang, { month: "short" })}</span>}</>;
                const cls = "flex aspect-square w-full flex-col items-center justify-center rounded-[3px] sm:aspect-[1/0.92]";
                return (
                  <li key={d.date}>
                    {d.slots.length ? (
                      <button type="button" aria-pressed={on} aria-label={longDay(d.at, lang)} onClick={() => setPicked(d.date)} className={`${cls} border transition-colors ${on ? "border-accent bg-accent text-white" : "border-line-strong bg-background hover:border-accent"}`}>{face}</button>
                    ) : (
                      <span aria-hidden="true" className={`${cls} text-muted/45`}>{face}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div aria-live="polite">
            <p className="font-display text-xl font-extrabold">{longDay(day.at, lang)}</p>
            <p className="mt-0.5 text-sm text-muted">India time, {availability.callMinutes} minutes</p>
            {parts.map((part) => {
              const list = day.slots.filter((s) => partOfDay(s) === part);
              if (!list.length) return null;
              return (
                <div key={part} role="group" aria-label={part} className="mt-4">
                  <p className="text-sm font-semibold text-muted">{part}</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {list.map((s) => (
                      <label key={s} className={timeCls}>
                        <input type="radio" name={name} value={s} checked={value === s} onChange={() => onChange(s)} className="sr-only" />
                        {lang === "en" ? clock(Date.parse(s), lang) : clock(Date.parse(s), lang).split(" ").slice(1).join(" ") /* the heading above already says morning or evening */}
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
            {away && value && value !== "other" && <p className="mt-4 text-sm font-semibold text-accent-text">{t("For you that is {when}.", { when: `${longDay(Date.parse(value), lang, zone)}, ${clock(Date.parse(value), lang, zone)}` })}</p>}
          </div>
        </div>
      )}
      <label className="mt-6 flex min-h-12 cursor-pointer items-center gap-3 font-semibold">
        <input type="radio" name={name} value="other" checked={value === "other"} onChange={() => onChange("other")} className="size-4.5 accent-[#db4642]" />
        None of these times suit me
      </label>
      {!availability.confirmed && <p className="mt-2 text-sm text-muted">These are sample hours until your coach confirms their own.</p>}
    </div>
  );
}
