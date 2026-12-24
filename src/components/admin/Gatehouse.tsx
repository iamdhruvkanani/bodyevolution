/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Text } from "@/components/admin/kit";
import { ArrowRight } from "@/components/ui/Icons";
import { login, setup } from "@/server/actions/auth";

/** The page around the sign-in and first-setup forms */
function Front({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_0.8fr]">
      <div className="flex flex-col px-5 sm:px-10 lg:px-14">
        <header className="flex h-18 items-center justify-between lg:h-22"><Link href="/" aria-label="Body Evolution home"><Logo className="h-7 w-auto lg:h-8" id="hl-adm-in" animate={false} /></Link><ThemeToggle /></header>
        <main className="dash-in mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-24 pt-6">
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">{title}</h1>
          <p className="mt-3 text-muted">{intro}</p>
          {children}
        </main>
      </div>
      <div aria-hidden="true" className="hidden bg-[#071c37] lg:block" style={{ backgroundImage: "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.045) 0 2px, transparent 2px 88px), repeating-linear-gradient(0deg, rgb(255 255 255 / 0.045) 0 2px, transparent 2px 44px)" }} />
    </div>
  );
}
const Bad = ({ text }: { text?: string }) => (text ? <p role="alert" className="rounded-[3px] bg-accent/10 p-3.5 text-sm font-semibold text-accent-text">{text}</p> : null);

export function LoginBox() {
  const [state, go, busy] = useActionState(login, null);
  return (
    <Front title="Admin sign in" intro="For the coach and the team.">
      <form action={go} className="mt-8 grid gap-5">
        <Bad text={state?.error} />
        <Text label="Email" name="email" type="email" autoComplete="username" required defaultValue={state?.email} key={state?.email} />
        <Text label="Password" name="password" type="password" autoComplete="current-password" required maxLength={200} />
        <button disabled={busy} className="btn-brick !min-h-14 disabled:opacity-60">{busy ? "Checking" : "Sign in"} <ArrowRight width={16} height={16} /></button>
      </form>
    </Front>
  );
}
export function SetupBox({ needsKey, missing }: { needsKey: boolean; missing: boolean }) {
  const [state, go, busy] = useActionState(setup, null);
  return (
    <Front title="Set up your admin" intro="Make the owner's account. You can add your coach and team after this.">
      {missing ? (
        <p role="alert" className="mt-8 rounded-[3px] bg-accent/10 p-4 leading-relaxed">First add <strong>ADMIN_SETUP_KEY</strong> to your host&apos;s settings: any secret of 12 characters or more. It stops a stranger from claiming your website. Then open this page again.</p>
      ) : (
        <form action={go} className="mt-8 grid gap-5">
          <Bad text={state?.error} />
          {needsKey && <Text label="Setup key" name="key" type="password" autoComplete="off" required hint="The ADMIN_SETUP_KEY you set on your host." />}
          <Text label="Your name" name="name" autoComplete="name" required defaultValue={state?.name} key={`n${state?.name}`} />
          <Text label="Email" name="email" type="email" autoComplete="username" required defaultValue={state?.email} key={`e${state?.email}`} />
          <Text label="Password" name="password" type="password" autoComplete="new-password" required minLength={10} maxLength={200} hint="10 characters or more. A few words together work well." />
          <Text label="Password again" name="again" type="password" autoComplete="new-password" required maxLength={200} />
          <button disabled={busy} className="btn-brick !min-h-14 disabled:opacity-60">{busy ? "Setting up" : "Make my account"} <ArrowRight width={16} height={16} /></button>
        </form>
      )}
    </Front>
  );
}
/** Instead of the form, when there is nowhere safe to keep things yet */
export const StorageBox = ({ problem }: { problem: string }) => (
  <Front title="Almost there" intro="The admin needs one thing fixed in your host's settings first.">
    <p role="alert" className="mt-8 rounded-[3px] bg-accent/10 p-4 leading-relaxed">{problem}</p>
    <p className="mt-4 text-sm text-muted">After changing a setting, deploy again and open this page once more.</p>
  </Front>
);
