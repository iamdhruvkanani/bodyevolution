"use client";

import Link from "@/i18n/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useMine } from "@/client/Mine";
import { firstName } from "@/client/types";
import { LangRow } from "@/components/LangSwitch";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ArrowRight, Card, Chart, Chat, ChevronDown, Gift, House, Leaf, LogOut, Play, Star, User } from "@/components/ui/Icons";
import { resetDemo } from "@/lib/demo-store";
import { signOut } from "@/server/actions/account";

const nav = [
  { label: "Today", href: "/dashboard", Icon: House },
  { label: "Programs", href: "/dashboard/programs", Icon: Play },
  { label: "Plans", href: "/dashboard/plans", Icon: Leaf },
  { label: "Progress", href: "/dashboard/progress", Icon: Chart },
  { label: "Messages", href: "/dashboard/messages", Icon: Chat },
];
/** In the desktop sidebar below the rest; on phones, in the menu behind your name */
const more: { label: string; href: string; Icon: typeof Card; sample?: boolean; real?: boolean }[] = [
  { label: "Billing", href: "/dashboard/billing", Icon: Card },
  { label: "Your review", href: "/dashboard/review", Icon: Star, real: true },
  { label: "Refer a friend", href: "/dashboard/refer", Icon: Gift, sample: true },
  { label: "Account", href: "/dashboard/account", Icon: User, real: true },
];
/** Referral codes are only in the sample until they are real (docs/PLAN.md) */
const moreFor = (sample: boolean) => more.filter((m) => (sample ? !m.real : !m.sample));

const Unread = ({ n, className = "" }: { n: number; className?: string }) => <span className={`grid size-5 place-items-center rounded-[3px] bg-accent text-xs font-extrabold text-white ${className}`}>{n}<span className="sr-only"> new</span></span>;

/** Your name, opening a small menu */
function AccountMenu({ active, signUp }: { active: (href: string) => boolean; signUp: boolean }) {
  const { name, sample } = useMine();
  const box = useRef<HTMLDetailsElement>(null);
  const close = () => box.current?.removeAttribute("open");
  useEffect(() => {
    const away = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, []);
  const item = "flex min-h-12 items-center gap-3 rounded-[3px] px-3 font-semibold transition-colors hover:bg-surface aria-[current=page]:text-accent-text";
  return (
    <details
      ref={box}
      className="group relative"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !box.current?.open) return;
        close();
        box.current.querySelector<HTMLElement>("summary")?.focus();
      }}
    >
      <summary aria-label="Your account" className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" translate="no" className="grid size-9 place-items-center rounded-[3px] bg-accent font-display text-sm font-extrabold text-white">{firstName(name)[0]?.toUpperCase()}</span>
        <span translate="no" className="hidden max-w-48 truncate font-display text-sm font-bold md:block">{name}</span>
        <ChevronDown width={15} height={15} className="text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-line bg-background p-2 shadow-card">
        <ul className="lg:hidden">
          {moreFor(sample).map(({ label, href, Icon }) => <li key={href}><Link href={href} onClick={close} aria-current={active(href) ? "page" : undefined} className={item}><Icon width={19} height={19} className="text-accent" />{label}</Link></li>)}
        </ul>
        <div className="border-line py-1.5 max-lg:my-1.5 max-lg:border-y"><LangRow inPlace className="justify-between text-sm [&_button]:!px-2.5" /></div>
        <Link href="/book-consultation" className={item}>Book a call</Link>
        <Link href="/" className={item}>Back to the website</Link>
        <div className="mt-1.5 border-t border-line pt-1.5">
          {sample ? (
            <>{signUp && <Link href="/signup" className={item}><User width={19} height={19} className="text-accent" />Create an account</Link>}<Link href="/login" className={item}>Sign in</Link></>
          ) : (
            <form action={signOut}><button type="submit" className={`w-full ${item}`}><LogOut width={19} height={19} className="text-accent" />Sign out</button></form>
          )}
        </div>
      </div>
    </details>
  );
}

const Preview = ({ className = "", signUp }: { className?: string; signUp: boolean }) => (
  <p className={`flex items-center gap-x-3 text-xs font-semibold ${className}`}>
    <span className="flex items-center gap-2 whitespace-nowrap"><i aria-hidden="true" className="size-1.5 rounded-[1px] bg-accent" />Preview with sample data</span>
    <button type="button" onClick={resetDemo} className="min-h-9 text-accent-text underline underline-offset-4 hover:no-underline">Reset</button>
    {signUp && <Link href="/signup" className="min-h-9 content-center text-accent-text underline underline-offset-4 hover:no-underline">Create an account</Link>}
  </p>
);

/**
 * The signed-in client area: a navy sidebar on desktop, a bottom tab bar on
 * phones. The sample client also gets a note saying so.
 */
export function DashShell({ children, signUp }: { children: ReactNode; signUp: boolean }) {
  const path = usePathname();
  const active = (href: string) => (href === "/dashboard" ? path === href : path.startsWith(href));
  const { sample, unread, coach } = useMine();
  const extra = moreFor(sample);
  // So the website's own menu can say "My account" (components/auth/LoginLabel.tsx)
  useEffect(() => { if (!sample) try { localStorage.setItem("be-in", "1"); } catch { /* private mode */ } }, [sample]);

  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-white/10 bg-[#071c37] px-5 py-7 text-white lg:flex">
        <Link href="/" aria-label="Back to the Body Evolution website" className="self-start px-2"><Logo className="h-7 w-auto" id="hl-dash" animate={false} onDark /></Link>

        <nav aria-label="Dashboard" className="mt-10 flex-1">
          <ul className="space-y-1">
            {[...nav, ...extra].map(({ label, href, Icon }) => {
              const on = active(href);
              return (
                <li key={href} className={href === extra[0].href ? "mt-4 border-t border-white/12 pt-4" : ""}>
                  <Link href={href} aria-current={on ? "page" : undefined} className={`group relative flex min-h-12 items-center gap-3.5 rounded-[3px] px-4 font-display font-bold transition-colors ${on ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/[0.06] hover:text-white"}`}>
                    <i aria-hidden="true" className={`absolute inset-y-2 left-0 w-1 origin-center rounded-[1px] bg-accent transition-transform duration-300 ${on ? "scale-y-100" : "scale-y-0 group-hover:scale-y-50"}`} />
                    <Icon width={19} height={19} className={on ? "text-[#ef7873]" : ""} />
                    {label}
                    {href.endsWith("messages") && unread > 0 && <Unread n={unread} className="ml-auto" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <Link href="/dashboard/messages" className="group rounded-2xl bg-white/[0.07] p-4 transition-colors hover:bg-white/[0.12]">
          <span className="block text-sm text-white/70">Your coach</span>
          <span className="mt-0.5 block font-display font-extrabold">{coach}</span>
          <span className="mt-3 flex items-center gap-2 text-sm font-bold text-[#ef7873]">Send a message <ArrowRight width={15} height={15} className="transition-transform group-hover:translate-x-1" /></span>
        </Link>
        <Link href="/" className="mt-4 min-h-10 content-center px-2 text-sm font-semibold text-white/70 transition-colors hover:text-white">Back to the website</Link>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
          <div className="mx-auto flex h-14 max-w-[76rem] items-center justify-between gap-4 px-5 md:px-8 lg:h-20 lg:px-12">
            <Link href="/" aria-label="Back to the Body Evolution website" className="lg:hidden"><Logo className="h-6 w-auto" id="hl-dash-m" animate={false} /></Link>
            {sample ? <Preview signUp={signUp} className="hidden sm:flex" /> : <span className="max-lg:hidden" />}
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <AccountMenu active={active} signUp={signUp} />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[76rem] px-5 pb-28 pt-6 md:px-8 md:pt-8 lg:px-12 lg:pb-16 lg:pt-4">
          {sample && <Preview signUp={signUp} className="-mt-3 mb-2 text-muted sm:hidden" />}
          {children}
        </main>
      </div>

      {/* Bottom tab bar (phone and tablet) */}
      <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {nav.map(({ label, href, Icon }) => {
            const on = active(href);
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold transition-colors ${on ? "text-foreground" : "text-muted"}`}>
                  <i aria-hidden="true" className={`absolute inset-x-5 top-0 h-[3px] bg-accent transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
                  <Icon width={21} height={21} className={on ? "text-accent" : ""} />
                  {href.endsWith("messages") && unread > 0 && <Unread n={unread} className="absolute left-1/2 top-2 ml-1.5" />}
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
