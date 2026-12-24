/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { waLink } from "@/admin/when";
import { Empty, inputCls, Panel, smallBtn, useAct } from "@/components/admin/kit";
import { ArrowRight, Whatsapp } from "@/components/ui/Icons";
import { markRead, writeMessage } from "@/server/actions/business";

export type Talk = { client: string; name: string; mobile: string; unread: boolean; last: string; lastWhen: string; items: { at: number; when: string; from: "coach" | "client"; text: string; by: string }[]; /** When they saw your last message */ seen: string };

/** Every conversation. A client with an account reads it in their dashboard; for anyone else this opens WhatsApp with the words filled in. */
export function Messages({ talks, clients, at }: { talks: Talk[]; clients: { id: string; name: string; mobile: string; on: boolean }[]; at: string }) {
  const [busy, run] = useAct();
  const router = useRouter();
  const [text, setText] = useState("");
  const [theirs, setTheirs] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const who = clients.find((c) => c.id === at);
  // New messages show up by themselves
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 20_000);
    return () => clearInterval(t);
  }, [router]);
  const talk = talks.find((t) => t.client === at);
  useEffect(() => { if (end.current) end.current.scrollTop = end.current.scrollHeight; }, [at, talk?.items.length]);
  const send = (open: boolean) => {
    const t = text.trim();
    if (!t || !who) return;
    // Opened straight from the tap, or the browser would block it
    if (open) window.open(waLink(who.mobile, t), "_blank", "noopener");
    run(() => writeMessage(at, t, theirs ? "client" : "coach"), who.on && !theirs ? "Sent" : "Saved", () => { setText(""); setTheirs(false); });
  };
  const newOnes = clients.filter((c) => !talks.some((t) => t.client === c.id));
  if (!clients.length) return <Empty>Add a client first, then keep your messages with them here.</Empty>;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[20rem_1fr]">
      <Panel className={at ? "max-lg:hidden" : ""}>
        <label className="mb-4 block"><span className="mb-2 block text-sm font-bold">Write to</span>
          <select value="" onChange={(e) => { if (e.target.value) router.push(`/admin/messages?client=${e.target.value}`); }} className={inputCls}><option value="">Choose a client</option>{newOnes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </label>
        <ul className="-mx-2">
          {talks.map((t) => (
            <li key={t.client}><Link href={`/admin/messages?client=${t.client}`} aria-current={t.client === at ? "page" : undefined} className="flex min-h-16 items-center gap-3 rounded-[3px] px-2 py-2 hover:bg-foreground/[0.05] aria-[current=page]:bg-foreground/[0.07]">
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-[#071c37] font-display font-extrabold text-white ring-1 ring-white/15">{t.name[0]}</span>
              <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><strong className="truncate">{t.name}</strong><span className="shrink-0 text-xs text-muted">{t.lastWhen}</span></span><span className={`block truncate text-sm ${t.unread ? "font-bold" : "text-muted"}`}>{t.last}</span></span>
              {t.unread && <i aria-label="Not answered" className="size-2.5 shrink-0 rounded-[2px] bg-accent" />}
            </Link></li>
          ))}
        </ul>
      </Panel>
      {who ? (
        <section className="dash-in flex min-h-[32rem] flex-col overflow-hidden rounded-2xl border border-line bg-card lg:h-[calc(100dvh-13rem)]">
          <header className="flex items-center justify-between gap-3 border-b border-line p-4 md:px-6">
            <div className="flex min-w-0 items-center gap-2"><Link href="/admin/messages" aria-label="All messages" className="grid size-10 place-items-center lg:hidden"><ArrowRight width={17} height={17} className="rotate-180" /></Link><Link href={`/admin/clients/${who.id}`} className="truncate font-display text-lg font-extrabold hover:text-accent-text">{who.name}</Link></div>
            {talk && <button type="button" disabled={busy} onClick={() => run(() => markRead(at, talk.unread), talk.unread ? "Marked as answered" : "Marked as waiting")} className={smallBtn}>{talk.unread ? "Mark as answered" : "Mark as waiting"}</button>}
          </header>
          <div ref={end} tabIndex={0} aria-label="Messages" className="flex-1 space-y-3 overflow-y-auto p-4 md:p-6">
            {!talk && <p className="text-muted">Nothing here yet.</p>}
            {talk?.items.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.from === "coach" ? "items-end" : "items-start"}`}>
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 leading-relaxed [overflow-wrap:anywhere] md:max-w-[70%] ${m.from === "coach" ? "rounded-br-[3px] bg-[#071c37] text-white ring-1 ring-white/15" : "rounded-bl-[3px] bg-foreground/[0.07]"}`}>{m.text}</p>
                <span className="mt-1 text-xs text-muted">{m.when}{m.by && `, ${m.by}`}</span>
              </div>
            ))}
            {talk?.seen && <p className="text-right text-xs font-semibold text-muted">Seen {talk.seen}</p>}
          </div>
          <form className="border-t border-line p-4 md:px-6" onSubmit={(e) => { e.preventDefault(); send(!theirs && !who.on && !!who.mobile); }}>
            <textarea aria-label={theirs ? "What they wrote" : "Your message"} placeholder={theirs ? "Paste what they wrote" : "Write a message"} rows={2} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} className={`${inputCls} block resize-none py-3 [field-sizing:content]`} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-semibold"><input type="checkbox" checked={theirs} onChange={(e) => setTheirs(e.target.checked)} className="size-4 accent-[#db4642]" />This is what they wrote to me</label>
              <div className="flex gap-2">
                {!theirs && who.mobile && <button type="button" disabled={busy || !text.trim()} onClick={() => send(who.on)} className={smallBtn}>{who.on ? "Also on WhatsApp" : "Only save"}</button>}
                <button disabled={busy || !text.trim()} className="btn-brick disabled:opacity-50">{!theirs && who.on ? "Send" : !theirs && who.mobile ? <><Whatsapp width={17} height={17} />Send on WhatsApp</> : "Save"}</button>
              </div>
            </div>
          </form>
        </section>
      ) : <div className="max-lg:hidden"><Empty>Pick a client to see your messages with them.</Empty></div>}
    </div>
  );
}
