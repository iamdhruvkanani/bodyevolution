/** @jsxImportSource react */
"use client";

import { useState, type CSSProperties } from "react";
import { versePlaces, verseLibrary, type PlacedVerse, type VersePlace } from "@/content/verses";
import { History, type Past } from "@/components/admin/Editor";
import { inputCls, order, Pills, SaveBar, smallBtn, Sure, Toggle, useAct } from "@/components/admin/kit";
import { savePart } from "@/server/actions/content";

type All = Record<VersePlace, PlacedVerse>;
const pages = [...new Set(versePlaces.map((p) => p.page))];
const strengths = [["soft", "Soft"], ["normal", "Normal"], ["strong", "Strong"]] as const;
const ground = { default: "bg-background", onDark: "bg-[#071c37]", onAccent: "bg-accent" };

/** One verse per place. The preview uses the website's own drawing, so it looks as it will there. */
export function VerseEditor({ start, changed, past }: { start: All; changed: boolean; past: Past[] }) {
  const [base, setBase] = useState(start);
  const [v, setV] = useState(start);
  const [page, setPage] = useState<string>(pages[0]);
  const [busy, run] = useAct();
  const put = (id: VersePlace, x: Partial<PlacedVerse>) => setV({ ...v, [id]: { ...v[id], ...x } });
  const dirty = JSON.stringify(v) !== JSON.stringify(base);
  const known = [...new Map([...verseLibrary, ...Object.values(v)].filter((x) => x.sa.trim()).map((x) => [x.sa, x.source])).entries()];
  return (
    <>
      <Pills label="Page" value={page} onChange={setPage} options={pages.map((p) => [p, p])} />
      <ul className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        {versePlaces.filter((p) => p.page === page).map((p, i) => {
          const x = v[p.id];
          return (
            <li key={p.id} className="dash-in overflow-hidden rounded-2xl border border-line bg-card" style={order(i)}>
              <div className={`relative h-40 overflow-hidden border-b border-line ${ground[p.tone]}`}>
                {x.show && x.sa.trim() ? (
                  <div aria-hidden="true" data-strength={x.strength} data-tone={p.tone} className="verse-ghost pointer-events-none absolute left-5 top-1/2 -translate-y-1/2" style={{ ["--vg-size" as string]: "4.5rem" } as CSSProperties}><span data-t={x.sa} className="block" /></div>
                ) : <p className={`absolute inset-0 grid place-items-center text-sm ${p.tone === "default" ? "text-muted" : "text-white/70"}`}>No verse here</p>}
              </div>
              <div className="grid gap-5 p-5 md:p-6">
                <Toggle label={p.name} hint={<a href={p.path} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-foreground">See it on the website</a>} on={x.show} onChange={(show) => put(p.id, { show })} />
                {x.show && (
                  <>
                    <label className="block"><span className="mb-2 block text-sm font-bold">Verse</span><textarea lang="sa" rows={1} maxLength={200} value={x.sa} onChange={(e) => put(p.id, { sa: e.target.value })} className={`${inputCls} block resize-none py-3 !text-xl leading-relaxed [field-sizing:content] [font-family:var(--font-sanskrit)]`} /></label>
                    <label className="block"><span className="mb-2 block text-sm font-bold">Or pick one you already use</span><select value={known.some(([sa]) => sa === x.sa) ? x.sa : ""} onChange={(e) => { const k = known.find(([sa]) => sa === e.target.value); if (k) put(p.id, { sa: k[0], source: k[1] }); }} className={`${inputCls} [font-family:var(--font-sanskrit)]`}><option value="">Choose</option>{known.map(([sa]) => <option key={sa} value={sa}>{sa}</option>)}</select></label>
                    <fieldset><legend className="mb-2 text-sm font-bold">How strongly it shows</legend><div className="grid grid-cols-3 gap-1.5 rounded-[5px] bg-foreground/[0.07] p-1.5">{strengths.map(([s, l]) => <button key={s} type="button" aria-pressed={x.strength === s} onClick={() => put(p.id, { strength: s })} className="min-h-10 rounded-[3px] text-sm font-bold text-muted transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm">{l}</button>)}</div></fieldset>
                    <label className="block"><span className="mb-2 block text-sm font-bold">Where it comes from <span className="font-normal text-muted">(only you see this)</span></span><input value={x.source} maxLength={200} onChange={(e) => put(p.id, { source: e.target.value })} className={inputCls} /></label>
                    <div><Sure ask="Every place that shows a verse will show this one." yes="Use it everywhere" onYes={() => setV(Object.fromEntries(versePlaces.map((q) => [q.id, { ...v[q.id], sa: x.sa, source: x.source }])) as All)} className={smallBtn} disabled={!x.sa.trim()}>Use this verse everywhere</Sure></div>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <SaveBar dirty={dirty} busy={busy} onUndo={() => setV(base)} onSave={() => run(async () => { const r = await savePart("verses", v); if (r.ok) { setBase(r.value as All); setV(r.value as All); } return r; }, "Saved. The new verses are on the website.")} />
      {changed && <History partKey="verses" past={past} busy={busy} run={run} />}
    </>
  );
}
