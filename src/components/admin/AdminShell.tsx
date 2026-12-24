/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Find } from "@/components/admin/Find";
import { Toasts } from "@/components/admin/kit";
import { Bag, Book, Calendar, Chart, Chat, Close, Globe, House, Menu, Picture, Sliders, Sparkle, Star, User } from "@/components/ui/Icons";
import { logout } from "@/server/actions/auth";

type Area = "business" | "money" | "site" | "settings";
const nav: { label: string; href: string; Icon: typeof House; area?: Area; group: number; badge?: "bookings" | "messages" | "reviews" }[] = [
  { label: "Today", href: "/admin", Icon: House, group: 0 },
  { label: "Bookings", href: "/admin/bookings", Icon: Calendar, area: "business", group: 0, badge: "bookings" },
  { label: "Clients", href: "/admin/clients", Icon: User, area: "business", group: 0 },
  { label: "Messages", href: "/admin/messages", Icon: Chat, area: "business", group: 0, badge: "messages" },
  { label: "Reviews", href: "/admin/reviews", Icon: Star, area: "business", group: 0, badge: "reviews" },
  { label: "Orders", href: "/admin/orders", Icon: Bag, area: "money", group: 0 },
  { label: "Reports", href: "/admin/reports", Icon: Chart, group: 0 },
  { label: "Website", href: "/admin/website", Icon: Globe, area: "site", group: 1 },
  { label: "Sanskrit verses", href: "/admin/verses", Icon: Sparkle, area: "site", group: 1 },
  { label: "Words", href: "/admin/words", Icon: Book, area: "site", group: 1 },
  { label: "Photos", href: "/admin/photos", Icon: Picture, area: "site", group: 1 },
  { label: "Settings", href: "/admin/settings", Icon: Sliders, group: 2 },
];

export function AdminShell({ children, me, areas, counts }: { children: ReactNode; me: { name: string; role: string }; areas: Area[]; counts: { bookings: number; messages: number; reviews: number } }) {
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null); // the phone menu, tied to the page it was opened on
  const menu = open === path;
  const items = nav.filter((n) => !n.area || areas.includes(n.area));
  const active = (href: string) => (href === "/admin" ? path === href : path.startsWith(href));
  const tabs = items.slice(0, 4);
  // Your own team is not counted as visitors (src/lib/count.ts)
  useEffect(() => { try { localStorage.setItem("be-staff", "1"); } catch { /* private mode */ } }, []);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [menu]);

  const Badge = ({ n, className = "" }: { n: number; className?: string }) => (n > 0 ? <span className={`grid h-5 min-w-5 place-items-center rounded-[3px] bg-accent px-1 text-xs font-extrabold tabular-nums text-white ${className}`}>{n}<span className="sr-only"> waiting</span></span> : null);
  const list = (
    <ul className="space-y-1">
      {items.map(({ label, href, Icon, group, badge }, i) => {
        const on = active(href);
        return (
          <li key={href} className={i > 0 && items[i - 1].group !== group ? "mt-3 border-t border-white/12 pt-3" : ""}>
            <Link href={href} onClick={() => setOpen(null)} aria-current={on ? "page" : undefined} className={`group relative flex min-h-11 items-center gap-3.5 rounded-[3px] px-4 font-display font-bold transition-colors ${on ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/[0.06] hover:text-white"}`}>
              <i aria-hidden="true" className={`absolute inset-y-2 left-0 w-1 origin-center rounded-[1px] bg-accent transition-transform duration-300 ${on ? "scale-y-100" : "scale-y-0 group-hover:scale-y-50"}`} />
              <Icon width={19} height={19} className={on ? "text-[#ef7873]" : ""} />{label}
              {badge && <Badge n={counts[badge]} className="ml-auto" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
  const foot = (
    <div className="border-t border-white/12 pt-4">
      <p className="px-4 font-display text-sm font-bold">{me.name}<span className="block font-sans font-normal text-white/60">{me.role}</span></p>
      <div className="mt-2 flex items-center justify-between px-4 text-sm font-semibold text-white/70">
        <a href="/" target="_blank" rel="noopener" className="min-h-10 content-center hover:text-white">Open the website</a>
        <button type="button" onClick={() => void logout()} className="min-h-10 hover:text-white">Sign out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] print:!block">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-[3px] focus:bg-background focus:px-4 focus:py-3 focus:font-bold">Skip to the page</a>
      <aside className="sticky top-0 hidden print:!hidden h-dvh flex-col overflow-y-auto bg-[#071c37] px-5 py-6 text-white lg:flex">
        <Link href="/admin" aria-label="Admin home" className="self-start px-2"><Logo className="h-7 w-auto" id="hl-adm" animate={false} onDark /></Link>
        <nav aria-label="Admin" className="mt-8 flex-1">{list}</nav>
        {foot}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-40 print:hidden border-b border-line bg-surface/90 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
          <div className="mx-auto flex h-14 max-w-[80rem] items-center justify-between gap-4 px-5 md:px-8 lg:h-16 lg:px-12">
            <Link href="/admin" aria-label="Admin home" className="lg:hidden"><Logo className="h-6 w-auto" id="hl-adm-m" animate={false} /></Link>
            <div className="flex items-center gap-1 lg:w-full lg:justify-between"><Find areas={areas} /><ThemeToggle /></div>
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="mx-auto max-w-[80rem] px-5 pb-32 pt-6 outline-none md:px-8 md:pt-8 lg:px-12 lg:pb-20 lg:pt-2">{children}</main>
      </div>

      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-40 print:hidden border-t border-line bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {tabs.map(({ label, href, Icon, badge }) => {
            const on = active(href);
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? "page" : undefined} className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold ${on ? "text-foreground" : "text-muted"}`}>
                  <i aria-hidden="true" className={`absolute inset-x-5 top-0 h-[3px] bg-accent transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
                  <Icon width={21} height={21} className={on ? "text-accent" : ""} />
                  {badge && <Badge n={counts[badge]} className="absolute left-1/2 top-2 ml-1.5" />}
                  {label.replace("Sanskrit verses", "Verses")}
                </Link>
              </li>
            );
          })}
          <li><button type="button" aria-expanded={menu} onClick={() => setOpen(path)} className="flex min-h-16 w-full flex-col items-center justify-center gap-1 text-[0.6875rem] font-bold text-muted"><Menu width={21} height={21} />More</button></li>
        </ul>
      </nav>
      {menu && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="adm-open fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#071c37] px-5 py-5 text-white lg:hidden">
          <button type="button" autoFocus aria-label="Close the menu" onClick={() => setOpen(null)} className="mb-2 grid size-11 place-items-center self-end"><Close width={24} height={24} /></button>
          <nav aria-label="All pages" className="flex-1 pb-6">{list}</nav>
          {foot}
        </div>
      )}
      <Toasts />
    </div>
  );
}
