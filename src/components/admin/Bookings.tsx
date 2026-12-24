/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { bookingStates, payMethods, type BookingState } from "@/admin/types";
import { Area, Dialog, Empty, inputCls, Panel, Pills, Select, smallBtn, stateTone, Sure, Tag, Text, Toggle, useAct, useAsked } from "@/components/admin/kit";
import { Month, type Shut } from "@/components/admin/Month";
import { ArrowRight, Check, Copy, Mail, Phone, Play, Plus, Whatsapp } from "@/components/ui/Icons";
import { addBooking, deleteBooking, mailReminder, moveBooking, reminderSent, saveBooking, setBookingState, takeDeposit } from "@/server/actions/business";

export type Row = { id: string; name: string; state: BookingState; when: string; day: string; time: string; future: boolean; wish: string; meet: boolean; sample: boolean };
export type Who = { id: string; name: string };
type View = "coming" | "waiting" | "past" | "month";

export function BookingList({ rows, clients, saving, start, today, shut }: { rows: Row[]; clients: Who[]; saving: boolean; start: string; today: string; shut: Shut }) {
  const [view, setView] = useState<View>(start === "month" ? "month" : "coming");
  const [adding, setAdding] = useAsked(), [day, setDay] = useState("");
  const by: Record<Exclude<View, "month">, Row[]> = useMemo(() => ({
    coming: rows.filter((r) => r.future && r.state !== "cancelled"),
    waiting: rows.filter((r) => r.state === "waiting"),
    past: rows.filter((r) => !r.future && (r.day || r.state === "cancelled") || r.state === "cancelled").reverse(),
  }), [rows]);
  const shown = view === "month" ? [] : by[view];
  const days = [...new Set(shown.map((r) => r.day))];
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Pills label="Which bookings" value={view} onChange={setView} options={[["coming", "Coming up", by.coming.length], ["month", "Month"], ["waiting", "Waiting for deposit", by.waiting.length], ["past", "Past", by.past.length]]} />
        <button type="button" onClick={() => { setDay(""); setAdding(true); }} className="btn-brick"><Plus width={17} height={17} />Add a call</button>
      </div>
      {!saving && <p className="mb-6 rounded-[3px] bg-foreground/[0.05] p-4 text-sm">Forms people fill in on the website are not saved yet. Turn on <strong>Keep booking forms</strong> in <Link href="/admin/settings" className="font-bold text-accent-text underline underline-offset-4">Settings</Link> when you are ready to take bookings.</p>}
      {view === "month" && <Month rows={rows} today={today} shut={shut} onAdd={(d) => { setDay(d); setAdding(true); }} />}
      {view !== "month" && shown.length === 0 && <Empty>{view === "coming" ? "No calls coming up." : view === "waiting" ? "Nobody is waiting to pay." : "No past calls yet."}</Empty>}
      <div className="grid gap-6">
        {days.map((d) => (
          <section key={d || "none"}>
            <h2 className="mb-2 font-display text-lg font-extrabold">{d || "Asked for another time"}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
              {shown.filter((r) => r.day === d).map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/bookings/${r.id}`} className="group flex min-h-16 items-center gap-4 px-4 py-3 transition-colors hover:bg-foreground/[0.04] md:px-6">
                    <span className="w-19 shrink-0 font-display font-extrabold tabular-nums">{r.time || "Open"}</span>
                    <span className="min-w-0 flex-1"><span className="block [overflow-wrap:anywhere] font-bold">{r.name}</span>{r.wish ? <span className="block truncate text-sm text-muted">{r.wish}</span> : r.future && r.state === "confirmed" && !r.meet ? <span className="block text-sm text-muted">No call link yet</span> : null}</span>
                    {r.sample && <span className="max-sm:hidden"><Tag>Sample</Tag></span>}
                    <Tag tone={stateTone(r.state)}>{bookingStates[r.state]}</Tag>
                    <ArrowRight width={16} height={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-1 max-sm:hidden" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {adding && <AddCall clients={clients} date={day} onClose={() => setAdding(false)} />}
    </>
  );
}

export function AddCall({ clients, onClose, client = "", date = "" }: { clients: Who[]; onClose: () => void; client?: string; date?: string }) {
  const [busy, run] = useAct();
  const router = useRouter();
  const [v, setV] = useState({ client: client || (clients.length ? "" : "new"), name: "", email: "", mobile: "", date, time: "", paid: false, method: "UPI", remind: true });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  return (
    <Dialog title="Add a call" onClose={onClose}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => addBooking({ ...v, client: v.client === "new" ? "" : v.client }), "Call added", (r) => { if (r.ok && r.id) router.push(`/admin/bookings/${r.id}`); }); }}>
        {!client && clients.length > 0 && <Select label="Client" required value={v.client} onChange={set("client")} className="sm:col-span-2"><option value="">Choose</option><option value="new">Someone new</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}
        {v.client === "new" && <><Text label="Name" required value={v.name} onChange={set("name")} className="sm:col-span-2" /><Text label="Mobile" inputMode="tel" value={v.mobile} onChange={set("mobile")} /><Text label="Email" type="email" value={v.email} onChange={set("email")} /></>}
        <Text label="Date" type="date" required value={v.date} onChange={set("date")} />
        <Text label="Time" type="time" required value={v.time} onChange={set("time")} />
        <div className="sm:col-span-2"><Toggle label="Deposit already paid" on={v.paid} onChange={(paid) => setV({ ...v, paid })} /></div>
        <div className="sm:col-span-2"><Toggle label="Email them reminders" hint="The day before and an hour before, if they have an email address." on={v.remind} onChange={(remind) => setV({ ...v, remind })} /></div>
        {v.paid && <Select label="Paid by" value={v.method} onChange={set("method")} className="sm:col-span-2">{payMethods.map((m) => <option key={m}>{m}</option>)}</Select>}
        <button disabled={busy} className="btn-brick mt-2 !min-h-12 sm:col-span-2">{busy ? "Adding" : "Add the call"}</button>
      </form>
    </Dialog>
  );
}

export type Detail = {
  id: string; name: string; client: string; mobile: string; email: string; state: BookingState; when: string; date: string; time: string; wish: string; deposit: string; paid: boolean; meet: string; notes: string; from: string; agreed: string; past: boolean;
  /** Email is set up and they have an address, so they hear about changes by themselves */
  mail: boolean; told: boolean;
  answers: { title: string; rows: { q: string; a: string }[] }[];
  reminders: { id: string; when: string; text: string; sent: boolean; link: string; /** When it goes by itself, or "" */ goes: string }[];
};

export function BookingDetail({ b }: { b: Detail }) {
  const [busy, run] = useAct();
  const router = useRouter();
  const [meet, setMeet] = useState(b.meet);
  const [notes, setNotes] = useState(b.notes);
  const [moving, setMoving] = useState(false);
  const [to, setTo] = useState({ date: b.date, time: b.time });
  const [method, setMethod] = useState("UPI");
  const state = (s: BookingState, said: string) => run(() => setBookingState(b.id, s), said);
  const over = b.state === "done" || b.state === "missed" || b.state === "cancelled";
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="grid gap-5">
        <section className="dash-in rounded-2xl bg-[#071c37] p-5 text-white md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><p className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">{b.when}</p>{b.wish && <p className="mt-2 max-w-lg text-white/75">They wrote: {b.wish}</p>}</div>
            <span className={`rounded-[3px] px-3 py-1.5 text-sm font-bold ${b.state === "confirmed" || b.state === "done" ? "bg-white text-[#071c37]" : b.state === "waiting" ? "bg-[#f0c274] text-[#071c37]" : "bg-white/15"}`}>{bookingStates[b.state]}</span>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {b.meet && !over && <a href={b.meet} target="_blank" rel="noreferrer" className="btn-brick"><Play width={16} height={16} />Join the call</a>}
            {b.state === "confirmed" && b.past && <><button type="button" disabled={busy} onClick={() => state("done", "Marked as done")} className="btn-brick"><Check width={17} height={17} />It happened</button><button type="button" disabled={busy} onClick={() => state("missed", "Marked as missed")} className="btn-brick btn-brick--ghost-light">They missed it</button></>}
            {over && <button type="button" disabled={busy} onClick={() => state(b.paid ? "confirmed" : "waiting", "Booking is open again")} className="btn-brick btn-brick--ghost-light">Open it again</button>}
            <button type="button" onClick={() => setMoving(true)} className="btn-brick btn-brick--ghost-light">{b.date ? "Move" : "Set a time"}</button>
            {!over && <Sure className="btn-brick btn-brick--ghost-light" ask={b.mail && b.told ? `This frees the time. ${b.name} gets an email about it.` : `This frees the time. ${b.name} is not told automatically, so message them too.`} yes="Cancel the call" onYes={() => state("cancelled", "Call cancelled")}>Cancel call</Sure>}
          </div>
        </section>

        {b.answers.length > 0 && (
          <Panel title="What they told you" i={1}>
            <div className="grid gap-7">
              {b.answers.map((s) => (
                <section key={s.title}>
                  <h3 className="mb-2 text-sm font-bold text-accent-text">{s.title}</h3>
                  <dl className="divide-y divide-line">{s.rows.map((r) => <div key={r.q} className="grid gap-1 py-2.5 sm:grid-cols-[13rem_1fr] sm:gap-5"><dt className="text-sm text-muted">{r.q}</dt><dd className="whitespace-pre-wrap [overflow-wrap:anywhere]">{r.a}</dd></div>)}</dl>
                </section>
              ))}
            </div>
            {b.agreed && <p className="mt-6 text-sm text-muted">They agreed to the terms on {b.agreed}.</p>}
          </Panel>
        )}

        <Panel title="Notes from the call" i={2}>
          <Area label="Only you and your team see these" rows={6} value={notes} maxLength={8000} onChange={(e) => setNotes(e.target.value)} />
          <button type="button" disabled={busy || notes === b.notes} onClick={() => run(() => saveBooking(b.id, { notes }))} className="btn-brick mt-4 disabled:opacity-50">Save notes</button>
        </Panel>
      </div>

      <div className="grid gap-5">
        <Panel title={b.name} i={1} right={<Link href={`/admin/clients/${b.client}`} className="min-h-10 content-center text-sm font-bold text-accent-text hover:underline">Open profile</Link>}>
          {b.email && <p className="[overflow-wrap:anywhere]">{b.email}</p>}
          {b.mobile && <><p className="mt-1 tabular-nums">+91 {b.mobile}</p><div className="mt-4 flex flex-wrap gap-2"><a href={`https://wa.me/91${b.mobile}`} target="_blank" rel="noreferrer" className={smallBtn}><Whatsapp width={17} height={17} />WhatsApp</a><a href={`tel:+91${b.mobile}`} className={smallBtn}><Phone width={16} height={16} />Call</a></div></>}
        </Panel>

        <Panel title="Deposit" i={2} right={<Tag tone={b.paid ? "good" : "wait"}>{b.paid ? "Paid" : "Not paid"}</Tag>}>
          <p className="font-display text-3xl font-extrabold tabular-nums">{b.deposit}</p>
          {!b.paid && b.state !== "cancelled" && <div className="mt-4 flex gap-2"><select aria-label="Paid by" value={method} onChange={(e) => setMethod(e.target.value)} className={`${inputCls} !w-auto flex-1`}>{payMethods.map((m) => <option key={m}>{m}</option>)}</select><button type="button" disabled={busy} onClick={() => run(() => takeDeposit(b.id, method), "Deposit recorded")} className="btn-brick !min-h-12">Mark as paid</button></div>}
        </Panel>

        <Panel title="Call link" i={3}>
          <Text label="Google Meet link" inputMode="url" placeholder="https://meet.google.com/..." value={meet} onChange={(e) => setMeet(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={busy || meet === b.meet} onClick={() => run(() => saveBooking(b.id, { meet }))} className="btn-brick disabled:opacity-50">Save link</button>
            <a href="https://meet.google.com/new" target="_blank" rel="noreferrer" className={smallBtn}>Make a new one</a>
          </div>
        </Panel>

        {b.reminders.length > 0 && (
          <Panel title="Reminders" i={4}>
            <p className="-mt-2 mb-4 text-sm text-muted">{b.mail ? "Send any of these on WhatsApp or by email with one tap. One you have sent does not go again by itself." : "Send each one on WhatsApp with one tap."}</p>
            <ul className="divide-y divide-line">
              {b.reminders.map((r) => (
                <li key={r.id} className="py-3">
                  <p className="flex items-center justify-between gap-3 font-bold">{r.when}<button type="button" disabled={busy} onClick={() => run(() => reminderSent(b.id, r.id), r.sent ? "Marked as not sent" : "Marked as sent")} className="min-h-9 text-sm font-semibold text-muted underline underline-offset-4 hover:text-foreground">{r.sent ? "Sent" : "Mark as sent"}</button></p>
                  {r.goes && !r.sent && <p className="mt-1 text-sm font-semibold text-accent-text">Goes by email {r.goes}</p>}
                  <p className="mt-1 text-sm text-muted">{r.text}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {r.link && <a href={r.link} aria-label={`WhatsApp: ${r.when}`} target="_blank" rel="noreferrer" onClick={() => !r.sent && run(() => reminderSent(b.id, r.id), "Marked as sent")} className={smallBtn}><Whatsapp width={16} height={16} />WhatsApp</a>}
                    {b.mail && b.meet && <button type="button" disabled={busy} onClick={() => run(() => mailReminder(b.id, r.id), "Email sent")} aria-label={`Email: ${r.when}`} className={smallBtn}><Mail width={16} height={16} />Email</button>}
                    <button type="button" onClick={() => run(async () => { await navigator.clipboard.writeText(r.text); return { ok: true }; }, "Copied")} className={smallBtn}><Copy width={15} height={15} />Copy</button>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        )}
        <div><Sure ask="This removes the booking and every answer in it for good. The payment stays in Orders." yes="Delete for good" onYes={() => run(() => deleteBooking(b.id), "Booking deleted", () => router.push("/admin/bookings"))}>Delete this booking</Sure></div>
      </div>

      {moving && (
        <Dialog title={b.date ? "Move this call" : "Set a time"} onClose={() => setMoving(false)}>
          <form className="grid grid-cols-2 gap-4" onSubmit={(e) => { e.preventDefault(); run(() => moveBooking(b.id, to.date, to.time), "Time changed", () => setMoving(false)); }}>
            <Text label="Date" type="date" required value={to.date} onChange={(e) => setTo({ ...to, date: e.target.value })} />
            <Text label="Time" type="time" required value={to.time} onChange={(e) => setTo({ ...to, time: e.target.value })} />
            <p className="col-span-2 text-sm text-muted">{b.mail && b.told && b.meet ? "India time. They get the new time by email." : "India time. Send them the new time yourself; the reminders update."}</p>
            <button disabled={busy} className="btn-brick col-span-2 !min-h-12">Save the time</button>
          </form>
        </Dialog>
      )}
    </div>
  );
}
