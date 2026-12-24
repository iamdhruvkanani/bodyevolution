/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Dialog, inputCls, Panel, Pills, Select, smallBtn, Sure, Tag, Text, toast, Toggle, useAct } from "@/components/admin/kit";
import { Download, Plus } from "@/components/ui/Icons";
import { changeMyPassword } from "@/server/actions/auth";
import { savePart } from "@/server/actions/content";
import type { DatabaseCheck } from "@/server/connect";
import { addStaff, changeStaff, checkStorage, clearSamples, loadSamples, removeStaff, setMail, testMail } from "@/server/actions/settings";

type Role = "owner" | "coach" | "editor";
export type Switches = { homeVersion: "v1" | "v2"; headerVersion: "v1" | "v2"; dietPlans: boolean; takeBookings: boolean; signUp: boolean; countVisits: boolean; showReviews: boolean };
export type Person = { id: string; name: string; email: string; role: Role; active: boolean; me: boolean };
type MailSwitches = { calls: boolean; reminders: boolean; messages: boolean; reviews: boolean; team: boolean };
export type Mail = { on: boolean; from: string; me: string; switches: MailSwitches; clock: { on: boolean; last: string }; team: string[]; rows: { when: string; to: string; what: string; ok: boolean; problem?: string }[] };
export type Props = {
  me: { name: string; email: string };
  owner: null | {
    switches: Switches;
    people: Person[];
    roles: { id: Role; label: string; about: string }[];
    log: { when: string; who: string; what: string }[];
    storage: { where: string; ok: boolean; private: boolean; problem?: string };
    samples: boolean;
    legalDraft: boolean;
    google: boolean;
    mail: Mail;
  };
};

export function Settings({ me, owner, start }: Props & { start: string }) {
  const [tab, setTab] = useState<string>(!owner ? "me" : ["people", "emails", "data", "log", "me"].includes(start) ? start : "switches");
  return (
    <>
      {owner && <div className="mb-6"><Pills label="Settings" value={tab} onChange={setTab} options={[["switches", "Switches"], ["people", "People"], ["emails", "Emails"], ["data", "Data and backup"], ["log", "Activity"], ["me", "My account"]]} /></div>}
      {owner && tab === "switches" && <SwitchPanel start={owner.switches} legalDraft={owner.legalDraft} google={owner.google} />}
      {owner && tab === "people" && <People people={owner.people} roles={owner.roles} />}
      {owner && tab === "emails" && <Emails m={owner.mail} />}
      {owner && tab === "data" && <Data storage={owner.storage} samples={owner.samples} />}
      {owner && tab === "log" && <Panel title="Activity"><ul className="-my-3 divide-y divide-line">{owner.log.map((l, i) => <li key={i} className="flex flex-wrap justify-between gap-x-6 py-3"><span><strong>{l.who}</strong> {l.what.charAt(0).toLowerCase() + l.what.slice(1)}</span><span className="text-sm text-muted">{l.when}</span></li>)}</ul></Panel>}
      {tab === "me" && <Mine me={me} />}
    </>
  );
}

function SwitchPanel({ start, legalDraft, google }: { start: Switches; legalDraft: boolean; google: boolean }) {
  const [v, setV] = useState(start);
  const [busy, run] = useAct();
  // Each switch saves by itself. If that fails, it goes back.
  const put = (x: Partial<Switches>, said: string) => {
    const next = { ...v, ...x };
    setV(next);
    run(async () => { const r = await savePart("features", next); if (!r.ok) setV(v); return r; }, said);
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Panel title="Selling">
        <div className="grid gap-6">
          <Toggle label="Sell diet plans" hint="Brings back the plans page, the menu link, the cart choice and everything else about plans." on={v.dietPlans} disabled={busy} onChange={(on) => put({ dietPlans: on }, on ? "Diet plans are on sale" : "Diet plans are hidden")} />
          <Toggle label="Keep booking forms" hint="People's forms arrive under Bookings and hold the time they picked. No money is taken yet: ask for the deposit yourself." on={v.takeBookings} disabled={busy} onChange={(on) => put({ takeBookings: on }, on ? "Booking forms are saved now" : "Booking forms are not saved")} />
          {legalDraft && <p className="rounded-[3px] bg-accent/10 p-4 text-sm leading-relaxed">Your legal pages are still a draft. Finish them before you keep health answers.</p>}
        </div>
      </Panel>
      <Panel title="Client accounts" i={1}>
        <div className="grid gap-6">
          <Toggle label="Anyone can sign up" hint="Off means only clients you invite can make an account. You invite someone from their page under Clients." on={v.signUp} disabled={busy} onChange={(on) => put({ signUp: on }, on ? "Anyone can sign up now" : "Only invited clients can sign up now")} />
          <p className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5"><strong>Continue with Google</strong><Tag tone={google ? "good" : "wait"}>{google ? "On" : "Not set up"}</Tag>{!google && <span className="w-full text-sm leading-relaxed text-muted">The button shows once two values from Google are in your hosting settings. The steps are in docs/SIGN-IN.md.</span>}</p>
        </div>
      </Panel>
      <Panel title="Design" i={2}>
        <div className="grid gap-6">
          <Toggle label="New Home page" hint="Off brings back the first Home page." on={v.homeVersion === "v2"} disabled={busy} onChange={(on) => put({ homeVersion: on ? "v2" : "v1" }, "Home page changed")} />
          <Toggle label="New header" hint="Off brings back the first header." on={v.headerVersion === "v2"} disabled={busy} onChange={(on) => put({ headerVersion: on ? "v2" : "v1" }, "Header changed")} />
        </div>
      </Panel>
      <Panel title="Reviews" i={3}>
        <Toggle label="Show reviews" hint="Real ones you approved, once there are three. Off hides them everywhere and stops the emails that ask for one." on={v.showReviews} disabled={busy} onChange={(on) => put({ showReviews: on }, on ? "Reviews can show now" : "Reviews are hidden")} />
      </Panel>
      <Panel title="Statistics" i={4}>
        <Toggle label="Count visits" hint="For Reports. Without cookies or names. Your own team is not counted." on={v.countVisits} disabled={busy} onChange={(on) => put({ countVisits: on }, on ? "Visits are counted now" : "Visits are not counted")} />
      </Panel>
    </div>
  );
}

function Emails({ m }: { m: Mail }) {
  const [v, setV] = useState(m.switches);
  const [busy, run] = useAct();
  const put = (x: Partial<MailSwitches>) => {
    const next = { ...v, ...x };
    setV(next);
    run(async () => { const r = await setMail(next); if (!r.ok) setV(v); return r; });
  };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel title="Your mailbox" right={<Tag tone={m.on ? "good" : "wait"}>{m.on ? "On" : "Not set up"}</Tag>}>
        {m.on ? (
          <>
            <p className="text-muted">Emails go out from</p>
            <p className="font-semibold [overflow-wrap:anywhere]">{m.from}</p>
            <button type="button" disabled={busy} onClick={() => run(testMail)} className="btn-brick mt-5">{busy ? "Sending" : "Send me a test"}</button>
            <p className="mt-3 text-sm text-muted">It goes to {m.me}.</p>
          </>
        ) : <p className="leading-relaxed text-muted">Add the address and password of your mailbox to your hosting settings and emails start by themselves. The steps are in docs/EMAIL.md.</p>}
      </Panel>
      <Panel title="Reminder clock" i={1} right={<Tag tone={m.clock.on ? "good" : "wait"}>{m.clock.on ? "On" : m.clock.last ? "Stopped" : "Not set up"}</Tag>}>
        <p className="leading-relaxed text-muted">Something has to look every few minutes whether a reminder is due, or whether to ask for a review. Supabase can do it. The steps are in docs/EMAIL.md.</p>
        {m.clock.last && <p className="mt-3 text-sm font-semibold">Last looked: {m.clock.last}</p>}
      </Panel>
      <Panel title="What goes out" i={2}>
        <div className="grid gap-6">
          <Toggle label="Calls" hint="Form received, booked with the Meet link, changed, cancelled." on={v.calls} disabled={busy} onChange={(calls) => put({ calls })} />
          <Toggle label="Reminders" hint="The day before and an hour before, to people who chose email." on={v.reminders} disabled={busy} onChange={(reminders) => put({ reminders })} />
          <Toggle label="New messages" hint="Tells a client with an account that you wrote. At most one an hour." on={v.messages} disabled={busy} onChange={(messages) => put({ messages })} />
          <Toggle label="Ask for a review" hint="Once, three days after a call, and once, four weeks after they buy a program or membership." on={v.reviews} disabled={busy} onChange={(reviews) => put({ reviews })} />
          <Toggle label="Tell our team" hint={`New forms, accounts, messages, reviews and contact page, to ${m.team.join(", ") || "nobody yet"}.`} on={v.team} disabled={busy} onChange={(team) => put({ team })} />
          <p className="border-t border-line pt-5 text-sm leading-relaxed text-muted">Private links and new passwords always go out, because people ask for them. <Link href="/admin/website/emails" className="font-semibold text-accent-text underline underline-offset-4">Change the words</Link></p>
        </div>
      </Panel>
      <Panel title="Last emails" i={3}>
        {m.rows.length ? <ul className="-my-3 divide-y divide-line">{m.rows.map((r, i) => <li key={i} className="py-3"><p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"><span className="font-semibold [overflow-wrap:anywhere]">{r.to}</span><Tag tone={r.ok ? "good" : "bad"}>{r.ok ? "Sent" : "Not sent"}</Tag></p><p className="text-sm text-muted">{r.what}, {r.when}</p>{r.problem && <p className="mt-1 text-sm font-semibold text-accent-text">{r.problem}</p>}</li>)}</ul> : <p className="text-muted">Nothing sent yet.</p>}
      </Panel>
    </div>
  );
}

function People({ people, roles }: { people: Person[]; roles: { id: Role; label: string; about: string }[] }) {
  const [busy, run] = useAct();
  const [adding, setAdding] = useState(false);
  const [pw, setPw] = useState<Person | null>(null);
  const [v, setV] = useState({ name: "", email: "", role: "coach" as Role, password: "" });
  const [next, setNext] = useState("");
  return (
    <Panel title="People" right={<button type="button" onClick={() => setAdding(true)} className="btn-brick"><Plus width={17} height={17} />Add someone</button>}>
      <ul className="-my-3 divide-y divide-line">
        {people.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
            <span className="min-w-0"><strong className="flex items-center gap-2">{p.name}{p.me && <Tag>You</Tag>}{!p.active && <Tag tone="bad">Switched off</Tag>}</strong><span className="block text-sm text-muted [overflow-wrap:anywhere]">{p.email}</span></span>
            {p.me ? <span className="text-sm font-semibold text-muted">{roles.find((r) => r.id === p.role)?.label}</span> : (
              <span className="flex flex-wrap gap-2">
                <select aria-label={`Role of ${p.name}`} disabled={busy} value={p.role} onChange={(e) => run(() => changeStaff(p.id, { role: e.target.value as Role }), "Role changed")} className={`${inputCls} !min-h-10 !w-auto text-sm`}>{roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</select>
                <button type="button" onClick={() => setPw(p)} className={smallBtn}>New password</button>
                <button type="button" disabled={busy} onClick={() => run(() => changeStaff(p.id, { active: !p.active }), p.active ? "Switched off" : "Switched on")} className={smallBtn}>{p.active ? "Switch off" : "Switch on"}</button>
                <Sure disabled={busy} ask={`${p.name} is signed out and can no longer get in.`} yes="Remove" onYes={() => run(() => removeStaff(p.id), "Removed")}>Remove</Sure>
              </span>
            )}
          </li>
        ))}
      </ul>
      {adding && (
        <Dialog title="Add someone" onClose={() => setAdding(false)}>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); run(() => addStaff(v), "Added. Give them the email and password yourself.", () => { setAdding(false); setV({ name: "", email: "", role: "coach", password: "" }); }); }}>
            <Text label="Name" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
            <Text label="Email" type="email" required autoComplete="off" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
            <Select label="Role" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value as Role })} hint={roles.find((r) => r.id === v.role)?.about}>{roles.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</Select>
            <Text label="First password" type="text" required minLength={10} autoComplete="new-password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} hint="10 characters or more. They can change it under My account." />
            <button disabled={busy} className="btn-brick mt-2 !min-h-12">{busy ? "Adding" : "Add"}</button>
          </form>
        </Dialog>
      )}
      {pw && (
        <Dialog title={`New password for ${pw.name}`} onClose={() => { setPw(null); setNext(""); }}>
          <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); run(() => changeStaff(pw.id, { password: next }), "Password changed", () => { setPw(null); setNext(""); }); }}>
            <Text label="Password" type="text" required minLength={10} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} hint="They are signed out everywhere and need this to get back in." />
            <button disabled={busy} className="btn-brick !min-h-12">Set password</button>
          </form>
        </Dialog>
      )}
    </Panel>
  );
}

/** Splits a backup into pieces a host will accept (Vercel refuses over 4.5 MB). Null when it is not a backup. */
function backupParts(text: string): string[] | null {
  let b: { bodyEvolutionBackup?: number; records?: Record<string, Record<string, unknown>>; photos?: Record<string, string> };
  try { b = JSON.parse(text); } catch { return null; }
  if (b?.bodyEvolutionBackup !== 1 || !b.records) return null;
  type Part = { bodyEvolutionBackup: 1; more?: boolean; records: Record<string, Record<string, unknown>>; photos: Record<string, string> };
  const parts: Part[] = [];
  let size = Infinity;
  const place = (bytes: number) => {
    if (size + bytes > 3_000_000) { parts.push({ bodyEvolutionBackup: 1, more: true, records: {}, photos: {} }); size = 0; }
    size += bytes;
    return parts[parts.length - 1];
  };
  // Photos first, so nothing ever points at a photo that is not there yet
  for (const [id, data] of Object.entries(b.photos ?? {})) place(data.length + 60).photos[id] = data;
  for (const [kind, all] of Object.entries(b.records)) for (const [id, data] of Object.entries(all)) (place(new Blob([JSON.stringify(data)]).size + 300).records[kind] ??= {})[id] = data;
  if (parts.length) delete parts[parts.length - 1].more;
  return parts.map((p) => JSON.stringify(p));
}

function Data({ storage, samples }: { storage: NonNullable<Props["owner"]>["storage"]; samples: boolean }) {
  const [busy, run] = useAct();
  const file = useRef<HTMLInputElement>(null);
  const [putting, setPutting] = useState(false);
  const [checked, setChecked] = useState<DatabaseCheck | null>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const restore = async () => {
    if (!picked) return;
    setPutting(true);
    try {
      const parts = backupParts(await picked.text());
      if (!parts) toast("That is not a backup made here.", true);
      else {
        let n = 0;
        for (const body of parts) {
          const r = await fetch("/admin/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body });
          const d = (await r.json()) as { n?: number; error?: string };
          if (!r.ok) throw new Error(d.error);
          n += d.n ?? 0;
        }
        toast(`${n} records are back`);
        location.reload();
      }
    } catch (e) { toast(`${(e instanceof Error && e.message.endsWith(".") && e.message) || "That did not finish."} You can safely restore the same file again.`, true); }
    setPutting(false);
    setPicked(null);
  };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Panel title="Where things are kept" right={<Tag tone={storage.ok ? "good" : "bad"}>{storage.ok ? "Working" : "Needs you"}</Tag>}>
        {storage.problem ? <p className="font-semibold text-accent-text">{storage.problem}</p> : <p>{storage.where === "database" ? "In your database." : "In files on this computer. Good for trying things out. A live website on Vercel needs a database."}</p>}
        {storage.private && <p className="mt-3 text-muted">Client details, health answers, orders and messages are locked with your data key.</p>}
        {checked && <ul className="mt-4 divide-y divide-line border-y border-line">{([["Saves and reads", true, `${checked.ms} ms to answer`], ["Connection is encrypted", checked.encrypted, checked.encrypted ? "Yes" : "No, it is on this computer"], ["Closed to outsiders", checked.closed, checked.closed ? "Yes" : "No, tell your developer"], ["Space used", true, `${checked.mb} MB`]] as const).map(([k, ok, v]) => <li key={k} className="flex min-h-11 items-center justify-between gap-4 py-2"><span className="font-semibold">{k}</span><span className={ok ? "text-muted" : "font-bold text-accent-text"}>{v}</span></li>)}</ul>}
        {storage.where === "database" && <button type="button" disabled={busy} onClick={() => run(checkStorage, "The database works", (r) => setChecked(r.check ?? null))} className={`${smallBtn} mt-4`}>{busy ? "Checking" : "Check the database"}</button>}
      </Panel>
      <Panel title="Backup" i={1}>
        <p className="mb-4 text-muted">One file with everything except accounts. It holds health details, so keep it somewhere safe.</p>
        <div className="flex flex-wrap gap-2">
          <a download href="/admin/backup" className="btn-brick"><Download width={17} height={17} />Download a backup</a>
          <input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { setPicked(e.target.files?.[0] ?? null); e.target.value = ""; }} />
          <button type="button" disabled={putting} onClick={() => file.current?.click()} className={`${smallBtn} !min-h-11`}>{putting ? "Restoring" : "Restore one"}</button>
        </div>
        {picked && <Dialog title="Restore this backup?" onClose={() => setPicked(null)}><p className="text-muted">{picked.name}: what is in the file replaces what is here now. Anything newer stays.</p><div className="mt-6 flex gap-3"><button type="button" disabled={putting} onClick={() => void restore()} className="btn-brick">{putting ? "Restoring" : "Restore"}</button><button type="button" onClick={() => setPicked(null)} className="btn-brick btn-brick--outline">Not now</button></div></Dialog>}
      </Panel>
      <Panel title="Samples" i={2} id="samples">
        <p className="mb-4 text-muted">{samples ? "Invented clients, calls and orders are loaded. They are marked Sample." : "Load a few invented clients, calls and orders to see how the admin works."}</p>
        {samples ? <button type="button" disabled={busy} onClick={() => run(clearSamples, "Samples removed")} className="btn-brick">Remove the samples</button> : <button type="button" disabled={busy} onClick={() => run(loadSamples, "Samples loaded")} className={smallBtn}>Load samples</button>}
      </Panel>
    </div>
  );
}

function Mine({ me }: { me: { name: string; email: string } }) {
  const [busy, run] = useAct();
  const [v, setV] = useState({ now: "", next: "" });
  return (
    <Panel title="My account" className="max-w-xl">
      <p className="mb-6 text-muted">{me.name}, {me.email}</p>
      <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); run(() => changeMyPassword(v.now, v.next), "Password changed", () => setV({ now: "", next: "" })); }}>
        <Text label="Current password" type="password" required autoComplete="current-password" value={v.now} onChange={(e) => setV({ ...v, now: e.target.value })} />
        <Text label="New password" type="password" required minLength={10} autoComplete="new-password" value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} hint="10 characters or more." />
        <button disabled={busy} className="btn-brick mt-1 justify-self-start">{busy ? "Changing" : "Change password"}</button>
      </form>
    </Panel>
  );
}
