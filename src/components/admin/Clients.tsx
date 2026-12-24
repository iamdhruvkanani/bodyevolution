/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { pickSources, sourceName } from "@/admin/figures";
import { clientStates, type ClientState } from "@/admin/types";
import { AddCall } from "@/components/admin/Bookings";
import { Area, Dialog, Empty, inputCls, Panel, Pills, Select, smallBtn, stateTone, Sure, Tag, Text, useAct, useAsked } from "@/components/admin/kit";
import { WeightChart } from "@/components/dashboard/WeightChart";
import { ArrowRight, Calendar, Chat, Phone, Plus, Whatsapp } from "@/components/ui/Icons";
import { SamePerson, SignIn } from "@/components/admin/Access";
import { addNote, addWeight, deleteClient, removeNote, removeWeight, saveClient, savePlan, setFollowUp } from "@/server/actions/business";

export type Card = { id: string; name: string; mobile: string; email: string; city: string; goal: string; state: ClientState; next: string; followUp: string; due: boolean; sample: boolean };
type Basics = { name: string; email: string; mobile: string; city: string; goal: string; state: ClientState; followUp: string; source: string };
const empty: Basics = { name: "", email: "", mobile: "", city: "", goal: "", state: "lead", followUp: "", source: "" };

function ClientForm({ start = empty, id = null, onDone }: { start?: Basics; id?: string | null; onDone: (id: string) => void }) {
  const [v, setV] = useState(start);
  const [busy, run] = useAct();
  const set = (k: keyof Basics) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => saveClient(id, v), id ? "Saved" : "Client added", (r) => r.ok && onDone(r.id ?? "")); }}>
      <Text label="Name" required maxLength={80} value={v.name} onChange={set("name")} className="sm:col-span-2" />
      <Text label="Mobile" inputMode="tel" value={v.mobile} onChange={set("mobile")} />
      <Text label="Email" type="email" value={v.email} onChange={set("email")} />
      <Text label="City" value={v.city} onChange={set("city")} />
      <Select label="Status" value={v.state} onChange={set("state")}>{Object.entries(clientStates).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
      <Text label="Goal" value={v.goal} onChange={set("goal")} />
      <Select label="Found you through" value={v.source} onChange={set("source")}><option value="">Not known</option>{[...new Set([...pickSources, ...(start.source ? [start.source] : [])])].map((k) => <option key={k} value={k}>{sourceName(k)}</option>)}</Select>
      <button disabled={busy} className="btn-brick mt-2 !min-h-12 sm:col-span-2">{busy ? "Saving" : id ? "Save details" : "Add client"}</button>
    </form>
  );
}

export function ClientList({ rows }: { rows: Card[] }) {
  const [view, setView] = useState<"all" | ClientState>("all");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useAsked();
  const router = useRouter();
  const find = q.trim().toLowerCase();
  const shown = rows.filter((r) => (view === "all" || r.state === view) && (!find || [r.name, r.mobile, r.email, r.city, r.goal].some((t) => t.toLowerCase().includes(find))));
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input type="search" aria-label="Find a client" placeholder="Find by name, number or city" value={q} onChange={(e) => setQ(e.target.value)} className={`${inputCls} md:!w-80`} />
        <div className="min-w-0 max-md:w-full md:flex-1"><Pills label="Which clients" value={view} onChange={setView} options={[["all", "All", rows.length], ...(Object.entries(clientStates) as [ClientState, string][]).map(([k, l]) => [k, l, rows.filter((r) => r.state === k).length] as [ClientState, string, number])]} /></div>
        <button type="button" onClick={() => setAdding(true)} className="btn-brick"><Plus width={17} height={17} />Add client</button>
      </div>
      {shown.length === 0 ? <Empty>{rows.length ? "No client matches that." : "Clients appear here when they book, or when you add them."}</Empty> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/clients/${r.id}`} className="group flex min-h-18 items-center gap-4 px-4 py-3 transition-colors hover:bg-foreground/[0.04] md:px-6">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-[3px] bg-[#071c37] font-display font-extrabold text-white ring-1 ring-white/15">{r.name[0]}</span>
                <span className="min-w-0 flex-1"><span className="block truncate font-bold">{r.name}</span><span className="block truncate text-sm text-muted">{[r.goal, r.city].filter(Boolean).join(", ") || r.mobile}</span></span>
                <span className={`hidden w-52 text-sm md:block ${r.due ? "font-bold text-accent-text" : "text-muted"}`}>{r.next ? `Call ${r.next}` : r.followUp}</span>
                {r.sample && <span className="max-sm:hidden"><Tag>Sample</Tag></span>}
                <Tag tone={stateTone(r.state)}>{clientStates[r.state]}</Tag>
                <ArrowRight width={16} height={16} className="shrink-0 text-muted transition-transform group-hover:translate-x-1 max-sm:hidden" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {adding && <Dialog title="Add a client" onClose={() => setAdding(false)}><ClientForm onDone={(id) => router.push(`/admin/clients/${id}`)} /></Dialog>}
    </>
  );
}

export type Profile = Basics & {
  id: string; since: string; today: string; due: string;
  plan: { food: string; training: string; at: string };
  notes: { at: number; when: string; by: string; text: string }[];
  weights: { d: string; kg: number }[];
  calls: { id: string; when: string; state: string; tone: "good" | "wait" | "bad" | "plain" }[];
  access: { name: string; until: string; open: boolean }[];
  signIn: { email: string; how: string; seen: string; since: string; off: boolean; checked: boolean } | null;
  maybe: { id: string; name: string; about: string; stuck: boolean } | null;
  did: { workouts: number; last: { week: string; rating: number; note: string } | null } | null;
  sample: boolean;
  /** Email is set up */
  mail: boolean;
  orders: { id: string; number: string; when: string; what: string; total: string; state: string; tone: "good" | "wait" | "bad" | "plain" }[] | null;
};

export function ClientProfile({ c, children }: { c: Profile; children?: ReactNode }) {
  const [busy, run] = useAct();
  const router = useRouter();
  const [open, setOpen] = useState<"edit" | "call" | "plan" | null>(null);
  const [note, setNote] = useState("");
  const [plan, setPlan] = useState({ food: c.plan.food, training: c.plan.training });
  const [kg, setKg] = useState({ d: c.today, kg: "" });
  const [first, last] = [c.weights[0], c.weights.at(-1)];
  const change = first && last && c.weights.length > 1 ? Math.round((last.kg - first.kg) * 10) / 10 : null;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="grid gap-5">
        {c.maybe && <SamePerson c={c} maybe={c.maybe} />}
        <section className="dash-in rounded-2xl bg-[#071c37] p-5 text-white md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3"><p className="max-w-md font-display text-xl font-extrabold tracking-tight md:text-2xl">{c.goal || "No goal written yet"}</p><span className="rounded-[3px] bg-white/15 px-3 py-1.5 text-sm font-bold">{clientStates[c.state]}</span></div>
          <p className="mt-3 text-white/75 [overflow-wrap:anywhere]">{[c.mobile && `+91 ${c.mobile}`, c.email, c.city].filter(Boolean).join(", ")}</p>
          <p className="mt-1 text-sm text-white/60">Since {c.since}{c.source && `, found you through ${sourceName(c.source)}`}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {c.mobile && <><a href={`https://wa.me/91${c.mobile}`} target="_blank" rel="noreferrer" className="btn-brick"><Whatsapp width={18} height={18} />WhatsApp</a><a href={`tel:+91${c.mobile}`} aria-label="Call" className="btn-brick btn-brick--ghost-light !px-3.5"><Phone width={17} height={17} /></a></>}
            <Link href={`/admin/messages?client=${c.id}`} className="btn-brick btn-brick--ghost-light"><Chat width={17} height={17} />Messages</Link>
            <button type="button" onClick={() => setOpen("call")} className="btn-brick btn-brick--ghost-light"><Calendar width={17} height={17} />Book a call</button>
            <button type="button" onClick={() => setOpen("edit")} className="btn-brick btn-brick--ghost-light">Edit</button>
          </div>
        </section>

        <Panel title="Plan" i={1} right={<button type="button" onClick={() => setOpen("plan")} className={smallBtn}>{c.plan.at ? "Change" : "Write a plan"}</button>}>
          {c.plan.at ? (
            <div className="grid gap-6 md:grid-cols-2">
              {([["Food", c.plan.food], ["Training", c.plan.training]] as const).map(([t, text]) => <section key={t}><h3 className="mb-1.5 text-sm font-bold text-accent-text">{t}</h3><p className="whitespace-pre-wrap leading-relaxed">{text || "Nothing yet"}</p></section>)}
              <p className="text-sm text-muted md:col-span-2">Written {c.plan.at}. {c.signIn ? `${c.name.split(" ")[0]} sees this under Plans in their dashboard.` : "They see it in their dashboard once they have an account. Until then, send it to them."}</p>
            </div>
          ) : <p className="text-muted">No plan yet. Write what they should eat and how they should train.</p>}
        </Panel>

        <Panel title="Weight" i={2} right={change !== null && <span className="font-display font-extrabold tabular-nums">{change > 0 ? "+" : ""}{change} kg</span>}>
          {c.weights.length > 1 && <WeightChart points={c.weights} />}
          <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); run(() => addWeight(c.id, kg.d, Number(kg.kg)), "Weight logged", () => setKg({ ...kg, kg: "" })); }}>
            <Text label="Date" type="date" max={c.today} required value={kg.d} onChange={(e) => setKg({ ...kg, d: e.target.value })} className="w-44" />
            <Text label="Weight (kg)" inputMode="decimal" required value={kg.kg} onChange={(e) => setKg({ ...kg, kg: e.target.value.replace(/[^\d.]/g, "") })} className="w-32" />
            <button disabled={busy} className="btn-brick !min-h-12">Log</button>
          </form>
          {c.weights.length > 0 && <details className="mt-5"><summary className="min-h-10 cursor-pointer content-center text-sm font-bold text-muted hover:text-foreground">All weigh-ins</summary><ul className="mt-1 divide-y divide-line">{[...c.weights].reverse().map((w) => <li key={w.d} className="flex min-h-11 items-center justify-between tabular-nums"><span>{w.d}</span><span className="flex items-center gap-4"><strong>{w.kg.toFixed(1)} kg</strong><button type="button" disabled={busy} onClick={() => run(() => removeWeight(c.id, w.d), "Removed")} className="min-h-10 text-sm text-muted underline underline-offset-4 hover:text-foreground">Remove</button></span></li>)}</ul></details>}
        </Panel>

        <Panel title="Notes" i={3}>
          <Area label="Only you and your team see these" value={note} maxLength={6000} onChange={(e) => setNote(e.target.value)} />
          <button type="button" disabled={busy || !note.trim()} onClick={() => run(() => addNote(c.id, note), "Note added", () => setNote(""))} className="btn-brick mt-3 disabled:opacity-50">Add note</button>
          {c.notes.length > 0 && <ul className="mt-6 divide-y divide-line">{c.notes.map((n) => <li key={n.at} className="py-4"><p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{n.text}</p><p className="mt-1.5 flex items-center gap-4 text-sm text-muted">{n.when}, {n.by}<button type="button" disabled={busy} onClick={() => run(() => removeNote(c.id, n.at), "Note removed")} className="min-h-9 underline underline-offset-4 hover:text-foreground">Remove</button></p></li>)}</ul>}
        </Panel>
      </div>

      <div className="grid gap-5">
        <Panel title="Follow up" i={1} right={c.due && <Tag tone="bad">{c.due}</Tag>}>
          <Text label="Remind me on" type="date" value={c.followUp} onChange={(e) => run(() => setFollowUp(c.id, e.target.value), "Reminder set")} disabled={busy} />
          {c.followUp && <button type="button" disabled={busy} onClick={() => run(() => setFollowUp(c.id, ""), "Done")} className={`${smallBtn} mt-3`}>Done, clear it</button>}
        </Panel>
        <SignIn c={c} />
        {children}
        {c.did && <Panel title="In their dashboard" i={2}><p className="font-semibold">{c.did.workouts} {c.did.workouts === 1 ? "workout" : "workouts"} done</p>{c.did.last && <p className="mt-2 text-muted [overflow-wrap:anywhere]">Last check-in: {["Tough", "Hard", "OK", "Good", "Great"][c.did.last.rating - 1]}{c.did.last.note && `. "${c.did.last.note}"`}</p>}</Panel>}
        <Panel title="Calls" i={2}>{c.calls.length ? <ul className="-my-2 divide-y divide-line">{c.calls.map((b) => <li key={b.id}><Link href={`/admin/bookings/${b.id}`} className="flex min-h-12 items-center justify-between gap-3 py-2 font-semibold hover:text-accent-text">{b.when}<Tag tone={b.tone}>{b.state}</Tag></Link></li>)}</ul> : <p className="text-muted">No calls yet.</p>}</Panel>
        {c.access.length > 0 && <Panel title="Has access to" i={3}><ul className="-my-2 divide-y divide-line">{c.access.map((a, i) => <li key={i} className="flex min-h-12 items-center justify-between gap-3 py-2"><span className="font-semibold">{a.name}</span><span className="text-right text-sm text-muted">{a.until}</span></li>)}</ul></Panel>}
        {c.orders && <Panel title="Orders" i={4} right={<Link href={`/admin/orders?client=${c.id}`} className={smallBtn}><Plus width={15} height={15} />Add</Link>}>{c.orders.length ? <ul className="-my-2 divide-y divide-line">{c.orders.map((o) => <li key={o.id} className="flex items-center justify-between gap-3 py-3"><span className="min-w-0"><span className="block truncate font-semibold">{o.what}</span><span className="block text-sm text-muted">{o.number}, {o.when}</span></span><span className="shrink-0 text-right"><span className="block font-bold tabular-nums">{o.total}</span><Tag tone={o.tone}>{o.state}</Tag></span></li>)}</ul> : <p className="text-muted">Nothing bought yet.</p>}</Panel>}
        <div className="flex flex-wrap gap-2">
          <a download href={`/admin/export?what=client&id=${c.id}`} className={smallBtn}>Download their details</a>
          <Sure ask={`This deletes ${c.name}'s details, bookings, answers, plan, notes, messages and sign-in for good. Payments stay in Orders without the name.`} yes="Delete for good" onYes={() => run(() => deleteClient(c.id), "Client deleted", () => router.push("/admin/clients"))}>Delete client</Sure>
        </div>
      </div>

      {open === "edit" && <Dialog title="Edit details" onClose={() => setOpen(null)}><ClientForm id={c.id} start={{ name: c.name, email: c.email, mobile: c.mobile, city: c.city, goal: c.goal, state: c.state, followUp: c.followUp, source: c.source }} onDone={() => setOpen(null)} /></Dialog>}
      {open === "call" && <AddCall client={c.id} clients={[]} onClose={() => setOpen(null)} />}
      {open === "plan" && <Dialog title={`${c.name}'s plan`} wide onClose={() => setOpen(null)}><div className="grid gap-5 md:grid-cols-2"><Area label="Food" rows={12} maxLength={12000} placeholder={"Breakfast: \nLunch: \nSnack: \nDinner: "} value={plan.food} onChange={(e) => setPlan({ ...plan, food: e.target.value })} /><Area label="Training" rows={12} maxLength={12000} placeholder={"Monday: \nTuesday: "} value={plan.training} onChange={(e) => setPlan({ ...plan, training: e.target.value })} /></div><button type="button" disabled={busy} onClick={() => run(() => savePlan(c.id, plan.food, plan.training), "Plan saved", () => setOpen(null))} className="btn-brick mt-5 !min-h-12">Save plan</button></Dialog>}
    </div>
  );
}
