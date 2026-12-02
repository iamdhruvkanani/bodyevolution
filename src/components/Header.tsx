"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType, type MouseEvent, type FocusEvent } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ArrowRight, Bag, Book, Calculator, ChevronDown, Info, Mail, Sparkle, User,
} from "@/components/ui/Icons";
import { Bricks } from "@/components/ui/Bricks";
import { moreNav, primaryNav, siteConfig } from "@/config/site";

const moreIcons: Record<string, ComponentType<{ width?: number; height?: number }>> = {
  "/transformations": Sparkle,
  "/free-tools": Calculator,
  "/blog": Book,
  "/about": Info,
  "/contact": Mail,
};

type Pill = { left: number; width: number } | null;

/** Cart count. Wired to the real cart in Phase 1. */
const cartCount = 0;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const [hoverPill, setHoverPill] = useState<Pill>(null);
  const [activePill, setActivePill] = useState<Pill>(null);
  const navRef = useRef<HTMLElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const islandRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const moreActive = moreNav.some((i) => isActive(i.href));
  const pill = hoverPill ?? activePill;
  const pillIsHover = hoverPill !== null;

  // Sliding highlight: remember where the active link is.
  useEffect(() => {
    const sync = () => {
      const el = navRef.current?.querySelector<HTMLElement>('[data-active="true"]');
      setActivePill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [pathname]);

  // Compact island once scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // "More": close on outside click / Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: globalThis.MouseEvent) => {
      if (!moreRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  // Mobile menu: lock page scroll, close on Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const closeAll = () => {
    setMenuOpen(false);
    setMoreOpen(false);
  };

  function toggleMenu() {
    // Menu content starts below the island, wherever the announcement bar has scrolled to.
    setMenuTop((islandRef.current?.getBoundingClientRect().bottom ?? 0) + 8);
    setMenuOpen((v) => !v);
  }

  const aim = (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>) =>
    setHoverPill({ left: e.currentTarget.offsetLeft, width: e.currentTarget.offsetWidth });

  const linkBase =
    "relative z-10 flex items-center gap-1 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors";

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-40 pt-2 xl:pt-3">
        <div className="container-page !max-w-[80rem]">
          <div
            ref={islandRef}
            className={`pointer-events-auto grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-full border pl-5 pr-2 backdrop-blur-xl transition-[height,box-shadow,background-color,border-color] duration-300 xl:pl-7 ${
              scrolled || menuOpen
                ? "h-14 border-line-strong bg-background shadow-[0_18px_40px_-18px_rgb(7_28_55/0.45)] xl:h-[3.75rem]"
                : "h-14 border-line bg-background/65 shadow-[0_10px_30px_-20px_rgb(7_28_55/0.35)] xl:h-16"
            }`}
          >
            <Link href="/" aria-label="Body Evolution home" onClick={closeAll} className="alogo-link shrink-0">
              <Logo className="h-6 w-auto xl:h-7" id="hl-header" />
            </Link>

            {/* Desktop navigation with a sliding highlight */}
            <nav
              ref={navRef}
              aria-label="Main"
              onMouseLeave={() => setHoverPill(null)}
              className="relative hidden items-center justify-self-center xl:flex"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 rounded-full transition-[left,width,opacity,background-color] duration-300 ease-out ${
                  pill ? "opacity-100" : "opacity-0"
                } ${pillIsHover && !(hoverPill && activePill && hoverPill.left === activePill.left) ? "bg-foreground/[0.07]" : "bg-accent/15"}`}
                style={{ left: pill?.left ?? 0, width: pill?.width ?? 0 }}
              />
              {primaryNav.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={active}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={aim}
                    onFocus={aim}
                    onBlur={() => setHoverPill(null)}
                    className={`${linkBase} ${active ? "text-accent-text" : "text-foreground/75 hover:text-foreground"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div ref={moreRef} data-active={moreActive} className="relative" onMouseEnter={aim}>
                <button
                  type="button"
                  aria-expanded={moreOpen}
                  aria-haspopup="true"
                  onClick={() => setMoreOpen((v) => !v)}
                  className={`${linkBase} ${moreActive ? "text-accent-text" : "text-foreground/75 hover:text-foreground"}`}
                >
                  More
                  <ChevronDown width={16} height={16} className={`transition-transform duration-300 ${moreOpen ? "rotate-180" : ""}`} />
                </button>

                {moreOpen && (
                  <div className="animate-pop-in absolute left-1/2 top-full z-50 mt-5 w-[30rem] -translate-x-1/2 overflow-hidden rounded-3xl border border-line-strong bg-background shadow-[0_30px_60px_-20px_rgb(7_28_55/0.45)]">
                    <ul className="grid grid-cols-2 gap-1 p-2">
                      {moreNav.map((item) => {
                        const Icon = moreIcons[item.href] ?? Info;
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={closeAll}
                              aria-current={isActive(item.href) ? "page" : undefined}
                              className="group flex items-start gap-3 rounded-2xl p-3 transition-colors hover:bg-surface"
                            >
                              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent-text transition-colors group-hover:bg-accent group-hover:text-on-accent">
                                <Icon width={19} height={19} />
                              </span>
                              <span>
                                <span className="block text-sm font-bold">{item.label}</span>
                                <span className="block text-xs leading-snug text-muted">{item.hint}</span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="flex items-center justify-between gap-4 border-t border-line bg-surface px-5 py-3.5">
                      <p className="text-xs font-semibold text-muted">Not sure where to start?</p>
                      <Link href="/contact" onClick={closeAll} className="flex items-center gap-1.5 text-xs font-extrabold text-accent-text hover:underline">
                        Talk to us <ArrowRight width={14} height={14} />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-0.5 justify-self-end xl:gap-1">
              <ThemeToggle />
              <Link href="/login" aria-label="Log in" className="icon-btn hidden sm:grid">
                <User width={19} height={19} />
              </Link>
              <Link href="/cart" aria-label={cartCount ? `Cart, ${cartCount} items` : "Cart"} className="icon-btn">
                <Bag width={19} height={19} />
                {cartCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-accent text-[10px] font-extrabold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link href="/book-consultation" className="btn-cta ml-2 hidden md:inline-flex">
                <span className="xl:hidden">Book a call</span>
                <span className="hidden xl:inline">Book consultation</span>
                <span className="btn-cta__chip"><ArrowRight width={16} height={16} /></span>
              </Link>
              <button
                type="button"
                className="icon-btn ml-1 xl:hidden"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={toggleMenu}
              >
                <span aria-hidden="true" className="relative block h-3.5 w-5">
                  <i className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 ${menuOpen ? "top-1.5 rotate-45" : "top-0"}`} />
                  <i className={`absolute left-0 top-1.5 h-0.5 w-5 rounded bg-current transition-opacity duration-200 ${menuOpen ? "opacity-0" : ""}`} />
                  <i className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 ${menuOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu: full-screen navy panel under the island */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="fixed inset-0 z-30 overflow-y-auto bg-[#071c37] text-white xl:hidden"
          style={{ paddingTop: menuTop }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(28rem 22rem at 100% 0%, rgb(219 70 66 / 0.35), transparent 70%)" }}
          />
          <div className="container-page relative flex min-h-full flex-col pb-8 pt-6">
            <ul>
              {primaryNav.map((item, i) => (
                <li key={item.href} className="menu-rise" style={{ animationDelay: `${i * 70 + 60}ms` }}>
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="group flex items-center gap-4 border-b border-white/10 py-4"
                  >
                    <span className="w-6 shrink-0 font-display text-xs font-bold text-[#ef7873]">0{i + 1}</span>
                    <span className="flex-1">
                      <span className={`block font-display text-2xl font-extrabold leading-tight ${isActive(item.href) ? "text-[#ef7873]" : ""}`}>{item.label}</span>
                      <span className="block text-xs text-white/55">{item.hint}</span>
                    </span>
                    <ArrowRight width={20} height={20} className="text-white/40 transition group-hover:translate-x-1 group-hover:text-white" />
                  </Link>
                </li>
              ))}
            </ul>

            <p className="menu-rise eyebrow mt-8 !text-[#ef7873]" style={{ animationDelay: "380ms" }}>More</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {moreNav.map((item, i) => (
                <li key={item.href} className="menu-rise" style={{ animationDelay: `${420 + i * 45}ms` }}>
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 text-sm font-semibold transition-colors hover:border-[#db4642] hover:bg-[#db4642]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="menu-rise mt-auto grid gap-3 pt-10" style={{ animationDelay: "650ms" }}>
              <Bricks className="mb-2 opacity-90" />
              <Link href="/book-consultation" onClick={closeAll} className="btn btn-primary">
                Book consultation <ArrowRight width={18} height={18} />
              </Link>
              <Link href="/login" onClick={closeAll} className="btn border border-white/25 text-white hover:border-white">
                <User width={18} height={18} /> Log in
              </Link>
              {siteConfig.contactEmail && (
                <a href={`mailto:${siteConfig.contactEmail}`} className="pt-1 text-center text-sm text-white/60 hover:text-white">
                  {siteConfig.contactEmail}
                </a>
              )}
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
