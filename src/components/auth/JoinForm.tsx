"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Agree, Box, Or, Submit, Title, Trouble, useFocusOnError, wrong } from "@/components/auth/Forms";
import { AuthWait } from "@/components/auth/AuthFrame";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordField } from "@/components/auth/PasswordField";
import { ArrowRight } from "@/components/ui/Icons";
import { whys } from "@/content/login";
import { useT } from "@/i18n/client";
import Link from "@/i18n/Link";
import { acceptInvite, joinInvite, openInvite, type InviteInfo } from "@/server/actions/account";

const KEY = "be-join";
/**
 * The private link a coach sends: /join#client.secret. The secret sits after the #,
 * which browsers never send to a server, so it stays out of every log. It is kept in
 * this tab only, for someone who signs in first and comes back.
 */
export function JoinForm() {
  const t = useT(), router = useRouter();
  const [token, setToken] = useState("");
  const [info, setInfo] = useState<InviteInfo | null>(null);
  const [state, act, busy] = useActionState(acceptInvite, null);
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState("");
  useFocusOnError(state);
  useEffect(() => {
    const load = async () => {
      const hash = window.location.hash.slice(1);
      let k = hash;
      try {
        if (hash) sessionStorage.setItem(KEY, hash);
        else k = sessionStorage.getItem(KEY) ?? "";
      } catch { /* private mode */ }
      if (hash) window.history.replaceState(null, "", window.location.pathname);
      setToken(k);
      try {
        setInfo(k ? await openInvite(k) : { state: "bad" });
      } catch {
        setInfo({ state: "bad" });
      }
    };
    void load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  if (!info) return <AuthWait />;

  if (info.state === "bad" || info.state === "slow") return (
    <div className="login-step" data-ready>
      <Title title="This link does not work." intro={info.state === "slow" ? "Too many tries. Please wait 15 minutes." : whys.link} />
      <div className="mt-8 grid gap-3"><Link href="/contact" className="btn-brick !min-h-14">Ask for a new link</Link><Link href="/login" className="btn-brick btn-brick--outline !min-h-14">Sign in</Link></div>
    </div>
  );

  const hello = t("Hello {name}.", { name: info.name });
  if (info.state === "add") return (
    <div className="login-step" data-ready>
      <Title title={hello} intro="Your coach has your plan and details ready. Add them to the account you are signed in with." />
      <p translate="no" className="mt-6 break-all rounded-[3px] bg-foreground/[0.06] p-4 font-semibold">{info.email}</p>
      <Trouble>{failed}</Trouble>
      <button type="button" disabled={adding} className="btn-brick mt-6 !min-h-14 w-full disabled:opacity-60" onClick={async () => {
        setAdding(true);
        const r = await joinInvite(token).catch(() => ({ ok: false as const, error: "That didn't go through. Check your connection and try again." }));
        if (r.ok) { try { sessionStorage.removeItem(KEY); } catch { /* private mode */ } router.push("/dashboard?new=1"); return; }
        setFailed(r.error);
        setAdding(false);
      }}>Add to my account <ArrowRight width={16} height={16} /></button>
    </div>
  );

  const fresh = info.state === "new";
  return (
    <div className="login-step" data-ready>
      <Title title={hello} intro={fresh ? "Set up your account to see your plan and message your coach." : "Choose a new password for your account."} />
      <Trouble>{state && !state.field && state.error}</Trouble>
      {info.google && <><div className="mt-8"><GoogleButton purpose="join" invite={token} /></div><Or /></>}
      <form action={act} noValidate className={info.google ? "" : "mt-8"}>
        <input type="hidden" name="token" value={token} />
        <div className="grid gap-5">
          {fresh ? <Box label="Email address" name="email" type="email" inputMode="email" autoComplete="username" maxLength={200} defaultValue={state?.email ?? info.email} error={wrong(state, "email")} /> : <><input type="hidden" name="username" autoComplete="username" value={info.email} readOnly /><p translate="no" className="break-all font-semibold">{info.email}</p></>}
          <PasswordField label={fresh ? "Choose a password" : "New password"} hint="At least 8 characters" name="password" autoComplete="new-password" error={wrong(state, "password")} />
        </div>
        <Submit busy={busy}>{fresh ? "Create my account" : "Save and sign in"}</Submit>
      </form>
      {fresh && <><Agree /><p className="mt-5 border-t border-line pt-5 text-muted">Have an account? <Link href="/login?join=1" className="font-semibold text-accent-text underline underline-offset-4">Sign in first</Link></p></>}
    </div>
  );
}
