"use client";

import { useState, type FormEvent } from "react";
import type { MyReviews } from "@/client/types";
import { Stars } from "@/components/home/reviews/Stars";
import { Trouble } from "@/components/auth/Forms";
import { Check, Star } from "@/components/ui/Icons";
import { REVIEW_MAX, REVIEW_MIN, starWords, writtenIn } from "@/content/client-reviews";
import { coach } from "@/content/coach";
import { useT } from "@/i18n/client";
import { removeMyReview, sendReview, type Said } from "@/server/actions/reviews";

const box = "mt-2 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none focus:border-accent";
type Thing = MyReviews["things"][number];

/** Writing, changing and taking down a review. In the dashboard, and on /review with the private link (`token`). */
export function WriteReview({ start, token }: { start: MyReviews; token?: string }) {
  const [all, setAll] = useState(start), [about, setAbout] = useState(() => (start.things.find((t) => !t.mine) ?? start.things[0])?.about ?? "");
  const [editing, setEditing] = useState(false), thing = all.things.find((t) => t.about === about) ?? all.things[0];
  if (!thing) return null;
  const saved = (r: Said) => { if (r.ok) { setAll(r.reviews); setEditing(false); } };
  return (
    <div>
      {all.things.length > 1 && (
        <fieldset className="mb-8"><legend className="text-sm font-semibold">What is it about?</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {all.things.map((t) => <label key={t.about} className="relative flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[3px] border border-line-strong px-4 font-semibold transition-colors has-checked:border-accent has-checked:bg-accent has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="about" className="sr-only" checked={t.about === thing.about} onChange={() => { setAbout(t.about); setEditing(false); }} />{t.mine && <><Check width={15} height={15} strokeWidth={3} /><span className="sr-only">Done, </span></>}<span>{t.what}</span></label>)}
          </div>
        </fieldset>
      )}
      {thing.mine && !editing ? <Sent key={thing.about} t={thing} mine={thing.mine} token={token} onEdit={() => setEditing(true)} onDone={saved} /> : <Write key={thing.about} t={thing} names={all.names} city={all.city} token={token} onDone={saved} onCancel={thing.mine ? () => setEditing(false) : undefined} />}
    </div>
  );
}

const LOST = "That didn't go through. Check your connection and try again.";
function Write({ t, names, city, token, onDone, onCancel }: { t: Thing; names: string[]; city: string; token?: string; onDone: (r: Said) => void; onCancel?: () => void }) {
  const tr = useT(), old = t.mine;
  const [v, setV] = useState({ stars: old?.stars ?? 0, text: old?.text ?? "", who: old && names.includes(old.who) ? old.who : names[0], city: old?.city ?? city, agree: false });
  const [over, setOver] = useState(0), [busy, setBusy] = useState(false), [bad, setBad] = useState(""), lit = over || v.stars, left = REVIEW_MIN - v.text.trim().length;
  const put = (x: Partial<typeof v>) => setV({ ...v, ...x });
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!v.stars) return setBad("Pick how many stars.");
    if (left > 0) return setBad("Please write a little more.");
    if (!v.agree) return setBad("Please tick that we may show it.");
    setBusy(true);
    setBad("");
    const r = await sendReview({ about: t.about, ...v }, token).catch(() => ({ ok: false as const, error: LOST }));
    setBusy(false);
    if (r.ok) onDone(r); else setBad(r.error);
  };
  return (
    <form onSubmit={send} noValidate className="grid gap-7">
      <fieldset onMouseLeave={() => setOver(0)}><legend className="text-sm font-semibold">How was it?</legend>
        <div className="-ml-1.5 mt-1 flex items-center">
          {starWords.map((w, i) => <label key={w} onMouseEnter={() => setOver(i + 1)} className="relative grid size-13 cursor-pointer place-items-center rounded-[3px] transition-transform active:scale-90 has-focus-visible:outline-2 has-focus-visible:outline-accent sm:size-14"><input type="radio" name="stars" value={i + 1} checked={v.stars === i + 1} onChange={() => put({ stars: i + 1 })} aria-label={`${i + 1}, ${tr(w)}`} className="sr-only" /><Star width={38} height={38} className={`transition-colors ${i < lit ? "text-accent" : "text-foreground/20"}`} /></label>)}
          <span aria-hidden="true" className="ml-3 font-display text-lg font-extrabold">{lit ? starWords[lit - 1] : ""}</span>
        </div>
      </fieldset>
      <label className="block"><span className="text-sm font-semibold">Your words</span><span className="mt-0.5 block text-sm text-muted">What did you want, and what changed? Write in any language. Leave out health details you do not want others to read.</span>
        <textarea required rows={5} maxLength={REVIEW_MAX} value={v.text} onChange={(e) => put({ text: e.target.value })} className={`${box} block resize-none py-3 leading-relaxed [field-sizing:content] min-h-36`} />
      </label>
      <fieldset><legend className="text-sm font-semibold">Name to show</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {names.map((n) => <label key={n} className="relative flex min-h-12 cursor-pointer items-center rounded-[3px] border border-line-strong px-4 font-semibold transition-colors has-checked:border-accent has-checked:bg-accent has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"><input type="radio" name="who" className="sr-only" checked={v.who === n} onChange={() => put({ who: n })} />{n ? <span translate="no">{n}</span> : "No name"}</label>)}
        </div>
      </fieldset>
      <label className="block"><span className="text-sm font-semibold">City, if you like</span><input value={v.city} maxLength={40} autoComplete="address-level2" onChange={(e) => put({ city: e.target.value })} className={`${box} min-h-12`} /></label>
      <label className="flex cursor-pointer items-start gap-3 leading-relaxed"><input type="checkbox" checked={v.agree} onChange={(e) => put({ agree: e.target.checked })} className="mt-1 size-5 shrink-0 accent-[var(--accent)]" /><span>These are my own words. Body Evolution may show them on the website with this name. I can take them down at any time.</span></label>
      <div><Trouble>{bad}</Trouble>
        <div className={`flex flex-wrap gap-3 ${bad ? "mt-5" : ""}`}><button disabled={busy} className="btn-brick !min-h-14 px-8 disabled:opacity-60">{busy ? "Sending" : old ? "Send the change" : "Send my review"}</button>{onCancel && <button type="button" onClick={onCancel} className="btn-brick btn-brick--outline !min-h-14">Cancel</button>}</div>
      </div>
    </form>
  );
}

function Sent({ t, mine, token, onEdit, onDone }: { t: Thing; mine: NonNullable<Thing["mine"]>; token?: string; onEdit: () => void; onDone: (r: Said) => void }) {
  const tr = useT(), [sure, setSure] = useState(false), [busy, setBusy] = useState(false), [bad, setBad] = useState("");
  const name = tr(coach.name.split(" ")[0]);
  return (
    <div>
      <p role="status" className="flex items-start gap-3 font-semibold leading-relaxed">{mine.state !== "hidden" && <Check width={20} height={20} strokeWidth={3} className="mt-0.5 shrink-0 text-accent" />}<span>{mine.state === "new" ? tr("Thank you. {coach} reads it first, then it goes on the website.", { coach: name }) : mine.state === "shown" ? "Thank you. Your review is approved for the website." : "This one is not on the website. Write to your coach if you want to know why."}</span></p>
      <div className="mt-6 rounded-2xl border border-line bg-card p-5 md:p-6">
        <Stars value={mine.stars} size={20} />
        <p translate="no" lang={writtenIn(mine.text)} className="mt-4 whitespace-pre-line text-lg leading-relaxed [overflow-wrap:anywhere]">{mine.text}</p>
        <p className="mt-4 font-bold">{mine.who ? <span translate="no">{mine.who}</span> : "No name"}{mine.city && <span translate="no" className="font-normal text-muted">, {mine.city}</span>}</p>
        {mine.reply && <div className="mt-5 border-l-2 border-accent pl-4"><p className="text-sm font-bold">{tr("{coach} answered", { coach: name })}</p><p translate="no" className="mt-1 whitespace-pre-line leading-relaxed [overflow-wrap:anywhere]">{mine.reply}</p></div>}
      </div>
      <Trouble>{bad}</Trouble>
      {sure ? (
        <div className="mt-6"><p className="font-semibold">Take your review down for good?</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" disabled={busy} className="btn-brick !min-h-12 disabled:opacity-60" onClick={async () => { setBusy(true); const r = await removeMyReview(t.about, token).catch(() => ({ ok: false as const, error: LOST })); setBusy(false); if (r.ok) onDone(r); else setBad(r.error); }}>Take it down</button>
            <button type="button" onClick={() => setSure(false)} className="btn-brick btn-brick--outline !min-h-12">Keep it</button>
          </div>
        </div>
      ) : <div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={onEdit} className="btn-brick btn-brick--outline !min-h-12">Change it</button><button type="button" onClick={() => setSure(true)} className="btn-brick btn-brick--outline !min-h-12">Take it down</button></div>}
    </div>
  );
}
