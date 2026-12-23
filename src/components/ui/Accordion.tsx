"use client";

import Link from "@/i18n/Link";
import { useId, useState } from "react";
import { Plus } from "@/components/ui/Icons";

export type AccordionItem = { id: string; q: string; a: string; link?: { label: string; href: string } };

/** A one-at-a-time accordion with a smooth open and close. (Search and topics live in the Home FAQ.) */
export function Accordion({ items, firstOpen = true }: { items: AccordionItem[]; firstOpen?: boolean }) {
  const base = useId();
  const [open, setOpen] = useState<string | null>(firstOpen ? (items[0]?.id ?? null) : null);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((f) => {
        const isOpen = open === f.id;
        return (
          <li key={f.id}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`${base}-${f.id}`} id={`${base}-${f.id}-btn`} onClick={() => setOpen(isOpen ? null : f.id)} className="group flex min-h-14 w-full items-center justify-between gap-5 py-4 text-left">
                <span className="font-display text-[1.02rem] font-bold leading-snug transition-colors group-hover:text-accent-text">{f.q}</span>
                <span className={`grid size-8 shrink-0 place-items-center rounded-[3px] border transition-colors ${isOpen ? "border-accent bg-accent text-white" : "border-line-strong text-accent"}`}>
                  <Plus width={16} height={16} className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
                </span>
              </button>
            </h3>
            <div id={`${base}-${f.id}`} role="region" aria-labelledby={`${base}-${f.id}-btn`} className={`faq-panel ${isOpen ? "faq-panel--open" : ""}`}>
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-5 text-[0.95rem] leading-relaxed text-muted">{f.a}</p>
                {f.link && <Link href={f.link.href} className="text-link -mt-1 mb-5">{f.link.label}</Link>}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
