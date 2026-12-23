"use client";

import Link from "@/i18n/Link";
import { useId, useMemo, useState } from "react";
import { Plus } from "@/components/ui/Icons";
import { TabRow, type Tab } from "@/components/ui/TabRow";
import { faqCategories, faqs, type FaqCategory } from "@/content/faq";

type Filter = FaqCategory;

/** Category tabs + a search box + a one-at-a-time accordion with a smooth open/close. */
export function FaqBrowser() {
  const [category, setCategory] = useState<Filter>(faqCategories[0].id);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(faqs[0].id);
  const base = useId();

  const q = query.trim().toLowerCase();
  const searching = q.length > 0;

  const shown = useMemo(
    () => (searching ? faqs.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : faqs.filter((f) => f.category === category)),
    [searching, q, category],
  );

  const tabs: Tab<Filter>[] = faqCategories.map((c) => ({ ...c, count: faqs.filter((f) => f.category === c.id).length }));
  const labelOf = (id: FaqCategory) => faqCategories.find((c) => c.id === id)?.label;

  return (
    <div>
      {/* Search */}
      <div className="relative">
        <label htmlFor={`${base}-search`} className="sr-only">
          Search the questions
        </label>
        <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id={`${base}-search`}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search, e.g. payment, videos, cancel"
          className="min-h-12 w-full rounded-[3px] border border-line-strong bg-background pl-11 pr-4 text-sm transition-colors placeholder:text-muted focus:border-accent focus-visible:outline-offset-0"
        />
      </div>

      {/* Tabs (hidden while searching, because a search looks in every category) */}
      {!searching && (
        <div className="mt-6">
          <TabRow tabs={tabs} value={category} onChange={(c) => { setCategory(c); setOpen(null); }} label="Question topics" idPrefix="faq" panelId={`${base}-panel`} />
        </div>
      )}

      <div id={`${base}-panel`} role={searching ? undefined : "tabpanel"} aria-labelledby={searching ? undefined : `faq-tab-${category}`} className="mt-4">
        <p className="sr-only" aria-live="polite">
          {searching ? `${shown.length} ${shown.length === 1 ? "question matches" : "questions match"} your search` : `Showing ${shown.length} questions`}
        </p>
        {searching && shown.length > 0 && (
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-muted">
            {shown.length} {shown.length === 1 ? "match" : "matches"} in all topics
          </p>
        )}

        {shown.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong p-8 text-center">
            <p className="font-display text-lg font-bold">No question matches &ldquo;{query.trim()}&rdquo;.</p>
            <p className="mt-1.5 text-sm text-muted">Try a shorter word, or ask us directly.</p>
            <button type="button" onClick={() => setQuery("")} className="btn-brick mt-5">
              Clear search
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-line border-b border-line">
            {shown.map((f) => {
              const isOpen = open === f.id;
              return (
                <li key={f.id}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${base}-${f.id}`}
                      id={`${base}-${f.id}-btn`}
                      onClick={() => setOpen(isOpen ? null : f.id)}
                      className="group flex min-h-14 w-full items-center justify-between gap-5 py-4 text-left"
                    >
                      <span>
                        {searching && <span className="mb-0.5 block text-[0.625rem] font-extrabold uppercase tracking-[0.14em] text-accent-text">{labelOf(f.category)}</span>}
                        <span className="font-display text-[1.02rem] font-bold leading-snug transition-colors group-hover:text-accent-text">{f.q}</span>
                      </span>
                      <span className={`grid size-8 shrink-0 place-items-center rounded-[3px] border transition-colors ${isOpen ? "border-accent bg-accent text-white" : "border-line-strong text-accent"}`}>
                        <Plus width={16} height={16} className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
                      </span>
                    </button>
                  </h3>
                  <div id={`${base}-${f.id}`} role="region" aria-labelledby={`${base}-${f.id}-btn`} className={`faq-panel ${isOpen ? "faq-panel--open" : ""}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-5 text-[0.95rem] leading-relaxed text-muted">{f.a}</p>
                      {f.link && (
                        <Link href={f.link.href} className="text-link -mt-1 mb-5">
                          {f.link.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
