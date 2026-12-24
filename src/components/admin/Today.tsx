/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { panels, type PanelId } from "@/admin/today";
import { repeats } from "@/admin/tasks";
import { payMethods, rupee, type Task } from "@/admin/types";
import { dayName, time, when } from "@/admin/when";
import { Dialog, inputCls, Panel, Select, smallBtn, Sure, Tag, Text, textBtn, Toggle, useAct } from "@/components/admin/kit";
import { ArrowRight, Calendar, Check, ChevronDown, Play, Plus, Sliders } from "@/components/ui/Icons";
import { markRead, saveBooking, setBookingState, setFollowUp, setOrderState, takeDeposit, writeMessage } from "@/server/actions/business";
import { showReview } from "@/server/actions/admin-reviews";
import { dropTask, finishTask, saveTask, setToday } from "@/server/actions/today";
import type { Job } from "@/server/today";

const more = "min-h-10 content-center text-sm font-bold text-accent-text hover:underline";
type Who = { id: string; name: string };

/* ---------------------------------------------------------------- the top */
export function TopButtons({ work, money, hide, mine }: { work: boolean; money: boolean; hide: PanelId[]; mine: PanelId[] }) {
  const [open, setOpen] = useState(false), [off, setOff] = useState(hide), [busy, run] = useAct();
  return (
    <>
      {work && <Link href="/admin/bookings?new=1" className="btn-brick max-sm:!px-4"><Plus width={17} height={17} /><span><span className="max-sm:sr-only">Add a </span>call</span></Link>}
      {work && <Link href="/admin/clients?new=1" className={`${smallBtn} !min-h-11 max-sm:!gap-1.5 max-sm:!px-2.5`}><Plus width={15} height={15} />Client</Link>}
      {money && <Link href="/admin/orders?new=1" className={`${smallBtn} !min-h-11 max-sm:!gap-1.5 max-sm:!px-2.5`}><Plus width={15} height={15} />Order</Link>}
      <button type="button" aria-label="Change what this page shows" title="Change what this page shows" onClick={() => { setOff(hide); setOpen(true); }} className={`${smallBtn} !min-h-11 max-sm:!px-3`}><Sliders width={18} height={18} /></button>
      {open && (
        <Dialog title="What Today shows" onClose={() => setOpen(false)}>
          <p className="mb-5 text-muted">Only for you. The rest of your team keeps their own.</p>
          <ul className="grid gap-4">{panels.filter((p) => mine.includes(p.id)).map((p) => <li key={p.id}><Toggle label={p.name} on={!off.includes(p.id)} onChange={(on) => setOff(on ? off.filter((x) => x !== p.id) : [...off, p.id])} /></li>)}</ul>
          <button type="button" disabled={busy} onClick={() => run(() => setToday(off), "Saved", () => setOpen(false))} className="btn-brick mt-7">Save</button>
        </Dialog>
      )}
    </>
  );
}

/* ------------------------------------------------------------ the next calls */
export type Day = { date: string; off: boolean; calls: { id: string; name: string; slot: string; meet: string; waiting: boolean; over: boolean }[] };
export function Week({ days, next, now }: { days: Day[]; next: { id: string; name: string; slot: string } | null; now: number }) {
  const [at, setAt] = useState(days[0].date), day = days.find((d) => d.date === at) ?? days[0], first = day === days[0];
  const name = (d: string) => dayName(`${d}T12:00:00+05:30`, now);
  return (
    <section className="dash-in relative overflow-clip rounded-2xl bg-[#071c37] p-5 text-white md:p-8">
      <div className="flex items-center justify-between gap-4"><h2 className="font-display text-xl font-extrabold tracking-tight md:text-2xl">{first ? "Calls today" : `Calls ${name(day.date) === "Tomorrow" ? "tomorrow" : `on ${name(day.date)}`}`}</h2><Link href="/admin/bookings?view=month" className="flex min-h-10 shrink-0 items-center gap-2 text-sm font-bold text-[#ef7873] hover:underline"><Calendar width={16} height={16} />Month</Link></div>
      <ul className="mt-4 grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((d) => (
          <li key={d.date}>
            <button type="button" aria-pressed={d === day} aria-label={`${name(d.date)}, ${d.calls.length} ${d.calls.length === 1 ? "call" : "calls"}${d.off ? ", closed for booking" : ""}`} onClick={() => setAt(d.date)} className="flex w-full flex-col items-center gap-1 rounded-[3px] py-2.5 text-white/70 transition-colors hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-[#071c37]">
              <span className="text-xs font-semibold">{new Date(d.date).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })}</span>
              <span className={`font-display text-lg font-extrabold leading-none tabular-nums ${d.off ? "opacity-50" : ""}`}>{Number(d.date.slice(8))}</span>
              <span aria-hidden="true" className="flex h-1.5 gap-0.5">{d.calls.slice(0, 4).map((c) => <i key={c.id} className="size-1.5 rounded-[1px] bg-[#db4642]" />)}</span>
            </button>
          </li>
        ))}
      </ul>
      {day.calls.length ? (
        <ul className="mt-3 divide-y divide-white/12">
          {day.calls.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 last:pb-0">
              <span className="w-24 whitespace-nowrap font-display text-xl font-extrabold tabular-nums">{time(b.slot)}</span>
              <Link href={`/admin/bookings/${b.id}`} className="min-h-10 min-w-0 flex-1 basis-32 content-center font-semibold underline-offset-4 [overflow-wrap:anywhere] hover:underline">{b.name}{b.waiting && <span className="ml-3 text-sm font-normal text-white/65">deposit not paid</span>}</Link>
              {b.over ? <span className="text-sm text-white/65">Over</span> : b.meet ? <a href={b.meet} target="_blank" rel="noreferrer" className={first ? "btn-brick" : "btn-brick btn-brick--ghost-light"}><Play width={17} height={17} />Join</a> : <Link href={`/admin/bookings/${b.id}`} className="btn-brick btn-brick--ghost-light">Add link</Link>}
            </li>
          ))}
        </ul>
      ) : <p className="mt-5 text-white/75">No calls{first ? " today" : ""}.{day.off && " People cannot book this day."}{first && next && <> Next: <Link href={`/admin/bookings/${next.id}`} className="font-semibold text-white underline underline-offset-4">{next.name}</Link>, {when(next.slot, now)}.</>}</p>}
    </section>
  );
}

/* ---------------------------------------------------------------- do next */
export function DoNext({ jobs }: { jobs: Job[] }) {
  const [all, setAll] = useState(false), shown = all ? jobs : jobs.slice(0, 6);
  return (
    <Panel title="Do next" i={1} right={jobs.length > 0 && <Tag tone="wait">{jobs.length}</Tag>}>
      {jobs.length ? <ul className="-my-4 divide-y divide-line">{shown.map((j) => <JobRow key={j.key} j={j} />)}</ul> : <p className="flex items-center gap-3 text-muted"><Check width={20} height={20} className="text-accent" />Nothing is waiting for you.</p>}
      {jobs.length > 6 && <button type="button" onClick={() => setAll(!all)} className={`${textBtn} mt-6`}>{all ? "Show fewer" : `Show all ${jobs.length}`}</button>}
    </Panel>
  );
}
/** A week from now, in India */
const later = () => new Date(Date.now() + 7 * 86_400_000 + 330 * 60_000).toISOString().slice(0, 10);
function JobRow({ j }: { j: Job }) {
  const [busy, run] = useAct(), [open, setOpen] = useState(false), [v, setV] = useState(""), [method, setMethod] = useState("UPI");
  const go = (label: ReactNode, on: () => void, main = false) => <button type="button" disabled={busy} onClick={on} className={main ? `${smallBtn} !border-accent !text-accent-text hover:!bg-accent hover:!text-white` : smallBtn}>{label}</button>;
  return (
    <li className={`py-4 transition-opacity ${busy ? "opacity-50" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div className="min-w-0 flex-1 basis-56">
          <p className="font-bold"><Link href={j.href} className="[overflow-wrap:anywhere] hover:underline">{j.who}</Link>{j.sample && <span className="ml-2 align-middle"><Tag>Sample</Tag></span>}</p>
          <p className="text-sm text-muted [overflow-wrap:anywhere]">{j.what}</p>
          {(j.do === "reply" || j.do === "review") && j.words && <p className="mt-2 line-clamp-3 border-l-2 border-accent pl-3 [overflow-wrap:anywhere]">{j.words}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {j.do === "happened" && <>{go(<><Check width={15} height={15} />It happened</>, () => run(() => setBookingState(j.id, "done"), "Marked as done"), true)}{go("They missed it", () => run(() => setBookingState(j.id, "missed"), "Marked as missed"))}</>}
          {j.do === "link" && !open && go("Add the link", () => setOpen(true), true)}
          {j.do === "deposit" && !open && go("Mark as paid", () => setOpen(true), true)}
          {j.do === "pay" && go("Mark as paid", () => run(() => setOrderState(j.id, "paid"), "Marked as paid"), true)}
          {j.do === "reply" && <>{j.here ? !open && go("Reply", () => setOpen(true), true) : <Link href={j.href} className={`${smallBtn} !border-accent !text-accent-text hover:!bg-accent hover:!text-white`}>Reply</Link>}{go("Answered", () => run(() => markRead(j.id, true), "Marked as answered"))}</>}
          {j.do === "follow" && <>{go("Done", () => run(() => setFollowUp(j.id, ""), "Followed up"), true)}{go("In a week", () => run(() => setFollowUp(j.id, later()), "Moved by a week"))}</>}
          {j.do === "review" && <>{go(<><Check width={15} height={15} />Show it</>, () => run(() => showReview(j.id)), true)}<Link href={j.href} className={smallBtn}>Read it all</Link></>}
          {j.do === "open" && <Link href={j.href} className={smallBtn}>{j.label}<ArrowRight width={15} height={15} /></Link>}
        </div>
      </div>
      {open && j.do === "link" && <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); run(() => saveBooking(j.id, { meet: v }), "Link saved"); }}><input autoFocus required type="url" aria-label={`Call link for ${j.who}`} placeholder="https://meet.google.com/..." value={v} onChange={(e) => setV(e.target.value)} className={`${inputCls} min-w-0 flex-1 basis-56`} /><button disabled={busy} className="btn-brick !min-h-12">Save</button></form>}
      {open && j.do === "deposit" && <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); run(() => takeDeposit(j.id, method), "Deposit recorded"); }}><select autoFocus aria-label="Paid by" value={method} onChange={(e) => setMethod(e.target.value)} className={`${inputCls} min-w-0 flex-1 basis-40`}>{payMethods.map((m) => <option key={m}>{m}</option>)}</select><button disabled={busy} className="btn-brick !min-h-12">I received {rupee(j.amount ?? 0)}</button></form>}
      {open && j.do === "reply" && <form className="mt-3 grid gap-2" onSubmit={(e) => { e.preventDefault(); run(() => writeMessage(j.id, v, "coach"), "Sent"); }}><textarea autoFocus required rows={2} maxLength={4000} aria-label={`Reply to ${j.who}`} placeholder="Write a message" value={v} onChange={(e) => setV(e.target.value)} className={`${inputCls} block resize-none py-3 [field-sizing:content]`} /><button disabled={busy || !v.trim()} className="btn-brick justify-self-start disabled:opacity-50">Send</button></form>}
    </li>
  );
}

/* ------------------------------------------------------------------ tasks */
export type Line = Task & { about: string; forWho: string; late: boolean; soon: string };
const blank = { text: "", due: "", repeat: "" as Task["repeat"], client: "", who: "" };
export function Tasks({ tasks, clients, people, today, me, about = "" }: { /** On a client's page: new tasks are about them */ about?: string; tasks: Line[]; clients: Who[]; people: (Who & { work: boolean })[]; today: string; me: string }) {
  const [busy, run] = useAct(), [v, setV] = useState(blank), [full, setFull] = useState(false), [edit, setEdit] = useState<Line | null>(null), [old, setOld] = useState(false), [all, setAll] = useState(false);
  const open = tasks.filter((t) => !t.done), done = tasks.filter((t) => t.done).sort((a, b) => b.done - a.done), shown = all ? open : open.slice(0, 8);
  return (
    <Panel title="Tasks" i={2} id={about ? undefined : "tasks"} right={open.length > 0 && <Tag>{open.length}</Tag>}>
      <form onSubmit={(e) => { e.preventDefault(); run(() => saveTask(null, { ...v, client: about || v.client }), "Added", () => { setV(blank); setFull(false); }); }}>
        <div className="flex gap-2">
          <input aria-label="New task" id={about ? undefined : "new-task"} required maxLength={500} placeholder="Add something to remember" value={v.text} onChange={(e) => setV({ ...v, text: e.target.value })} className={inputCls} />
          <button disabled={busy || !v.text.trim()} aria-label="Add the task" className="btn-brick !min-h-12 !px-4 disabled:opacity-50"><Plus width={18} height={18} /></button>
        </div>
        {(full || v.text) && <button type="button" aria-expanded={full} onClick={() => setFull(!full)} className={`${textBtn} !no-underline mt-1`}>Date and more<ChevronDown width={15} height={15} className={`transition-transform ${full ? "rotate-180" : ""}`} /></button>}
        {full && <TaskFields v={v} setV={setV} clients={about ? [] : clients} people={about ? people.filter((p) => p.work) : people} today={today} me={me} />}
      </form>
      {open.length > 0 ? (
        <ul className="mt-4 divide-y divide-line">
          {shown.map((t) => (
            <li key={t.id} className="flex items-start gap-3 py-2.5">
              <button type="button" disabled={busy} aria-label={`Done: ${t.text}`} onClick={() => run(() => finishTask(t.id, true), "Done")} className="group -ml-2 grid size-10 shrink-0 place-items-center"><span className="grid size-5.5 place-items-center rounded-[3px] border-2 border-line-strong text-transparent transition-colors group-hover:border-accent group-hover:text-accent"><Check width={14} height={14} strokeWidth={3.5} /></span></button>
              <button type="button" onClick={() => setEdit(t)} className="min-h-10 min-w-0 flex-1 text-left"><span className="block font-semibold leading-snug [overflow-wrap:anywhere]">{t.text}</span><span className="text-sm text-muted">{t.due && <span className={t.late ? "font-bold text-accent-text" : ""}>{t.soon}</span>}{[t.repeat && repeats.find(([r]) => r === t.repeat)![1].toLowerCase(), t.about, t.forWho].filter(Boolean).map((x, i) => (i || t.due ? `, ${x}` : x))}</span></button>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-sm text-muted">Nothing on the list.</p>}
      <div className="flex flex-wrap gap-x-5">
        {open.length > 8 && <button type="button" onClick={() => setAll(!all)} className={`${textBtn} mt-2`}>{all ? "Show fewer" : `Show all ${open.length}`}</button>}
        {done.length > 0 && <button type="button" aria-expanded={old} onClick={() => setOld(!old)} className={`${textBtn} mt-2`}>{old ? "Hide finished" : `${done.length} finished`}</button>}
      </div>
      {old && <ul className="mt-1 divide-y divide-line">{done.slice(0, 20).map((t) => <li key={t.id} className="flex items-center justify-between gap-4 py-2"><span className="min-w-0 text-muted line-through [overflow-wrap:anywhere]">{t.text}</span><button type="button" disabled={busy} onClick={() => run(() => finishTask(t.id, false), "Back on the list")} className={smallBtn}>Not done</button></li>)}</ul>}
      {edit && <EditTask key={edit.id} t={edit} clients={clients} people={people} today={today} me={me} onClose={() => setEdit(null)} />}
    </Panel>
  );
}
type Fields = typeof blank;
function TaskFields({ v, setV, clients, people, today, me }: { v: Fields; setV: (v: Fields) => void; clients: Who[]; people: (Who & { work: boolean })[]; today: string; me: string }) {
  const at = (n: number) => new Date(Date.parse(today) + n * 86_400_000).toISOString().slice(0, 10), set = (k: keyof Fields) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  return (
    <div className="mt-3 grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><Text label="When" type="date" value={v.due} onChange={set("due")} /><div className="mt-2 flex flex-wrap gap-2">{([["Today", 0], ["Tomorrow", 1], ["In a week", 7]] as const).map(([l, n]) => <button key={l} type="button" aria-pressed={v.due === at(n)} onClick={() => setV({ ...v, due: v.due === at(n) ? "" : at(n) })} className={`${smallBtn} aria-pressed:border-accent aria-pressed:text-accent-text`}>{l}</button>)}</div></div>
      <Select label="Repeat" value={v.repeat} onChange={set("repeat")}>{repeats.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</Select>
      {people.length > 1 && <Select label="Who does it" value={v.who} onChange={set("who")}><option value="">Anyone</option>{people.filter((p) => !v.client || p.work).map((p) => <option key={p.id} value={p.id}>{p.id === me ? "Me" : p.name}</option>)}</Select>}
      {clients.length > 0 && <Select label="About a client" value={v.client} onChange={(e) => setV({ ...v, client: e.target.value, who: e.target.value && !people.find((p) => p.id === v.who)?.work ? "" : v.who })} className="sm:col-span-2"><option value="">Nobody</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>}
    </div>
  );
}
function EditTask({ t, onClose, ...rest }: { t: Line; onClose: () => void; clients: Who[]; people: (Who & { work: boolean })[]; today: string; me: string }) {
  const [busy, run] = useAct(), [v, setV] = useState<Fields>({ text: t.text, due: t.due, repeat: t.repeat, client: t.client, who: t.who });
  return (
    <Dialog title="Change this task" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); run(() => saveTask(t.id, v), "Saved", onClose); }}>
        <Text label="What needs doing" required maxLength={500} value={v.text} onChange={(e) => setV({ ...v, text: e.target.value })} />
        <TaskFields v={v} setV={setV} {...rest} />
        <div className="mt-6 flex flex-wrap items-center gap-3"><button disabled={busy} className="btn-brick !min-h-12">Save</button><Sure className={`${smallBtn} !min-h-12`} ask="The task goes away for good." yes="Remove it" onYes={() => run(() => dropTask(t.id), "Removed", onClose)}>Remove</Sure>{t.client && <Link href={`/admin/clients/${t.client}`} className={more}>Open {t.about}</Link>}</div>
      </form>
    </Dialog>
  );
}
