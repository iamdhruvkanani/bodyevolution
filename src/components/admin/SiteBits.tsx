/** @jsxImportSource react */
"use client";

import { useState } from "react";
import { History, type Past } from "@/components/admin/Editor";
import { Area, Panel, SaveBar, Text, Toggle, useAct } from "@/components/admin/kit";
import { savePart } from "@/server/actions/content";

export function MenuEditor({ items, start, changed, past }: { items: { href: string; label: string; off?: string }[]; start: { hidden: string[] }; changed: boolean; past: Past[] }) {
  const [base, setBase] = useState(start);
  const [v, setV] = useState(start);
  const [busy, run] = useAct();
  return (
    <>
      <Panel>
        <ul className="-my-4 divide-y divide-line">{items.map((i) => <li key={i.href} className="py-4"><Toggle label={i.label} hint={i.off} disabled={!!i.off} on={!i.off && !v.hidden.includes(i.href)} onChange={(on) => setV({ hidden: on ? v.hidden.filter((h) => h !== i.href) : [...v.hidden, i.href] })} /></li>)}</ul>
      </Panel>
      <SaveBar dirty={JSON.stringify(v) !== JSON.stringify(base)} busy={busy} onUndo={() => setV(base)} onSave={() => run(async () => { const r = await savePart("menus", v); if (r.ok) setBase(v); return r; }, "Saved. The menus are updated.")} />
      {changed && <History partKey="menus" past={past} busy={busy} run={run} />}
    </>
  );
}

type Seo = Record<string, { title: string; description: string }>;
export function SearchEditor({ pages, start, host, brand, changed, past }: { pages: { path: string; label: string; title: string; description: string }[]; start: Seo; host: string; brand: string; changed: boolean; past: Past[] }) {
  const [base, setBase] = useState(start);
  const [v, setV] = useState(start);
  const [busy, run] = useAct();
  const put = (path: string, x: Partial<Seo[string]>) => setV({ ...v, [path]: { ...{ title: "", description: "" }, ...v[path], ...x } });
  return (
    <>
      <div className="grid gap-5">
        {pages.map((p, i) => {
          const title = v[p.path]?.title || p.title, about = v[p.path]?.description || p.description;
          return (
            <Panel key={p.path} title={p.label} i={Math.min(i, 5)}>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="grid content-start gap-4">
                  <Text label="Title" maxLength={120} placeholder={p.title} value={v[p.path]?.title ?? ""} onChange={(e) => put(p.path, { title: e.target.value })} hint={title.length > 60 ? "Google may cut this. Aim for under 60 letters." : undefined} />
                  <Area label="Description" maxLength={320} placeholder={p.description} value={v[p.path]?.description ?? ""} onChange={(e) => put(p.path, { description: e.target.value })} hint={about.length > 160 ? "Google may cut this. Aim for under 160 letters." : undefined} />
                </div>
                <div className="self-start rounded-2xl bg-white p-5 text-[#202124] ring-1 ring-line" aria-label="How it may look on Google">
                  <p className="text-sm">{host}{p.path === "/" ? "" : p.path}</p>
                  <p className="mt-1 line-clamp-1 text-xl text-[#1a0dab]">{title}{title.includes(brand) ? "" : ` | ${brand}`}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-[#4d5156]">{about}</p>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
      <SaveBar dirty={JSON.stringify(v) !== JSON.stringify(base)} busy={busy} onUndo={() => setV(base)} onSave={() => run(async () => { const r = await savePart("seo", v); if (r.ok) setBase(v); return r; }, "Saved. Google picks it up on its next visit.")} />
      {changed && <History partKey="seo" past={past} busy={busy} run={run} />}
    </>
  );
}
