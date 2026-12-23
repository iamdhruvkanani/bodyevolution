import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/i18n/Link";
import { LoginForm } from "@/components/auth/LoginForm";
import { CtaArt } from "@/components/home/cta/CtaArt";
import { SavedLang } from "@/components/LangMemory";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { VerseGhost } from "@/components/ui/VerseGhost";
import { login } from "@/content/login";
import { statements } from "@/content/quotes";

export const metadata: Metadata = {
  title: "Log in",
  description: "Sign in to your Body Evolution account with a one-time code.",
  robots: { index: false, follow: false },
};

/** Its own full-screen page, without the site header and footer. Words: src/content/login.ts */
export default function LoginPage() {
  return (
    <SavedLang><div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="relative flex flex-col overflow-clip px-5 sm:px-10 lg:px-14">
        <VerseGhost verse={statements.open.sa} size="4rem" drift={0} className="-bottom-1 left-5 sm:left-10 lg:left-14" />
        <header className="relative flex h-18 items-center justify-between lg:h-22">
          <Link href="/" aria-label="Body Evolution home"><Logo className="h-7 w-auto lg:h-8" id="hl-login" /></Link>
          <div className="flex items-center gap-3"><Link href="/" className="flex min-h-11 items-center text-sm font-semibold text-muted hover:text-foreground">Back to site</Link><ThemeToggle /></div>
        </header>
        <main className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-28 pt-8"><LoginForm /></main>
      </div>

      <aside className="relative hidden overflow-clip bg-[#071c37] text-white lg:block">
        <Image src={login.photo} alt="" fill preload sizes="52vw" className="login-photo object-cover" style={{ objectPosition: login.photoPosition }} />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071c37] via-[#071c37]/25 to-transparent" />
        <CtaArt className="absolute right-12 top-12 w-40" />
        <p className="absolute inset-x-14 bottom-14 max-w-lg text-balance font-display text-4xl font-extrabold leading-[1.1] tracking-tight xl:text-5xl">{login.panelTitle}</p>
      </aside>
    </div></SavedLang>
  );
}
