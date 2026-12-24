/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { pickSources, slug, sourceName } from "@/admin/figures";
import { presets } from "@/admin/range";
import { rupee } from "@/admin/types";
import { Change, say } from "@/components/admin/charts";
import { Empty, Panel, Select, smallBtn, Sure, Text, toast, useAct } from "@/components/admin/kit";
import { Copy, Download } from "@/components/ui/Icons";
import { addLink, dropLink, setGoal } from "@/server/actions/reports";
import type { PageRow } from "@/server/reports";

const pill = "flex min-h-11 shrink-0 items-center rounded-[3px] border border-line-strong px-3.5 text-sm font-bold text-muted transition-colors hover:border-accent hover:text-foreground aria-[current]:border-accent aria-[current]:bg-accent aria-[current]:text-white";
const row = "-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0";

/** On a phone the row of reports is wider than the screen, so bring the open one into view */
const show = (el: HTMLAnchorElement | null) => {
  const box = el?.parentElement;
  if (box) box.scrollLeft = el.offsetLeft - box.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
};
/** Which report, and for when. All of it is in the address, so a report can be bookmarked or sent to a colleague. */
export function Controls({ tab, tabs, range, today, csv }: { tab: string; tabs: [string, string][]; range: { key: string; from: string; to: string }; today: string; csv: boolean }) {
  const path = usePathname(), when = range.key === "custom" ? `range=custom&from=${range.from}&to=${range.to}` : `range=${range.key}`;
  const [own, setOwn] = useState(range.key === "custom"), [v, setV] = useState({ from: range.from, to: range.to });
  const router = useRouter();
  return (
    <div className="mb-7 grid gap-4 print:hidden">
      <nav aria-label="Reports" className={`${row} border-b border-line !gap-6 md:!flex-nowrap md:overflow-x-auto`}>
        {tabs.map(([id, label]) => <Link key={id} ref={tab === id ? show : undefined} href={`${path}?tab=${id}&${when}`} scroll={false} aria-current={tab === id ? "page" : undefined} className="relative flex min-h-11 shrink-0 items-center font-display font-bold text-muted transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-[3px] after:origin-left after:scale-x-0 after:rounded-[1px] after:bg-accent after:transition-transform hover:text-foreground aria-[current]:text-foreground aria-[current]:after:scale-x-100">{label}</Link>)}
      </nav>
      {tab !== "links" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Time" className={`${row} max-md:w-[calc(100%+2.5rem)]`}>
            {presets.map(([id, label]) => <Link key={id} href={`${path}?tab=${tab}&range=${id}`} scroll={false} onClick={() => setOwn(false)} aria-current={range.key === id && !own ? "true" : undefined} className={pill}>{label}</Link>)}
            <button type="button" aria-expanded={own} aria-current={own ? "true" : undefined} onClick={() => setOwn(!own)} className={pill}>Pick dates</button>
          </nav>
          <div className="flex gap-2">
            {csv && <a download href={`/admin/reports/csv?tab=${tab}&${when}`} className={`${smallBtn} !min-h-11`}><Download width={16} height={16} />Spreadsheet</a>}
            <button type="button" onClick={() => window.print()} className={`${smallBtn} !min-h-11 max-sm:hidden`}>Print or PDF</button>
          </div>
          {own && (
            <form className="flex w-full flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); router.push(`${path}?tab=${tab}&range=custom&from=${v.from}&to=${v.to}`, { scroll: false }); }}>
              <Text label="From" type="date" required max={today} value={v.from} onChange={(e) => setV({ ...v, from: e.target.value })} className="w-40" />
              <Text label="To" type="date" required max={today} value={v.to} onChange={(e) => setV({ ...v, to: e.target.value })} className="w-40" />
              <button className="btn-brick !min-h-12">Show</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

/** Looks again every minute while the page is open in front of you */
export function Fresh() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && router.refresh(), 60_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}

type Sort = "people" | "views" | "seconds" | "first" | "last" | "sent";
const cols: [Sort, string, string][] = [["people", "People", "People who opened the page"], ["views", "Views", "Times it was opened"], ["seconds", "Time", "Average time on the page"], ["first", "Came in", "Visits that started on this page"], ["last", "Left", "Visits that ended on this page"], ["sent", "Booked", "People who saw this page and sent the booking form that day"]];
export function PageTable({ rows }: { rows: PageRow[] }) {
  const [by, setBy] = useState<Sort>("people"), [all, setAll] = useState(false);
  const sorted = [...rows].sort((a, b) => b[by] - a[by]), shown = all ? sorted : sorted.slice(0, 12);
  if (!rows.length) return <p className="text-muted">No pages were opened in this time.</p>;
  return (
    <>
      <div className="mb-4 md:hidden"><Select label="Most first" value={by} onChange={(e) => setBy(e.target.value as Sort)}>{cols.map(([id, , about]) => <option key={id} value={id}>{about}</option>)}</Select></div>
      <table className="w-full text-left max-md:block">
        <thead className="max-md:sr-only"><tr className="border-b border-line-strong text-sm"><th scope="col" className="py-2 pr-4">Page</th>{cols.map(([id, label, about]) => <th key={id} scope="col" aria-sort={by === id ? "descending" : undefined} className="py-1 pl-3 text-right"><button type="button" title={about} onClick={() => setBy(id)} className={`min-h-10 whitespace-nowrap font-bold ${by === id ? "text-accent-text underline decoration-2 underline-offset-[6px]" : "text-muted hover:text-foreground"}`}>{label}</button></th>)}</tr></thead>
        <tbody className="divide-y divide-line max-md:block">
          {shown.map((p) => (
            <tr key={p.path} className="max-md:grid max-md:grid-cols-3 max-md:gap-x-3 max-md:gap-y-1 max-md:py-4">
              <th scope="row" className="max-w-72 py-3 pr-4 font-semibold max-md:col-span-3 max-md:max-w-none max-md:py-0"><a href={p.path} target="_blank" rel="noopener" className="block truncate hover:underline" title={p.path}>{p.name}</a>{p.was > 0 && <span className="font-normal"><Change now={p.people} was={p.was} up="plain" /></span>}</th>
              {cols.map(([id, label]) => <td key={id} className={`py-3 pl-3 text-right tabular-nums max-md:p-0 max-md:text-left ${by === id ? "font-bold" : ""}`}><span aria-hidden="true" className="block text-xs font-normal text-muted md:hidden">{label}</span>{id === "seconds" ? (p.seconds ? say(p.seconds, "time") : "") : p[id].toLocaleString("en-IN")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > 12 && <button type="button" onClick={() => setAll(!all)} className="mt-3 min-h-10 text-sm font-bold text-accent-text underline underline-offset-4 hover:no-underline print:hidden">{all ? "Show fewer" : `Show all ${rows.length} pages`}</button>}
    </>
  );
}

export function Goal({ goal, month, pace, left, name }: { goal: number; month: number; pace: number; left: number; name: string }) {
  const [edit, setEdit] = useState(false), [v, setV] = useState(goal ? String(goal) : ""), [busy, run] = useAct();
  const part = goal ? Math.min(1, month / goal) : 0;
  return (
    <Panel title={`Goal for ${name}`} i={2} right={!edit && <button type="button" onClick={() => setEdit(true)} className={`${smallBtn} print:hidden`}>{goal ? "Change" : "Set a goal"}</button>}>
      {edit ? (
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); run(() => setGoal(Number(v) || 0), "Goal saved", () => setEdit(false)); }}>
          <Text label="Money in each month (₹)" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, "").slice(0, 9))} hint="Leave empty for no goal." className="w-56" />
          <button disabled={busy} className="btn-brick mb-7 !min-h-12">Save</button>
        </form>
      ) : goal ? (
        <>
          <p className="font-display text-3xl font-extrabold tracking-tight">{rupee(month)} <span className="text-base font-bold text-muted">of {rupee(goal)}</span></p>
          <div role="meter" aria-label="Goal" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(month, goal)} aria-valuetext={`${Math.round(part * 100)}%`} className="mt-4 h-3 overflow-hidden rounded-[3px] bg-accent/15"><i className="adm-bar-in block h-full bg-accent" style={{ width: `${part * 100}%` }} /></div>
          <p className="mt-3 text-muted">{month >= goal ? "You reached it." : left === 0 ? "This is the last day of the month." : `${left} ${left === 1 ? "day" : "days"} left. At this pace the month ends at about ${rupee(pace)}.`}</p>
        </>
      ) : <p className="text-muted">{rupee(month)} so far. Set a goal to see how far along you are.</p>}
    </Panel>
  );
}

export type Made = { id: string; page: string; src: string; tag: string; people: number; sent: number };
const addressOf = (base: string, l: { page: string; src: string; tag: string }) => `${base}${l.page === "/" ? "/" : l.page}?utm_source=${l.src}${l.tag ? `&utm_campaign=${l.tag}` : ""}`;
const copy = (t: string) => navigator.clipboard.writeText(t).then(() => toast("Link copied"), () => toast("Could not copy. Select the link instead.", true));
/** Links that say where they were posted, so Reports can tell one post from another */
export function Links({ base, pages, made }: { base: string; pages: [string, string][]; made: Made[] }) {
  const [v, setV] = useState({ page: "/book-consultation", src: "instagram", tag: "" }), [busy, run] = useAct();
  const tag = slug(v.tag), link = addressOf(base, { ...v, tag });
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.35fr]">
      <Panel title="Make a link">
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); run(() => addLink({ ...v, tag }), "Link saved and copied", () => { void navigator.clipboard?.writeText(link).catch(() => {}); setV({ ...v, tag: "" }); }); }}>
          <Select label="Which page should it open?" value={v.page} onChange={(e) => setV({ ...v, page: e.target.value })}>{pages.map(([p, n]) => <option key={p} value={p}>{n}</option>)}</Select>
          <Select label="Where will you post it?" value={v.src} onChange={(e) => setV({ ...v, src: e.target.value })}>{pickSources.filter((s) => s !== "friend").map((s) => <option key={s} value={s}>{sourceName(s)}</option>)}</Select>
          <Text label="A name for this post" required maxLength={40} placeholder="bio, diwali offer, reel 12" value={v.tag} onChange={(e) => setV({ ...v, tag: e.target.value })} hint="English letters and numbers. Visitors can see it in the address." />
          <p className="rounded-[3px] bg-foreground/[0.05] p-3.5 text-sm [overflow-wrap:anywhere]">{link}</p>
          <button disabled={busy || !tag} className="btn-brick !min-h-12 disabled:opacity-50">Save and copy</button>
        </form>
      </Panel>
      <Panel title="Your links" i={1}>
        {made.length ? (
          <ul className="-my-4 divide-y divide-line">
            {made.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-4">
                <span className="min-w-0"><span className="block font-bold [overflow-wrap:anywhere]">{sourceName(l.src)}, {l.tag}</span><span className="block text-sm text-muted">{pages.find(([p]) => p === l.page)?.[1] ?? l.page}</span></span>
                <span className="flex flex-wrap items-center gap-x-5 gap-y-2"><span className="text-sm tabular-nums"><strong>{l.people.toLocaleString("en-IN")}</strong> {l.people === 1 ? "visitor" : "visitors"}, <strong>{l.sent}</strong> booked</span><span className="flex gap-2"><button type="button" onClick={() => void copy(addressOf(base, l))} className={smallBtn}><Copy width={15} height={15} />Copy</button><Sure ask="The link keeps working wherever you posted it, and its visitors are still counted. It only leaves this list." yes="Remove it" onYes={() => run(() => dropLink(l.id), "Removed")}>Remove</Sure></span></span>
              </li>
            ))}
          </ul>
        ) : <Empty>Make one link for each place you post, such as your Instagram bio and each reel. You will see here how many people each one brings, and how many of them book.</Empty>}
      </Panel>
    </div>
  );
}
