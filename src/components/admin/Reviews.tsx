/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useState } from "react";
import type { Review, ReviewState } from "@/admin/types";
import { waLink } from "@/admin/when";
import { Area, Dialog, Empty, inputCls, Panel, Pills, Select, smallBtn, Sure, Tag, Text, textBtn, toast, Toggle, useAct, useAsked } from "@/components/admin/kit";
import { Check, Copy, Mail, Plus, Star, Whatsapp } from "@/components/ui/Icons";
import { starWords, writtenIn } from "@/content/client-reviews";
import { answerReview, askByMail, askLink, deleteReview, hideReview, pinReview, saveHandReview, showReview } from "@/server/actions/admin-reviews";

export type Row = Review & { person: string; when: string; said: string };
type Sum = { average: number; n: number; bars: { stars: number; n: number }[]; need: number; on: boolean; asked: number; wrote: number; auto: boolean; settings: boolean };
type Things = { about: string; what: string }[];
type Who = { id: string; name: string }[];

export const Marks = ({ n, size = 17 }: { n: number; size?: number }) => (
  <span role="img" aria-label={`${n} of 5 stars`} className="inline-flex gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Star key={i} width={size} height={size} className={i <= n ? "text-accent" : "text-foreground/15"} />)}</span>
);

export function Reviews({ rows, sum, things, clients }: { rows: Row[]; sum: Sum; things: Things; clients: Who }) {
  const count = (s: ReviewState) => rows.filter((r) => r.state === s).length;
  const [tab, setTab] = useState<ReviewState>(count("new") || !count("shown") ? "new" : "shown");
  const [adding, setAdding] = useAsked();
  // The same order as the website: the ones shown first, then the newest
  const list = rows.filter((r) => r.state === tab).sort((a, b) => Number(!!b.pin) - Number(!!a.pin) || b.at - a.at);
  return (
    <>
      <Summary s={sum} />
      <div className="mb-5 mt-8 flex flex-wrap items-center justify-between gap-4">
        <Pills label="Which reviews" value={tab} onChange={setTab} options={[["new", "To check", count("new")], ["shown", "On the website", count("shown")], ["hidden", "Not shown", count("hidden")]]} />
        <button type="button" onClick={() => setAdding(true)} className="btn-brick"><Plus width={17} height={17} />Add a review</button>
      </div>
      {list.length ? <ul className="grid items-start gap-5 xl:grid-cols-2">{list.map((r, i) => <li key={r.id}><Item r={r} i={i} things={things} clients={clients} /></li>)}</ul>
        : <Empty>{tab === "new" ? "Nothing to check. New reviews wait here until you have read them." : tab === "shown" ? "Nothing is on the website yet. Ask a happy client: open their page under Clients and press Ask for a review." : "You have not kept any review off the website."}</Empty>}
      {adding && <Hand things={things} clients={clients} onClose={() => setAdding(false)} />}
    </>
  );
}

function Summary({ s }: { s: Sum }) {
  const most = Math.max(1, ...s.bars.map((b) => b.n));
  return (
    <section aria-label="In numbers" className="dash-in grid gap-7 rounded-2xl bg-[#071c37] p-5 text-white md:grid-cols-[auto_1fr_1.2fr] md:items-center md:gap-12 md:p-8">
      <div>
        <p className="font-display text-6xl font-extrabold leading-none tabular-nums">{s.n ? s.average.toFixed(1) : "0"}</p>
        <p className="mt-2.5 text-white/75">{s.n ? `of 5, from ${s.n} ${s.n === 1 ? "review" : "reviews"}` : "reviews on the website"}</p>
      </div>
      <ul className="grid gap-2">
        {s.bars.map((b) => <li key={b.stars} className="flex items-center gap-3 text-sm"><span className="w-12 shrink-0 text-white/75">{b.stars} {b.stars === 1 ? "star" : "stars"}</span><span className="h-2 min-w-16 flex-1 rounded-[2px] bg-white/12"><i className="block h-full rounded-[2px] bg-[#db4642]" style={{ width: `${(b.n / most) * 100}%` }} /></span><span className="w-6 text-right font-bold tabular-nums">{b.n}</span></li>)}
      </ul>
      <div className="grid gap-3 leading-relaxed text-white/80">
        <p>{!s.on ? "Reviews are switched off, so visitors see none." : s.need ? <><strong className="text-white">{s.need} more {s.need === 1 ? "review" : "reviews"}</strong> on the website, and they start to show. Until then the section stays hidden.</> : <>They show on the Home page, on what they are about, and on <a href="/reviews" target="_blank" rel="noopener" className="font-bold text-white underline underline-offset-4">their own page</a>.</>}</p>
        <p>{s.asked ? `You asked ${s.asked} ${s.asked === 1 ? "person" : "people"}, and ${s.wrote} wrote one. ` : ""}{s.auto ? "Clients are asked by email three days after a call, and four weeks after they buy a program or membership." : "Emails that ask for a review are off."}{s.settings && <> <Link href={`/admin/settings?tab=${s.on ? "emails" : "switches"}`} className="font-bold text-white underline underline-offset-4">Change this</Link></>}</p>
      </div>
    </section>
  );
}

const reasons = ["Rude or hurtful", "Private details, or someone else's name", "Not about us", "They asked to take it down"];
function Item({ r, i, things, clients }: { r: Row; i: number; things: Things; clients: Who }) {
  const [busy, run] = useAct(), [open, setOpen] = useState<"hide" | "answer" | "edit" | null>(null), [why, setWhy] = useState(""), [other, setOther] = useState(""), [reply, setReply] = useState(r.reply);
  const close = () => setOpen(null), shows = r.who || "No name";
  return (
    <Panel i={i} className={busy ? "opacity-60" : ""}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-3"><Marks n={r.stars} /><span className="text-sm font-bold">{starWords[r.stars - 1]}</span></span>
        <span className="flex gap-2">{r.sample && <Tag>Sample</Tag>}{r.pin && <Tag tone="good">Shown first</Tag>}{r.from === "admin" && <Tag>Added by hand</Tag>}</span>
      </div>
      <blockquote lang={writtenIn(r.text)} className="mt-4 whitespace-pre-line text-lg leading-relaxed [overflow-wrap:anywhere]">{r.text}</blockquote>
      <p className="mt-4 font-bold [overflow-wrap:anywhere]">{shows}{r.city && <span className="font-normal text-muted">, {r.city}</span>}</p>
      <p className="mt-0.5 text-sm text-muted [overflow-wrap:anywhere]">{r.what}. {r.when}{r.person && r.client && <>. Written by <Link href={`/admin/clients/${r.client}`} className="font-semibold text-accent-text underline underline-offset-4">{r.person}</Link></>}{r.via && `. Sent on ${r.via}, they agreed`}</p>
      {r.state === "hidden" && r.why && <p className="mt-4 rounded-[3px] bg-foreground/[0.06] p-3 text-sm">Not shown: {r.why}</p>}
      {r.reply && open !== "answer" && <div className="mt-4 border-l-2 border-accent pl-4"><p className="text-sm font-bold">Your answer</p><p className="mt-1 whitespace-pre-line leading-relaxed [overflow-wrap:anywhere]">{r.reply}</p></div>}
      {open === "answer" && (
        <form className="mt-5" onSubmit={(e) => { e.preventDefault(); run(() => answerReview(r.id, reply), reply.trim() ? "Answer saved" : "Answer removed", close); }}>
          <Area label="Your answer" hint="Everyone can read it under the review. Leave it empty to remove it." autoFocus maxLength={600} value={reply} onChange={(e) => setReply(e.target.value)} />
          <div className="mt-3 flex gap-2"><button disabled={busy} className="btn-brick">Save</button><button type="button" onClick={close} className="btn-brick btn-brick--outline">Cancel</button></div>
        </form>
      )}
      {open !== "answer" && (
        <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
          {r.state !== "shown" && <button type="button" disabled={busy} onClick={() => run(() => showReview(r.id))} className="btn-brick"><Check width={17} height={17} />Show it</button>}
          {r.state !== "hidden" && <button type="button" disabled={busy} onClick={() => setOpen("hide")} className={`${smallBtn} !min-h-11`}>{r.state === "shown" ? "Take it off" : "Do not show"}</button>}
          <button type="button" disabled={busy} onClick={() => setOpen("answer")} className={`${smallBtn} !min-h-11`}>{r.reply ? "Change answer" : "Answer"}</button>
          {r.state === "shown" && <button type="button" disabled={busy} onClick={() => run(() => pinReview(r.id, !r.pin), r.pin ? "In the usual order" : "Shown first")} className={`${smallBtn} !min-h-11`}>{r.pin ? "Not first" : "Show first"}</button>}
          {r.from === "admin" && <button type="button" disabled={busy} onClick={() => setOpen("edit")} className={`${smallBtn} !min-h-11`}>Edit</button>}
          <Sure className={`${smallBtn} !min-h-11`} disabled={busy} ask={r.from === "client" ? "The review is gone for good, here and on the website. If you only want it off the website, keep it and choose not to show it." : "The review is gone for good, here and on the website."} yes="Delete it" onYes={() => run(() => deleteReview(r.id), "Deleted")}>Delete</Sure>
        </div>
      )}
      {open === "edit" && <Hand r={r} things={things} clients={clients} onClose={close} />}
      {open === "hide" && (
        <Dialog title="Why not show it?" onClose={close}>
          <p className="text-muted">Few stars alone is not a reason. An honest low one makes the others believable, and you can answer it.</p>
          <form className="mt-5" onSubmit={(e) => { e.preventDefault(); run(() => hideReview(r.id, why === "other" ? other : why), "Not shown", close); }}>
            <fieldset className="grid gap-2"><legend className="sr-only">Reason</legend>
              {[...reasons.map((x) => [x, x]), ["other", "Something else"]].map(([v, l]) => <label key={v} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[3px] border border-line-strong px-4 font-semibold has-checked:border-accent has-checked:bg-accent/10"><input type="radio" name="why" required value={v} checked={why === v} onChange={() => setWhy(v)} className="size-4 accent-[var(--accent)]" />{l}</label>)}
            </fieldset>
            {why === "other" && <Text label="Which reason?" className="mt-4" autoFocus required maxLength={200} value={other} onChange={(e) => setOther(e.target.value)} />}
            <button disabled={busy || !why} className="btn-brick mt-5 disabled:opacity-50">{r.state === "shown" ? "Take it off the website" : "Do not show it"}</button>
          </form>
        </Dialog>
      )}
    </Panel>
  );
}

/** Five stars to press */
function StarField({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <fieldset><legend className="mb-1 text-sm font-bold">Stars they gave</legend>
      <div className="flex items-center gap-1">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="relative grid size-11 cursor-pointer place-items-center rounded-[3px] has-focus-visible:outline-2 has-focus-visible:outline-accent"><input type="radio" name="stars" required value={n} checked={value === n} onChange={() => onChange(n)} aria-label={`${n}, ${starWords[n - 1]}`} className="sr-only" /><Star width={27} height={27} className={n <= value ? "text-accent" : "text-foreground/20"} /></label>)}</div>
    </fieldset>
  );
}

const ways = ["WhatsApp", "Instagram", "Google", "Email", "In person", "Paper"];
/** A review someone gave you somewhere else */
function Hand({ r, things, clients, onClose }: { r?: Row; things: Things; clients: Who; onClose: () => void }) {
  const [busy, run] = useAct();
  const [v, setV] = useState({ client: r?.client ?? "", who: r?.who ?? "", city: r?.city ?? "", stars: r?.stars ?? 0, text: r?.text ?? "", about: r?.about ?? things[0].about, via: r?.via ?? ways[0], agree: !!r });
  const put = (x: Partial<typeof v>) => setV({ ...v, ...x });
  return (
    <Dialog title={r ? "Edit this review" : "Add a review"} onClose={onClose}>
      <p className="text-muted">For words sent to you somewhere else, by someone who had a call or bought something. Copy them exactly, spelling and all.</p>
      <form className="mt-5 grid gap-5" onSubmit={(e) => { e.preventDefault(); run(() => saveHandReview(r?.id ?? null, v), "Saved", onClose); }}>
        <Area label="What they said" required style={{ minHeight: "7rem" }} maxLength={800} value={v.text} onChange={(e) => put({ text: e.target.value })} />
        <StarField value={v.stars} onChange={(stars) => put({ stars })} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Text label="Name to show" hint="Empty shows A client." maxLength={40} value={v.who} onChange={(e) => put({ who: e.target.value })} />
          <Text label="City" maxLength={40} value={v.city} onChange={(e) => put({ city: e.target.value })} />
          <Select label="About" value={v.about} onChange={(e) => put({ about: e.target.value })}>{things.map((t) => <option key={t.about} value={t.about}>{t.what}</option>)}</Select>
          <Select label="Sent on" value={v.via} onChange={(e) => put({ via: e.target.value })}>{ways.map((w) => <option key={w}>{w}</option>)}</Select>
        </div>
        <Select label="Which client" hint="Only you see this." value={v.client} onChange={(e) => put({ client: e.target.value })}><option value="">Not in my list</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Toggle label="They said yes" hint="They agreed that these words and this name can be on the website." on={v.agree} onChange={(agree) => put({ agree })} />
        <button disabled={busy || !v.agree || !v.stars || !v.text.trim()} className="btn-brick justify-self-start disabled:opacity-50">{r ? "Save" : "Put it on the website"}</button>
      </form>
    </Dialog>
  );
}

/** On a client's page: ask, or see what they wrote */
export function AskReview({ c }: { c: { id: string; name: string; mobile: string; email: string; mail: boolean; sample: boolean; can: boolean; asked: string; wrote: { id: string; stars: number; text: string; what: string; state: string }[] } }) {
  const [busy, run] = useAct(), [link, setLink] = useState(""), first = c.name.split(" ")[0];
  const words = `Hi ${first}, would you write a few words about training with us? It takes a minute, and it helps people who are still deciding. Good or bad, please be honest. This is your own link: ${link}`;
  const copy = async () => { try { await navigator.clipboard.writeText(link); toast("Copied"); } catch { toast("Copy did not work. Select the link and copy it.", true); } };
  return (
    <Panel title="Review" i={3} right={c.wrote.length > 0 && <Link href="/admin/reviews" className={textBtn}>All reviews</Link>}>
      {c.wrote.map((r) => <div key={r.id} className="mb-5"><p className="flex flex-wrap items-center gap-3"><Marks n={r.stars} size={15} /><Tag tone={r.state === "On the website" ? "good" : r.state === "To check" ? "wait" : "plain"}>{r.state}</Tag></p><p className="mt-2 line-clamp-4 leading-relaxed [overflow-wrap:anywhere]">{r.text}</p><p className="mt-1 text-sm text-muted">{r.what}</p></div>)}
      {c.sample ? <p className="text-muted">Sample clients cannot write a review.</p> : !c.can ? <p className="text-muted">{first} can write one once they had a call or paid for something.</p> : (
        <>
          {c.asked && <p className="mb-3 text-sm text-muted">Last asked {c.asked}.</p>}
          <button type="button" disabled={busy} onClick={() => run(() => askLink(c.id), "Link ready", (x) => { if (x.ok && x.secret) setLink(`${window.location.origin}/review#${x.secret}`); })} className={c.wrote.length || c.asked ? `${smallBtn} !min-h-11` : "btn-brick"}>Ask for a review</button>
        </>
      )}
      {link && (
        <Dialog title={`Ask ${first} for a review`} onClose={() => setLink("")}>
          <p className="text-muted">Only send this to {first}. It works for 60 days, without signing in. You read the review before anyone else.</p>
          <input readOnly aria-label="Private link" value={link} onFocus={(e) => e.target.select()} className={`${inputCls} mt-5 text-sm`} />
          <div className="mt-4 flex flex-wrap gap-3">
            {c.mobile && <a href={waLink(c.mobile, words)} target="_blank" rel="noreferrer" className="btn-brick"><Whatsapp width={18} height={18} />Send on WhatsApp</a>}
            <button type="button" onClick={copy} className="btn-brick btn-brick--outline"><Copy width={17} height={17} />Copy link</button>
            {c.mail && c.email && <button type="button" disabled={busy} onClick={() => run(() => askByMail(c.id), `Sent to ${c.email}`, (x) => { if (x.ok) setLink(""); })} className="btn-brick btn-brick--outline"><Mail width={17} height={17} />Email it</button>}
          </div>
        </Dialog>
      )}
    </Panel>
  );
}
