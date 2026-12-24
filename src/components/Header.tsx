"use client";

import Image from "next/image";
import Link from "@/i18n/Link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent } from "react";
import { MobileMenu } from "@/components/header/MobileMenu";
import { TopStrip } from "@/components/header/TopStrip";
import { useNews } from "@/components/header/useNews";
import { LangMenu } from "@/components/LangSwitch";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { splitLang } from "@/i18n/config";
import { ArrowRight, Bag, Calculator, Chart, ChevronDown, Dumbbell, Leaf, User } from "@/components/ui/Icons";
import { headerNav } from "@/config/site";
import { levels, programs } from "@/content/programs";
import { allTools, toolNames } from "@/content/tools";
import { useCart } from "@/lib/cart-store";

const toolIcons = { chart: Chart, leaf: Leaf, dumbbell: Dumbbell, calculator: Calculator };

const panelId = (label: string) => `hd-${label.replace(" ", "-")}`;
const panelCls = "hd-panel absolute hidden xl:block inset-x-0 top-full border-t border-line bg-background text-foreground shadow-[0_32px_48px_-32px_rgb(7_28_55/0.55)]";

/**
 * One slim bar. It starts tall and part of the page, then tightens and lifts
 * once you scroll. A coral brick slides to the link you point at, and a coral
 * line along the bottom shows how far down the page you are.
 * Phones also get a slim strip above it with the languages and the theme (TopStrip).
 * Links: headerNav in src/config/site.ts. The first header is HeaderV1.tsx.
 */
export function Header() {
  const path = splitLang(usePathname()).path;
  const count = useCart().items.length;
  const news = useNews();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [brick, setBrick] = useState<{ x: number; w: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const pointed = useRef<HTMLElement | null>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);

  const isActive = (href: string) => path === href || path.startsWith(`${href}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(closing.current);
    };
  }, []);

  /** Slide the brick under a link, or back under the current page when `el` is empty */
  function moveBrick(el: HTMLElement | null = null) {
    pointed.current = el;
    const target = el ?? list.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const label = target?.querySelector<HTMLElement>("[data-label]") ?? target;
    if (!label || !list.current) return setBrick(null);
    const from = list.current.getBoundingClientRect();
    const box = label.getBoundingClientRect();
    setBrick({ x: box.left - from.left, w: box.width });
  }

  // Put the brick under the current page, and keep it there when sizes or fonts change
  useEffect(() => {
    if (!list.current) return;
    const ro = new ResizeObserver(() => moveBrick(pointed.current));
    ro.observe(list.current);
    return () => ro.disconnect();
  }, [path]);

  function show(label: string | null) {
    clearTimeout(closing.current);
    setOpen(label);
  }
  function hideSoon() {
    clearTimeout(closing.current);
    closing.current = setTimeout(() => setOpen(null), 160); // time to cross the gap into the panel
  }
  const close = () => show(null);
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      close();
      moveBrick();
    }
  };

  const solid = scrolled || open !== null;
  return (
    <>
    <TopStrip />
    <header
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        document.querySelector<HTMLElement>(`[aria-controls="${panelId(open)}"]`)?.focus();
        close();
      }}
      onBlur={onBlur}
      className="pointer-events-none sticky top-0 z-40 h-16 bg-surface lg:h-22"
      style={solid ? { background: "transparent" } : undefined}
    >
      <div
        onPointerLeave={(e) => { if (e.pointerType === "mouse") { hideSoon(); moveBrick(); } }}
        className={`pointer-events-auto relative transition-[background-color,box-shadow] duration-300 ${solid ? "bg-background shadow-[0_14px_30px_-22px_rgb(7_28_55/0.7)]" : "bg-surface"}`}
      >
        <div className={`container-page flex items-center gap-3 transition-[height] duration-300 ${solid ? "h-16" : "h-16 lg:h-22"}`}>
          <Link href="/" aria-label="Body Evolution home" className="shrink-0"><Logo className="h-7 w-auto max-[359px]:h-6 lg:h-8" id="hl-header" /></Link>

          <nav aria-label="Main" className="mx-auto hidden h-full xl:block">
            <ul ref={list} className="relative flex h-full items-center">
              {headerNav.map((item) => (
                <li
                  key={item.href}
                  className="flex h-full items-center"
                  onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; moveBrick(e.currentTarget); show(item.panel ? item.label : null); }}
                  onFocus={(e) => moveBrick(e.currentTarget)}
                >
                  <Link href={item.href} onClick={close} aria-current={isActive(item.href) ? "page" : undefined} className={`flex h-full items-center text-[0.95rem] font-semibold whitespace-nowrap ${item.panel ? "pl-3.5 pr-1 xl:pl-4.5" : "px-3.5 xl:px-4.5"}`}>
                    <span data-label>{item.label}</span>
                  </Link>
                  {item.panel && (
                    <button type="button" aria-expanded={open === item.label} aria-controls={panelId(item.label)} onClick={() => show(open === item.label ? null : item.label)} className="mr-1 grid size-7 place-items-center rounded-[3px]">
                      <ChevronDown width={15} height={15} className={`transition-transform duration-300 ${open === item.label ? "rotate-180 text-accent" : "text-muted"}`} />
                      <span className="sr-only">{item.label}: show more</span>
                    </button>
                  )}
                </li>
              ))}
              {/* The brick */}
              <li aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 mt-4 h-1 rounded-[1px] bg-accent transition-[translate,width,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ width: brick?.w ?? 0, translate: `${brick?.x ?? 0}px 0`, opacity: brick ? 1 : 0 }} />
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1 max-[359px]:-mr-2.5 max-[359px]:gap-0 xl:ml-0">
            <span className="hidden sm:block"><LangMenu /></span>
            <span className="hidden sm:block"><ThemeToggle /></span>
            <Link href="/cart" aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"} className="icon-btn !size-11">
              <Bag width={20} height={20} />
              {count > 0 && <span className="absolute right-0.5 top-0.5 grid size-4.5 place-items-center rounded-[2px] bg-accent text-[0.6875rem] font-extrabold text-white">{count}</span>}
            </Link>
            <Link href="/login" aria-label={news ? "Your account, new message" : "Your account"} className="icon-btn !size-11">
              <User width={20} height={20} />
              {news && <span className="absolute right-2 top-2 size-2.5 rounded-[2px] bg-accent ring-2 ring-background sm:hidden" />}
            </Link>
            <Link href="/book-consultation" className="btn-brick ml-2 hidden whitespace-nowrap md:inline-flex">Book consultation <ArrowRight width={16} height={16} /></Link>
            <MobileMenu />
          </div>
        </div>
        <span aria-hidden="true" className="hd-progress absolute inset-x-0 bottom-0 block h-[3px] bg-accent" />

        {/* Programs */}
        <div id={panelId("Programs")} className={panelCls} data-open={open === "Programs"} onPointerEnter={() => show("Programs")} inert={open !== "Programs"}>
          <div className="container-page grid grid-cols-[minmax(0,1fr)_17rem] gap-10 py-8">
            <ul className="grid grid-cols-3 gap-2">
              {programs.map((p) => (
                <li key={p.id}>
                  <Link href={`/workout-programs/${p.id}`} onClick={close} className="group flex items-center gap-4 rounded-xl p-2.5 transition-colors hover:bg-surface">
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-panel">
                      {p.photo && <Image src={p.photo} alt="" fill sizes="64px" className="object-cover transition-transform duration-500 group-hover:scale-110" style={{ objectPosition: p.photoPosition }} />}
                    </span>
                    <span><span className="block font-display text-[0.95rem] font-extrabold leading-tight">{p.name}</span><span className="mt-1 block text-sm text-muted">{levels.find((l) => l.id === p.level)?.label}, {p.weeks} weeks</span></span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-col rounded-2xl bg-panel p-5 text-white">
              <p className="font-display text-lg font-extrabold leading-snug">All of them in one membership</p>
              <p className="mt-1.5 text-sm text-white/75">The whole library, new workouts every month.</p>
              <Link href="/membership" onClick={close} className="btn-brick mt-5 self-start">See membership</Link>
            </div>
          </div>
        </div>

        {/* Free tools */}
        <div id={panelId("Free tools")} className={panelCls} data-open={open === "Free tools"} onPointerEnter={() => show("Free tools")} inert={open !== "Free tools"}>
          <ul className="container-page grid grid-cols-4 gap-3 py-8">
            {allTools.map((t) => {
              const Icon = toolIcons[t.icon];
              return (
                <li key={t.id}>
                  <Link href={`/free-tools?tool=${t.id}`} onClick={close} className="group flex h-full items-center gap-4 rounded-xl p-3 transition-colors hover:bg-surface">
                    <span className="grid size-12 shrink-0 place-items-center rounded-[3px] bg-accent text-white transition-transform duration-300 group-hover:-translate-y-0.5"><Icon width={22} height={22} /></span>
                    <span><span className="block font-display text-[0.95rem] font-extrabold leading-tight">{toolNames[t.id]}</span><span className="mt-1 block text-sm text-muted">{t.short}</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
    </>
  );
}
