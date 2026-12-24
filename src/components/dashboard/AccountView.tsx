"use client";

import { useEffect, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { useMine } from "@/client/Mine";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordField } from "@/components/auth/PasswordField";
import { Card, CardTitle, DashHeading, Skeleton } from "@/components/dashboard/ui";
import { Check, Google } from "@/components/ui/Icons";
import Link from "@/i18n/Link";
import { saveDetails, sendConfirm, setPassword, signOutEverywhere, type Reply } from "@/server/actions/account";

const inputCls = "mt-2 min-h-12 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none focus:border-accent";
const Field = ({ label, ...p }: { label: string } & ComponentProps<"input">) => <label className="block"><span className="text-sm font-semibold">{label}</span><input {...p} className={inputCls} /></label>;

/** Runs one save and keeps what to say about it */
function useSave() {
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const run = async (fn: () => Promise<Reply>, done: string, after?: () => void) => {
    setBusy(true);
    setSaid(null);
    try {
      const r = await fn();
      setSaid(r.ok ? { ok: true, text: done } : { ok: false, text: r.error });
      if (r.ok) after?.();
    } catch {
      setSaid({ ok: false, text: "That did not save. Please check your connection." });
    }
    setBusy(false);
  };
  const line: ReactNode = said && <p role={said.ok ? "status" : "alert"} className={`flex items-center gap-2 text-sm font-semibold ${said.ok ? "" : "text-accent-text"}`}>{said.ok && <Check width={16} height={16} strokeWidth={3} className="text-accent" />}{said.text}</p>;
  return { busy, run, line };
}

/** The signed-in person's own details and how they sign in */
export function AccountView() {
  const { sample, now, login, name, email, mobile } = useMine();
  const [who, setWho] = useState({ name, mobile });
  const [old, setOld] = useState("");
  const [next, setNext] = useState("");
  const [note, setNote] = useState("");
  const details = useSave(), pass = useSave(), mail = useSave();
  // Back from Google (?why=...)
  useEffect(() => {
    const why = new URLSearchParams(window.location.search).get("why");
    if (!why) return;
    window.history.replaceState(null, "", window.location.pathname);
    const t = setTimeout(() => setNote(why === "added" ? "Google sign-in is on." : why === "other" ? "That Google account is already used by another account here." : "Google sign-in did not work. Please try again."), 0);
    return () => clearTimeout(t);
  }, []);
  if (!now) return <Skeleton />;
  if (sample) return (
    <>
      <DashHeading title="Account" sub="This is a sample client. Your own details appear here." />
      <Link href="/login" className="btn-brick !min-h-12">Sign in</Link>
    </>
  );

  return (
    <>
      <DashHeading title="Account" />
      <div className="grid items-start gap-5 md:gap-6 xl:grid-cols-2">
        <Card i={1}>
          <CardTitle>Your details</CardTitle>
          <form className="mt-5 grid gap-5" onSubmit={(e: FormEvent) => { e.preventDefault(); void details.run(() => saveDetails(who), "Saved"); }}>
            <Field label="Name" autoComplete="name" required maxLength={80} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} />
            <Field label="Mobile number" type="tel" inputMode="tel" autoComplete="tel-national" required maxLength={16} value={who.mobile} onChange={(e) => setWho({ ...who, mobile: e.target.value })} />
            <div><span className="text-sm font-semibold">Email address</span><p translate="no" className="mt-1 break-all text-muted">{email}</p>{login.confirm && <div className="mt-1 flex flex-wrap items-center gap-x-4">{mail.line ?? <span className="text-sm text-muted">Not confirmed yet.</span>}{!mail.line && <button type="button" disabled={mail.busy} onClick={() => void mail.run(sendConfirm, "We sent you a link. Look in spam too.")} className="min-h-11 text-sm font-semibold text-accent-text underline underline-offset-4">Email me the link</button>}</div>}</div>
            <div className="flex flex-wrap items-center gap-4"><button disabled={details.busy} className="btn-brick !min-h-12 disabled:opacity-60">Save</button>{details.line}</div>
          </form>
        </Card>

        <Card i={2}>
          <CardTitle>How you sign in</CardTitle>
          {(login.google || login.canGoogle) && (
            <div className="mt-5 border-b border-line pb-6">
              {login.google ? <p className="flex min-h-12 items-center gap-3 font-semibold"><Google />Google sign-in is on</p> : <GoogleButton purpose="add" label="Add Google sign-in" />}
              {note && <p role="status" className="mt-3 text-sm font-semibold text-accent-text">{note}</p>}
            </div>
          )}
          <form className="mt-6 grid gap-5" onSubmit={(e) => { e.preventDefault(); void pass.run(() => setPassword(old, next), "Password saved. Other devices are signed out.", () => { setOld(""); setNext(""); }); }}>
            {login.password && <PasswordField label="Current password" autoComplete="current-password" value={old} onChange={setOld} />}
            <PasswordField label="New password" hint="At least 8 characters" autoComplete="new-password" value={next} onChange={setNext} />
            <div className="flex flex-wrap items-center gap-4"><button disabled={pass.busy || !next} className="btn-brick btn-brick--outline !min-h-12 disabled:opacity-60">{login.password ? "Change password" : "Add a password"}</button>{pass.line}</div>
          </form>
        </Card>
      </div>
      <div className="mt-8 flex flex-col gap-4 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-muted">Lost a phone, or used a shared computer? Sign out on every device.</p>
        <form action={signOutEverywhere}><button className="btn-brick btn-brick--outline !min-h-12">Sign out everywhere</button></form>
      </div>
      <p className="mt-6 text-sm text-muted">Want a copy of your details, or to close your account? <Link href="/contact" className="font-semibold text-accent-text underline underline-offset-4">Write to us</Link></p>
    </>
  );
}
