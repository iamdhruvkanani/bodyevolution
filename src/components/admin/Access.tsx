/** @jsxImportSource react */
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { waLink } from "@/admin/when";
import type { Profile } from "@/components/admin/Clients";
import { Dialog, inputCls, Panel, smallBtn, Sure, Tag, toast, useAct } from "@/components/admin/kit";
import { Copy, Mail, Whatsapp } from "@/components/ui/Icons";
import { emailInvite, invite, notSame, removeAccess, samePerson, signThemOut, switchAccess } from "@/server/actions/access";

/** How this client signs in to the website, and what you can do about it */
export function SignIn({ c }: { c: Profile }) {
  const [busy, run] = useAct();
  const [link, setLink] = useState(""), to = c.mail ? (c.signIn?.email ?? c.email) : "";
  const s = c.signIn, first = c.name.split(" ")[0];
  const make = () => run(() => invite(c.id), "Link ready", (r) => { if (r.ok && r.secret) setLink(`${window.location.origin}/join#${r.secret}`); });
  const words = s ? `Hi ${first}, here is your private link to set a new password for Body Evolution. It works once, for 7 days: ${link}` : `Hi ${first}, here is your private link to your Body Evolution account. Your plan and our messages are inside. It works once, for 7 days: ${link}`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast("Copied"); } catch { toast("Copy did not work. Select the link and copy it.", true); }
  };
  return (
    <Panel title="Website account" i={1} right={s && <Tag tone={s.off ? "bad" : "good"}>{s.off ? "Switched off" : "Can sign in"}</Tag>}>
      {s ? (
        <>
          <dl className="grid gap-3 text-sm">
            <div><dt className="text-muted">Signs in with</dt><dd className="font-semibold [overflow-wrap:anywhere]">{s.how || "Nothing yet"}, {s.email}</dd></div>
            <div><dt className="text-muted">Last here</dt><dd className="font-semibold">{s.seen}</dd></div>
          </dl>
          {!s.checked && <p className="mt-4 rounded-[3px] bg-accent/10 p-3 text-sm leading-relaxed">Signed up by themselves. Nobody has checked yet that this email is theirs.</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            {!s.off && <button type="button" disabled={busy} onClick={make} className={smallBtn}>New password link</button>}
            {!s.off && <button type="button" disabled={busy} onClick={() => run(() => signThemOut(c.id), "Signed out everywhere")} className={smallBtn}>Sign out everywhere</button>}
            <button type="button" disabled={busy} onClick={() => run(() => switchAccess(c.id, s.off), s.off ? "Sign-in is on" : "Sign-in is off")} className={smallBtn}>{s.off ? "Switch on" : "Switch off"}</button>
            <Sure ask={`${first} can no longer sign in. Their plan, messages and weight stay here with you.`} yes="Remove sign-in" onYes={() => run(() => removeAccess(c.id), "Sign-in removed")}>Remove</Sure>
          </div>
        </>
      ) : c.sample ? <p className="text-muted">Sample clients cannot sign in.</p> : (
        <>
          <p className="text-muted">Send {first} a private link. They choose how to sign in, then see their plan and your messages.</p>
          <button type="button" disabled={busy} onClick={make} className="btn-brick mt-4">Invite {first}</button>
        </>
      )}
      {link && (
        <Dialog title={s ? "New password link" : `Invite ${first}`} onClose={() => setLink("")}>
          <p className="text-muted">Only send this to {first}. It works once, for 7 days, and replaces any link you made before.</p>
          <input readOnly aria-label="Private link" value={link} onFocus={(e) => e.target.select()} className={`${inputCls} mt-5 text-sm`} />
          <div className="mt-4 flex flex-wrap gap-3">
            {c.mobile && <a href={waLink(c.mobile, words)} target="_blank" rel="noreferrer" className="btn-brick"><Whatsapp width={18} height={18} />Send on WhatsApp</a>}
            <button type="button" onClick={copy} className="btn-brick btn-brick--outline"><Copy width={17} height={17} />Copy link</button>
            {to && <button type="button" disabled={busy} onClick={() => run(() => emailInvite(c.id), `Sent to ${to}`, (r) => { if (r.ok) setLink(""); })} className="btn-brick btn-brick--outline"><Mail width={17} height={17} />Email it</button>}
          </div>
        </Dialog>
      )}
    </Panel>
  );
}

/** A new account with the same email or number as a client you already had. Only you can say it is them. */
export function SamePerson({ c, maybe }: { c: Profile; maybe: NonNullable<Profile["maybe"]> }) {
  const [busy, run] = useAct();
  const router = useRouter();
  const first = maybe.name.split(" ")[0];
  return (
    <Panel title={`Is this the ${first} you know?`} className="!border-accent">
      <p className="leading-relaxed">You already have <strong>{maybe.name}</strong>{maybe.about && <span className="text-muted [overflow-wrap:anywhere]"> ({maybe.about})</span>}. This new account gives the same email or number, but anyone can type those. Check with {first} first, for example on WhatsApp.</p>
      {maybe.stuck ? <p className="mt-4 text-sm text-muted">{maybe.name} already has another account, so these two cannot be joined.</p> : null}
      <div className="mt-5 flex flex-wrap gap-2">
        {!maybe.stuck && <Sure className="btn-brick" ask={`This account will open ${maybe.name}'s plan, messages, calls and orders.`} yes="Yes, join them" onYes={() => run(() => samePerson(c.id), "Joined", (r) => { if (r.ok && r.id) router.push(`/admin/clients/${r.id}`); })}>It is the same person</Sure>}
        <button type="button" disabled={busy} onClick={() => run(() => notSame(c.id), "Kept separate")} className={smallBtn}>Someone else</button>
      </div>
    </Panel>
  );
}
