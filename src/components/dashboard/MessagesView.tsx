"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMine } from "@/client/Mine";
import type { Talk } from "@/client/types";
import { Skeleton, order } from "@/components/dashboard/ui";
import { RiseText } from "@/components/motion/RiseText";
import { Info, Send } from "@/components/ui/Icons";
import { messagesNote, quickQuestions, urgentNote } from "@/content/messages";
import { useLang, useT } from "@/i18n/client";
import { clock, longDay } from "@/i18n/dates";
import { addDays, dayKey } from "@/lib/demo";

const MAX = 1000;

/** One conversation with the coach */
export function MessagesView() {
  const { now, thread: all, coach, sample, unread, ...me } = useMine();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const lang = useLang();
  const t = useT();
  const [text, setText] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const count = all.length, wrote = all.some((m) => m.own);

  // Opened from a workout or a plan (?about=...): start the message for them
  useEffect(() => {
    const about = new URLSearchParams(window.location.search).get("about")?.slice(0, 80);
    if (!about) return;
    window.history.replaceState(null, "", window.location.pathname);
    const timer = setTimeout(() => setText(`${t(about)}: `), 0);
    return () => clearTimeout(timer);
    // only when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Seen, now and whenever something new arrives while the page is open
  useEffect(() => {
    if (unread) me.read();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unread]);
  // Look for replies while this page is open
  useEffect(() => {
    if (sample) return;
    const timer = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 20_000);
    return () => clearInterval(timer);
  }, [sample, router]);
  // Newest at the bottom, in view
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [count, now]);

  if (!now) return <Skeleton />;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const days = all.reduce<{ key: string; at: number; msgs: Talk[] }[]>((acc, m) => {
    const key = dayKey(new Date(m.at));
    if (acc.at(-1)?.key !== key) acc.push({ key, at: m.at, msgs: [] });
    acc.at(-1)!.msgs.push(m);
    return acc;
  }, []);
  const today = dayKey(now), yesterday = dayKey(addDays(now, -1));

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (busy) return;
    if (!text.trim()) return box.current?.focus();
    setBusy(true);
    const bad = await me.send(text.trim().slice(0, MAX));
    setBusy(false);
    setFailed(bad);
    if (!bad) setText("");
    box.current?.focus();
  }

  return (
    <div className="flex h-[calc(100dvh-13.5rem)] min-h-[30rem] flex-col lg:h-[calc(100dvh-10rem)]">
      <div className="flex items-center gap-4 pb-5">
        <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-[3px] bg-[#071c37] font-display text-xl font-extrabold text-white">{coach.split(" ").map((w) => w[0]).join("")}</span>
        <div>
          <h1 className="dash-rise font-display text-3xl font-extrabold leading-tight tracking-tight md:text-4xl"><RiseText text={coach} /></h1>
          <p className="text-muted">Your coach</p>
        </div>
      </div>

      <section aria-label="Conversation" className="dash-in flex min-h-0 flex-1 flex-col overflow-clip rounded-2xl border border-line bg-card" style={order(1)}>
        <div ref={list} tabIndex={0} aria-label="Messages" role="log" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:px-8">
          {count === 0 && <p className="py-10 text-center text-lg text-muted">{t("Say hello to {coach}, or ask anything about your training.", { coach: t(coach.split(" ")[0]) })}</p>}
          {days.map((d) => (
            <div key={d.key} className="mb-8 last:mb-0">
              <p className="mb-4 text-center text-sm font-semibold text-muted">{d.key === today ? "Today" : d.key === yesterday ? "Yesterday" : longDay(d.at, lang, zone)}</p>
              <ul className="space-y-3">
                {d.msgs.map((m, i) => (
                  <li key={i} className={`flex ${m.from === "me" ? "justify-end" : ""}`}>
                    <div className={`max-w-[85%] md:max-w-[65%] ${m.from === "me" ? "text-right" : ""}`}>
                      <p translate={m.own ? "no" : undefined} className={`inline-block whitespace-pre-line break-words rounded-2xl px-4.5 py-3 text-left leading-relaxed ${m.from === "me" ? "rounded-br-[3px] bg-[#c53a37] text-white" : "rounded-bl-[3px] bg-foreground/[0.07]"}`}>{m.text}</p>
                      <p className="mt-1 px-1 text-xs text-muted"><span className="sr-only">{m.from === "me" ? "You" : coach}, </span>{clock(m.at, lang, zone)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {sample && wrote && <p role="status" className="mt-5 flex items-start gap-2.5 text-sm leading-relaxed text-muted"><Info width={17} height={17} className="mt-0.5 shrink-0 text-accent" />{messagesNote}</p>}
        </div>

        <form onSubmit={send} className="border-t border-line p-3 md:p-4">
          {!text && (
            <ul aria-label="Quick questions" className="mb-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
              {quickQuestions.map((q) => <li key={q} className="shrink-0"><button type="button" onClick={() => { setText(t(q)); box.current?.focus(); }} className="min-h-10 rounded-[3px] border border-line-strong px-3.5 text-sm font-semibold transition-colors hover:border-accent hover:text-accent-text">{q}</button></li>)}
            </ul>
          )}
          {failed && <p role="alert" className="mb-3 text-sm font-semibold text-accent-text">{failed}</p>}
          <div className="flex items-end gap-2">
            <label htmlFor="msg" className="sr-only">Write to your coach</label>
            <textarea
              ref={box} id="msg" value={text} rows={1} maxLength={MAX} placeholder="Write to your coach" onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) { e.preventDefault(); send(); } }}
              className="field-sizing-content max-h-36 min-h-12 min-w-0 flex-1 resize-none rounded-[3px] border border-line-strong bg-background px-4 py-3 text-base leading-snug outline-none focus:border-accent"
            />
            <button type="submit" disabled={busy} aria-label="Send" className="btn-brick !size-12 !min-h-12 shrink-0 !p-0"><Send width={20} height={20} /></button>
          </div>
        </form>
      </section>
      <p className="mt-3 text-center text-sm text-muted">{urgentNote}</p>
    </div>
  );
}
