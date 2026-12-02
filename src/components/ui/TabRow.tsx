"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";

export type Tab<T extends string> = { id: T; label: string; count?: number };

/**
 * A row of tabs sitting on a rule; the selected one carries a coral bar (like the
 * header nav). Arrow keys, Home and End move between tabs. On phones the row
 * scrolls sideways and keeps the selected tab in view.
 *
 * `idPrefix` + `panelId` tie each tab to the panel it controls.
 */
export function TabRow<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idPrefix,
  panelId,
}: {
  tabs: Tab<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  idPrefix: string;
  panelId: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Bring the selected tab into view (also when it was changed from elsewhere on the page).
  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = scroller?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !tab) return;
    const left = tab.getBoundingClientRect().left - scroller.getBoundingClientRect().left + scroller.scrollLeft - 20;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ left: Math.max(0, left), behavior: reduce ? "auto" : "smooth" });
  }, [value]);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const i = tabs.findIndex((t) => t.id === value);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].id);
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div ref={scrollerRef} className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
      <div ref={listRef} role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex min-w-max gap-1 border-b border-line">
        {tabs.map((t) => {
          const active = t.id === value;
          return (
            <button
              key={t.id}
              id={`${idPrefix}-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls={panelId}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(t.id)}
              className="goal-tab"
              data-active={active}
            >
              {t.label}
              {t.count !== undefined && <sup className="ml-1.5 text-[0.65rem] font-bold text-muted">{t.count}</sup>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
