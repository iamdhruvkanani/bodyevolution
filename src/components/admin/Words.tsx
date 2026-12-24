/** @jsxImportSource react */
"use client";

import { useState } from "react";
import { Area, Tag, useAct } from "@/components/admin/kit";
import { savePhrase } from "@/server/actions/content";

export type Phrase = { source: string; where?: string; en: string; hi: string; gu: string; edited: boolean };

export function PhraseRow({ p, open = false }: { p: Phrase; open?: boolean }) {
  const [base, setBase] = useState({ en: p.en, hi: p.hi, gu: p.gu });
  const [v, setV] = useState(base);
  const [busy, run] = useAct();
  const dirty = v.en !== base.en || v.hi !== base.hi || v.gu !== base.gu;
  return (
    <details open={open} className="group rounded-2xl border border-line bg-card open:border-foreground/30">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 md:px-6 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{p.en}{p.where && <span className="block text-sm font-normal text-muted">{p.where}</span>}</span>
        <span className="flex shrink-0 gap-2">{!p.hi && <Tag tone="wait">No Hindi</Tag>}{!p.gu && <Tag tone="wait">No Gujarati</Tag>}{p.edited && <Tag tone="good">Changed</Tag>}</span>
      </summary>
      <div className="adm-open grid gap-4 border-t border-line p-4 md:grid-cols-3 md:p-6">
        <Area label="English" rows={2} value={v.en} onChange={(e) => setV({ ...v, en: e.target.value })} />
        <Area label="Hindi" lang="hi" rows={2} value={v.hi} onChange={(e) => setV({ ...v, hi: e.target.value })} className="[&_textarea]:font-[family-name:var(--font-hindi)]" />
        <Area label="Gujarati" lang="gu" rows={2} value={v.gu} onChange={(e) => setV({ ...v, gu: e.target.value })} className="[&_textarea]:font-[family-name:var(--font-gujarati)]" />
        {/#/.test(p.source) && <p className="text-sm text-muted md:col-span-3">Each # is a number. Keep it where the number goes.</p>}
        <div className="flex flex-wrap items-center gap-4 md:col-span-3">
          <button type="button" disabled={!dirty || busy} onClick={() => run(() => savePhrase(p.source, { ...(v.en !== base.en && { en: v.en }), ...(v.hi !== base.hi && { hi: v.hi }), ...(v.gu !== base.gu && { gu: v.gu }) }), "Saved. It is on the website now.", () => setBase(v))} className="btn-brick disabled:opacity-50">{busy ? "Saving" : "Save"}</button>
          <span className="text-sm text-muted">Empty a box to go back to the usual words.</span>
        </div>
      </div>
    </details>
  );
}
