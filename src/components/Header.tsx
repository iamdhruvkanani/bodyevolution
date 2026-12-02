"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Bag, ChevronDown, Close, Menu, User } from "@/components/ui/Icons";
import { moreNav, primaryNav } from "@/config/site";

/** Two small coral bricks under the active link, echoing the logo mark. */
function ActiveBricks({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-x-0 -bottom-1 flex gap-1 transition-all duration-300 ${
        active ? "opacity-100" : "scale-x-50 opacity-0 group-hover:scale-x-100 group-hover:opacity-100"
      }`}
    >
      <i className="h-[3px] w-4 rounded-[1px] bg-accent" />
      <i className="h-[3px] w-2 rounded-[1px] bg-accent" />
    </span>
  );
}

const iconButton =
  "grid size-11 place-items-center rounded-full border border-line-strong text-foreground transition-colors hover:border-accent";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(0);
  const moreRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const moreActive = moreNav.some((i) => isActive(i.href));

  // Shrink + shadow once the page is scrolled a little.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the "More" dropdown on outside click or Escape.
  useEffect(() => {
    if (!moreOpen) return;
    const onDown = (e: MouseEvent) => {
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
    // The panel starts right under the header, wherever the announcement bar has scrolled to.
    setMenuTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
    setMenuOpen((v) => !v);
  }

  return (
    <>
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled || menuOpen
          ? "border-line bg-background shadow-[0_8px_24px_-16px_rgb(7_28_55/0.35)] backdrop-blur"
          : "border-transparent bg-background/70 backdrop-blur"
      }`}
    >
      <div
        className={`container-page flex items-center justify-between gap-4 transition-[height] duration-300 ${
          scrolled ? "h-14 lg:h-16" : "h-16 lg:h-20"
        }`}
      >
        <Link href="/" aria-label="Body Evolution home" onClick={closeAll} className="shrink-0">
          <Logo className={`w-auto transition-[height] duration-300 ${scrolled ? "h-6 lg:h-7" : "h-7 lg:h-8"}`} />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-8">
          {primaryNav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative whitespace-nowrap py-2 text-sm font-semibold transition-colors ${
                  active ? "text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {item.label}
                <ActiveBricks active={active} />
              </Link>
            );
          })}

          <div ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-haspopup="true"
              onClick={() => setMoreOpen((v) => !v)}
              className={`group relative flex items-center gap-1 whitespace-nowrap py-2 text-sm font-semibold transition-colors ${
                moreActive || moreOpen ? "text-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              More
              <ChevronDown width={16} height={16} className={`transition-transform ${moreOpen ? "rotate-180" : ""}`} />
              <ActiveBricks active={moreActive} />
            </button>

            {moreOpen && (
              <div className="absolute left-1/2 top-full z-50 mt-3 w-80 -translate-x-1/2 rounded-2xl border border-line bg-background p-2 shadow-[0_24px_48px_-16px_rgb(7_28_55/0.35)]">
                <ul>
                  {moreNav.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeAll}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className="block rounded-xl px-4 py-3 transition-colors hover:bg-surface"
                      >
                        <span className="block text-sm font-bold">{item.label}</span>
                        <span className="block text-xs text-muted">{item.hint}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/login" aria-label="Log in" className={`${iconButton} hidden sm:grid`}>
            <User width={18} height={18} />
          </Link>
          <Link href="/cart" aria-label="Cart" className={iconButton}>
            <Bag width={18} height={18} />
          </Link>
          <Link href="/book-consultation" className="btn btn-primary ml-1 hidden whitespace-nowrap !min-h-11 !px-5 xl:inline-flex">
            Book consultation
          </Link>
          <button
            type="button"
            className={`${iconButton} lg:hidden`}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={toggleMenu}
          >
            {menuOpen ? <Close width={18} height={18} /> : <Menu width={18} height={18} />}
          </button>
        </div>
      </div>

    </header>

      {/* Mobile menu: full-height panel under the bar */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          style={{ top: menuTop }}
          className="fixed inset-x-0 bottom-0 z-30 overflow-y-auto border-t border-line bg-background lg:hidden"
        >
          <div className="container-page flex min-h-full flex-col py-4">
            <ul>
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="block border-b border-line py-4"
                  >
                    <span className={`block font-display text-xl font-bold ${isActive(item.href) ? "text-accent" : ""}`}>{item.label}</span>
                    <span className="block text-xs text-muted">{item.hint}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="eyebrow mt-6">More</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4">
              {moreNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeAll}
                    className="block py-3 text-base font-semibold text-muted hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-auto grid gap-3 pb-6 pt-8">
              <Link href="/book-consultation" onClick={closeAll} className="btn btn-primary">
                Book consultation
              </Link>
              <Link href="/login" onClick={closeAll} className="btn btn-ghost">
                <User width={18} height={18} /> Log in
              </Link>
            </div>
          </div>
        </nav>
      )}
    </>
  );
}
