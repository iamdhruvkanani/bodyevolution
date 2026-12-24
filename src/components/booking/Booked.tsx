"use client";

import { useEffect, useRef } from "react";
import { RiseText } from "@/components/motion/RiseText";
import { Bell, Calendar, Info } from "@/components/ui/Icons";
import { availability } from "@/content/availability";
import { bookingPreview, bookingSaved, bookingSavedOpen, consultation } from "@/content/booking";
import { useLang, useT } from "@/i18n/client";
import { clock, formatDate, longDay } from "@/i18n/dates";
import type { Answers } from "@/lib/booking";
import { calendarFile, googleCalendarLink, reminderPlan } from "@/lib/reminders";

/** What someone sees after paying: their time, a calendar entry and the reminders they will get. `at` is when they booked. */
export function Booked({ answers, at, preview, onBack }: { answers: Answers; at: number; preview: boolean; onBack: () => void }) {
  const t = useT();
  const lang = useLang();
  const box = useRef<HTMLHeadingElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);

  const slot = String(answers.slot ?? "");
  const fixed = slot !== "" && slot !== "other";
  const first = String(answers.name ?? "").trim().split(" ")[0];
  const by = [answers.remind].flat().filter(Boolean).map((r) => (r === "whatsapp" ? "WhatsApp" : t("Email"))).join(" + ");
  const start = fixed ? Date.parse(slot) : 0;
  const words = { name: first, coach: t(consultation.coach), day: fixed ? longDay(start, lang) : "", time: fixed ? clock(start, lang) : "" };
  const title = `${preview ? `(${t("Preview")}) ` : ""}${t("Call with {coach}, Body Evolution", { coach: t(consultation.coach) })}`;
  const note = t("Your Google Meet link is in your email. Keep any blood reports and your questions handy.");

  function download() {
    const url = URL.createObjectURL(new Blob([calendarFile(slot, title, note)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "body-evolution-call.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="scroll-mt-24">
      {preview && <p role="status" className="mb-8 flex gap-3 rounded-2xl border border-accent bg-accent/10 p-5 leading-relaxed"><Info className="mt-0.5 shrink-0 text-accent" />{bookingPreview}</p>}
      {!preview && <p role="status" className="mb-8 flex gap-3 rounded-2xl bg-surface p-5 leading-relaxed"><Info className="mt-0.5 shrink-0 text-accent" />{fixed ? bookingSaved : bookingSavedOpen}</p>}
      <h2 ref={box} tabIndex={-1} className="hero-rise font-display text-3xl font-extrabold leading-[1.08] tracking-tight outline-none md:text-5xl">
        <RiseText text={t(!fixed ? "We will find a time together, {name}." : preview ? "This is what you will see, {name}." : "We are holding your time, {name}.", words)} />
      </h2>

      {fixed ? (
        <>
          <div className="hero-in mt-8 flex flex-col gap-6 rounded-2xl bg-panel p-6 text-white sm:flex-row sm:items-center md:p-8">
            <p className="grid size-28 shrink-0 content-center justify-items-center rounded-[3px] bg-accent"><span className="font-semibold">{formatDate(start, lang, { month: "long" })}</span><span className="font-display text-5xl font-extrabold leading-none">{formatDate(start, lang, { day: "numeric" })}</span></p>
            <div>
              <p className="font-display text-2xl font-extrabold leading-snug md:text-3xl">{formatDate(start, lang, { weekday: "long" })}, {clock(start, lang)}</p>
              <p className="mt-1 text-white/75">India time, {availability.callMinutes} minutes on {consultation.where}, with {consultation.coach}</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button type="button" onClick={download} className="btn-brick btn-brick--light !min-h-11"><Calendar width={16} height={16} />Add to calendar</button>
                <a href={googleCalendarLink(slot, title, note)} target="_blank" rel="noopener noreferrer" className="btn-brick btn-brick--ghost-light !min-h-11">Google Calendar</a>
              </div>
            </div>
          </div>

          <h3 className="mt-12 flex items-center gap-3 font-display text-2xl font-extrabold tracking-tight"><Bell className="text-accent" />Your reminders</h3>
          <p className="mt-1 text-muted">{t("By {way}.", { way: by })}</p>
          <ol className="mt-6 border-l-2 border-line-strong">
            {reminderPlan(slot, at).map((r) => (
              <li key={r.id} className="relative pb-8 pl-7 last:pb-0">
                <i aria-hidden="true" className="absolute -left-[9px] top-1 size-4 rounded-[3px] bg-accent" />
                <p className="font-bold">{r.when}{r.hoursBefore !== null && <span className="ml-2 font-normal text-muted">{`${formatDate(r.at, lang, { day: "numeric", month: "short" })}, ${clock(r.at, lang)}`}</span>}</p>
                <p className="mt-2 max-w-lg rounded-2xl rounded-tl-[3px] bg-surface p-4 leading-relaxed">{t(r.text, words)}</p>
              </li>
            ))}
          </ol>
        </>
      ) : (
        preview && <p className="hero-in mt-5 max-w-xl text-lg leading-relaxed text-muted">Your coach will message you with a time that fits what you told us, and your reminders start once it is fixed.</p>
      )}
      {preview && <button type="button" onClick={onBack} className="text-link mt-10">Back to my answers</button>}
    </div>
  );
}
