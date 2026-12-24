"use client";

import { useActionState, useEffect, useId, type ComponentProps, type ReactNode } from "react";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { PasswordField } from "@/components/auth/PasswordField";
import { ArrowRight, ChevronDown, Info } from "@/components/ui/Icons";
import { login } from "@/content/login";
import { useLang } from "@/i18n/client";
import Link from "@/i18n/Link";
import { lookAround, signIn, signUp, type FormState } from "@/server/actions/account";

const link = "font-semibold text-accent-text underline underline-offset-4";
const inputCls = "min-h-13 w-full rounded-[3px] border border-line-strong bg-background px-4 text-base outline-none transition-colors focus:border-accent aria-invalid:border-accent";

export const Title = ({ title, intro }: { title: string; intro?: string }) => (
  <><h1 className="text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{title}</h1>{intro && <p className="mt-3 text-muted">{intro}</p>}</>
);
export const Trouble = ({ children }: { children: ReactNode }) => children && <p role="alert" className="mt-6 flex gap-2.5 rounded-[3px] bg-accent/10 p-4 text-sm font-semibold leading-relaxed"><Info width={18} height={18} className="mt-0.5 shrink-0 text-accent" /><span>{children}</span></p>;
export const Or = () => <p className="my-6 flex items-center gap-4 text-sm font-semibold text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</p>;
export const Submit = ({ busy, children }: { busy: boolean; children: ReactNode }) => <button type="submit" disabled={busy} className="btn-brick mt-7 !min-h-14 w-full disabled:opacity-60">{busy ? "One moment" : children} <ArrowRight width={16} height={16} /></button>;

export function Box({ label, error, ...p }: { label: string; error?: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-[0.95rem] font-bold">{label}</label>
      <input id={id} required aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined} {...p} className={`mt-2 ${inputCls}`} />
      {error && <p id={`${id}-e`} role="alert" className="mt-2 text-sm font-semibold text-accent-text">{error}</p>}
    </div>
  );
}
/** The problem with one box, and a way to go to that box */
export const wrong = (s: FormState, field: string) => (s?.field === field ? s.error : undefined);
export function useFocusOnError(state: FormState) {
  useEffect(() => { if (state?.field) document.querySelector<HTMLElement>(`[name="${state.field}"]`)?.focus(); }, [state]);
}

export function SignInForm({ google, signUp: open, why, then, mail }: { google: boolean; signUp: boolean; why?: string; /** Where to go after signing in */ then?: "join" | "confirm"; mail: boolean }) {
  const [state, act, busy] = useActionState(signIn, null);
  useFocusOnError(state);
  // Nobody is signed in here, so the website's menu says "Log in" again
  useEffect(() => { try { localStorage.removeItem("be-in"); } catch { /* private mode */ } }, []);
  return (
    <div className="login-step" data-ready>
      <Title title={login.title} intro={login.intro} />
      <Trouble>{state && !state.field ? state.error : !state && why}</Trouble>
      {google && <><div className="mt-8"><GoogleButton purpose="in" /></div><Or /></>}
      <form action={act} noValidate className={google ? "" : "mt-8"}>
        {then && <input type="hidden" name="then" value={then} />}
        <div className="grid gap-5">
          <Box label="Email address" name="email" type="email" inputMode="email" autoComplete="username" maxLength={200} defaultValue={state?.email} error={wrong(state, "email")} />
          <PasswordField label="Password" name="password" autoComplete="current-password" error={wrong(state, "password")} />
        </div>
        <Submit busy={busy}>Sign in</Submit>
      </form>
      {mail ? <p className="mt-3"><Link href="/forgot" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-text">Forgot your password?</Link></p> : <details className="group mt-3">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-accent-text [&::-webkit-details-marker]:hidden">Forgot your password? <ChevronDown width={15} height={15} className="transition-transform group-open:rotate-180" /></summary>
        <p className="pb-2 text-sm leading-relaxed text-muted">Your coach can send you a private link to set a new one. <Link href="/contact" className={link}>Ask for a link</Link></p>
      </details>}
      <div className="mt-5 border-t border-line pt-5 text-muted">
        {open ? <p>New here? <Link href="/signup" className={link}>Create an account</Link></p> : <p>New here? <Link href="/book-consultation" className={link}>Start with a consultation</Link></p>}
        <form action={lookAround}><button className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-4 hover:text-foreground">See a sample dashboard</button></form>
      </div>
    </div>
  );
}

export function SignUpForm({ google }: { google: boolean }) {
  const [state, act, busy] = useActionState(signUp, null), lang = useLang();
  useFocusOnError(state);
  return (
    <div className="login-step" data-ready>
      <Title title={login.signUpTitle} intro={login.signUpIntro} />
      <Trouble>{state && !state.field && state.error}</Trouble>
      {google && <><div className="mt-8"><GoogleButton purpose="in" /></div><Or /></>}
      <form action={act} noValidate className={google ? "" : "mt-8"}>
        <div className="grid gap-5">
          <Box label="Name" name="name" autoComplete="name" maxLength={80} defaultValue={state?.name} error={wrong(state, "name")} />
          <Box label="Email address" name="email" type="email" inputMode="email" autoComplete="username" maxLength={200} defaultValue={state?.email} error={wrong(state, "email")} />
          <Box label="Mobile number" name="mobile" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={16} defaultValue={state?.mobile} error={wrong(state, "mobile")} />
          <PasswordField label="Password" hint="At least 8 characters" name="password" autoComplete="new-password" error={wrong(state, "password")} />
        </div>
        <input type="hidden" name="lang" value={lang} />
        <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <Submit busy={busy}>Create my account</Submit>
      </form>
      <Agree />
      <p className="mt-5 border-t border-line pt-5 text-muted">Have an account? <Link href="/login" className={link}>Sign in</Link></p>
    </div>
  );
}
export const Agree = () => <p className="mt-4 text-sm leading-relaxed text-muted">By joining you confirm you are 18 or over and agree to our <Link href="/terms" className={link}>terms</Link> and <Link href="/privacy" className={link}>privacy policy</Link>.</p>;
