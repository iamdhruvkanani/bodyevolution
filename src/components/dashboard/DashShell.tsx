"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ArrowRight, Card, Chart, House, Leaf, Play } from "@/components/ui/Icons";
import { demoClient } from "@/content/demo-client";
import { resetDemo } from "@/lib/demo-store";

const nav = [
  { label: "Home", short: "Home", href: "/dashboard", Icon: House },
  { label: "My programs", short: "Programs", href: "/dashboard/programs", Icon: Play },
  { label: "My plans", short: "Plans", href: "/dashboard/plans", Icon: Leaf },
  { label: "Progress", short: "Progress", href: "/dashboard/progress", Icon: Chart },
  { label: "Billing", short: "Billing", href: "/dashboard/billing", Icon: Card },
];

/**
 * The signed-in client area: a sidebar on desktop, a bottom tab bar on phones,
 * and a banner saying this is a preview with sample data.
 */
export function DashShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const active = (href: string) => (href === "/dashboard" ? path === href : path.startsWith(href));
  const initial = demoClient.first[0];

  return (
    <div className="min-h-dvh bg-surface">
      {/* Preview banner */}
      <div className="bg-panel text-white">
        <div className="mx-auto flex min-h-9 max-w-[90rem] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-1.5 text-center text-[0.6875rem] font-bold uppercase tracking-[0.1em]">
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-1.5 rounded-[1px] bg-accent" />Preview with sample data</span>
          <span className="hidden text-white/60 sm:inline">Sign-in and real accounts arrive with the backend</span>
          <button type="button" onClick={resetDemo} className="min-h-8 text-[#ef7873] underline-offset-4 hover:underline">Reset sample progress</button>
        </div>
      </div>

      <div className="mx-auto flex max-w-[90rem]">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-background px-5 py-6 lg:flex">
          <Link href="/" aria-label="Back to the Body Evolution website"><Logo className="h-7 w-auto" id="hl-dash" animate={false} /></Link>

          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
            <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[3px] bg-accent font-display text-lg font-extrabold text-white">{initial}</span>
            <span className="min-w-0"><span className="block truncate font-display text-sm font-extrabold">{demoClient.name}</span><span className="block truncate text-xs text-muted">{demoClient.email}</span></span>
          </div>

          <nav aria-label="Dashboard" className="mt-6 flex-1">
            <ul className="space-y-1">
              {nav.map(({ label, href, Icon }) => (
                <li key={href}>
                  <Link href={href} aria-current={active(href) ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-[3px] px-3 text-sm font-bold transition-colors ${active(href) ? "bg-accent text-white" : "text-foreground/80 hover:bg-foreground/[0.06]"}`}>
                    <Icon width={18} height={18} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-1 border-t border-line pt-4">
            <Link href="/book-consultation" className="flex min-h-11 items-center justify-between rounded-[3px] px-3 text-sm font-bold text-accent-text hover:bg-foreground/[0.06]">Book a consultation <ArrowRight width={15} height={15} /></Link>
            <div className="flex items-center justify-between px-1">
              <Link href="/" className="min-h-11 content-center px-2 text-xs font-extrabold uppercase tracking-[0.1em] text-muted hover:text-foreground">Back to site</Link>
              <ThemeToggle />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Top bar (phone and tablet) */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-background/95 px-5 backdrop-blur lg:hidden">
            <Link href="/" aria-label="Back to the Body Evolution website"><Logo className="h-6 w-auto" id="hl-dash-m" animate={false} /></Link>
            <div className="flex items-center gap-2"><ThemeToggle /><span aria-hidden="true" className="grid size-9 place-items-center rounded-[3px] bg-accent font-display text-sm font-extrabold text-white">{initial}</span></div>
          </header>

          <main className="px-5 pb-28 pt-8 md:px-8 lg:px-10 lg:pb-12 lg:pt-10">{children}</main>
        </div>
      </div>

      {/* Bottom tab bar (phone and tablet) */}
      <nav aria-label="Dashboard" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-background/95 backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {nav.map(({ short, href, Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={active(href) ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.625rem] font-extrabold uppercase tracking-[0.06em] ${active(href) ? "text-accent-text" : "text-muted"}`}>
                {active(href) && <span aria-hidden="true" className="absolute inset-x-5 top-0 h-[3px] bg-accent" />}
                <Icon width={20} height={20} />
                {short}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
