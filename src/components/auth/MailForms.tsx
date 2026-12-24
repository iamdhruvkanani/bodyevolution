"use client";

import { useActionState, useEffect, useState } from "react";
import { AuthWait } from "@/components/auth/AuthFrame";
import { Box, Submit, Title, Trouble, useFocusOnError, wrong } from "@/components/auth/Forms";
import { PasswordField } from "@/components/auth/PasswordField";
import { Check } from "@/components/ui/Icons";
import Link from "@/i18n/Link";
import { askPassword, confirmEmail, openReset, resetPassword } from "@/server/actions/account";

const link = "font-semibold text-accent-text underline underline-offset-4";

export function ForgotForm() {
  const [state, act, busy] = useActionState(askPassword, null);
  if (state?.sent) return (
    <div className="login-step" data-ready role="status">
      <Title title="Check your email." intro="If this address has an account, a link is on its way. It works for 1 hour. Look in spam too." />
      <p translate="no" className="mt-6 break-all rounded-[3px] bg-foreground/[0.06] p-4 font-semibold">{state.email}</p>
      <Link href="/login" className="btn-brick btn-brick--outline mt-6 !min-h-14 w-full">Back to sign in</Link>
      <p className="mt-5 text-sm text-muted">Nothing arrived? Your coach can send you a private link too.</p>
    </div>
  );
  return (
    <div className="login-step" data-ready>
      <Title title="Forgot your password?" intro="We will email you a link to set a new one." />
      <form action={act} noValidate className="mt-8">
        <Box label="Email address" name="email" type="email" inputMode="email" autoComplete="username" maxLength={200} defaultValue={state?.email} error={state?.error} />
        <Submit busy={busy}>Email me a link</Submit>
      </form>
      <p className="mt-6 border-t border-line pt-5"><Link href="/login" className={link}>Back to sign in</Link></p>
    </div>
  );
}

/**
 * The part after # in an emailed link. Browsers never send it to a server, so it stays out of
 * every log. It is taken out of the address and kept in this tab only.
 */
function useSecret(key: string) {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    const read = () => {
      let k = window.location.hash.slice(1);
      try {
        if (k) sessionStorage.setItem(key, k);
        else k = sessionStorage.getItem(key) ?? "";
      } catch { /* private mode */ }
      if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
      setToken(k);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [key]);
  return token;
}
const Old = ({ again }: { again: string }) => (
  <div className="login-step" data-ready>
    <Title title="This link does not work." intro="This link has expired or was already used. Ask for a new one." />
    <div className="mt-8 grid gap-3"><Link href={again} className="btn-brick !min-h-14">Ask for a new link</Link><Link href="/login" className="btn-brick btn-brick--outline !min-h-14">Sign in</Link></div>
  </div>
);

export function ResetForm() {
  const token = useSecret("be-reset");
  const [who, setWho] = useState<{ email: string } | null | undefined>(undefined);
  const [state, act, busy] = useActionState(resetPassword, null);
  useFocusOnError(state);
  useEffect(() => {
    if (token === null) return;
    let on = true;
    (token ? openReset(token).catch(() => null) : Promise.resolve(null)).then((w) => on && setWho(w));
    return () => { on = false; };
  }, [token]);
  if (who === undefined) return <AuthWait />;
  if (!who) return <Old again="/forgot" />;
  return (
    <div className="login-step" data-ready>
      <Title title="Set a new password" intro="Choose a new password for your account." />
      <Trouble>{state && !state.field && state.error}</Trouble>
      <form action={act} noValidate className="mt-8">
        <input type="hidden" name="token" value={token ?? ""} />
        <input type="hidden" name="username" autoComplete="username" value={who.email} readOnly />
        <p translate="no" className="mb-5 break-all font-semibold">{who.email}</p>
        <PasswordField label="New password" hint="At least 8 characters" name="password" autoComplete="new-password" error={wrong(state, "password")} />
        <Submit busy={busy}>Save and sign in</Submit>
      </form>
    </div>
  );
}

export function ConfirmEmail() {
  const token = useSecret("be-confirm");
  const [state, setState] = useState<"done" | "signin" | "old" | null>(null);
  useEffect(() => {
    if (token === null) return;
    let on = true;
    (token ? confirmEmail(token).catch(() => "old" as const) : Promise.resolve("old" as const)).then((s) => on && setState(s));
    return () => { on = false; };
  }, [token]);
  if (!state) return <AuthWait />;
  if (state === "old") return <Old again="/dashboard/account" />;
  if (state === "signin") return (
    <div className="login-step" data-ready>
      <Title title="Sign in to confirm." intro="Sign in with this email address and we will confirm it." />
      <Link href="/login?confirm=1" className="btn-brick mt-8 !min-h-14 w-full">Sign in</Link>
    </div>
  );
  return (
    <div className="login-step" data-ready>
      <span className="mb-6 grid size-14 place-items-center rounded-[3px] bg-accent text-white"><Check width={28} height={28} strokeWidth={3} /></span>
      <Title title="Your email is confirmed." intro="Thank you. Everything is ready." />
      <Link href="/dashboard" className="btn-brick mt-8 !min-h-14 w-full">Open my dashboard</Link>
    </div>
  );
}
