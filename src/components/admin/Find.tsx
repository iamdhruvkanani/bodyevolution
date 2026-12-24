/** @jsxImportSource react */
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { best, places, score, type Found, type Group } from "@/admin/find";
import { Tag } from "@/components/admin/kit";
import { Close, Search } from "@/components/ui/Icons";

type Area = "business" | "money" | "site" | "settings";
const noChange = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** The search button in the top bar, and the window it opens. Also Ctrl K, ⌘K or / from anywhere. */
export function Find({ areas }: { areas: Area[] }) {
  const [open, setOpen] = useState(false), mac = useSyncExternalStore(noChange, isMac, () => false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName));
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey) || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey)) {
        // Another open window comes first
        if (document.querySelector("dialog[open]:not([data-find])")) return;
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <button type="button" aria-label="Search the admin" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onClick={() => setOpen(true)} className="flex min-h-11 items-center gap-3 rounded-[3px] text-muted transition-colors hover:text-foreground max-lg:size-11 max-lg:justify-center lg:w-80 lg:border lg:border-line-strong lg:bg-card lg:px-4 lg:hover:border-accent">
        <Search width={20} height={20} className="shrink-0 lg:size-[1.125rem]" /><span className="hidden flex-1 text-left text-sm font-semibold lg:block">Search</span><kbd className="hidden rounded-[3px] border border-line px-1.5 py-0.5 font-sans text-xs font-semibold lg:block">{mac ? "⌘ K" : "Ctrl K"}</kbd>
      </button>
      {open && <FindBox areas={areas} onClose={() => setOpen(false)} />}
    </>
  );
}

function FindBox({ areas, onClose }: { areas: Area[]; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), list = useRef<HTMLDivElement>(null), router = useRouter(), id = useId();
  const [q, setQ] = useState(""), [got, setGot] = useState<{ q: string; groups: Group[]; problem?: string }>({ q: "", groups: [] }), [at, setAt] = useState(0);
  const find = q.trim();
  useEffect(() => {
    const el = box.current;
    if (el && !el.open) el.showModal();
    return () => el?.close();
  }, []);
  useEffect(() => {
    if (find.length < 2) return;
    const stop = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch("/admin/find", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: find }), signal: stop.signal });
        const j = (await r.json()) as { groups?: Group[]; error?: string };
        setGot({ q: find, groups: j.groups ?? [], problem: j.error });
      } catch { if (!stop.signal.aborted) setGot({ q: find, groups: [], problem: "Search did not answer. Check your connection." }); }
    }, 140);
    return () => { clearTimeout(t); stop.abort(); };
  }, [find]);

  const may = places.filter((p) => !p.area || areas.includes(p.area)).map((p): Found & { words?: string } => ({ ...p, id: p.href }));
  const here = find ? best(may, (p) => score(find, p.title, `${p.about} ${p.words ?? ""}`), 6) : may.filter((p) => p.about === "Page" || p.title.startsWith("Add "));
  // While the next answer is on its way the last one stays, so nothing jumps
  const groups: Group[] = [...(find.length > 1 ? got.groups : []), { name: find ? "Go to" : "Often used", rows: here }].filter((g) => g.rows.length);
  // Someone who types a page's name wants the page first
  if (find && here[0] && score(find, here[0].title) >= 6) groups.unshift(groups.pop()!);
  const flat = groups.flatMap((g) => g.rows), now = Math.min(at, flat.length - 1), waiting = find.length > 1 && got.q !== find;
  const go = (f?: Found) => {
    if (!f) return;
    box.current?.close();
    if (f.href.startsWith("/admin")) {
      router.push(f.href);
      if (f.href.endsWith("#tasks")) setTimeout(() => document.getElementById("new-task")?.focus(), 700);
    } else window.open(f.href, "_blank", "noopener");
  };
  const move = (n: number) => {
    const to = (now + n + flat.length) % flat.length;
    setAt(to);
    list.current?.querySelector(`[data-n="${to}"]`)?.scrollIntoView({ block: "nearest" });
  };
  let n = -1;
  return (
    <dialog ref={box} data-find aria-label="Search the admin" onClose={() => !box.current?.open && onClose()} onClick={(e) => e.target === box.current && box.current?.close()} className="adm-dialog m-0 h-dvh max-h-none w-full max-w-none bg-background p-0 text-foreground backdrop:bg-[#071c37]/60 md:mx-auto md:mt-[12vh] md:h-auto md:max-h-[72vh] md:max-w-2xl md:rounded-2xl md:border md:border-line md:shadow-card">
      <div className="flex h-full flex-col md:max-h-[72vh]">
        <div className="flex items-center gap-3 border-b-2 border-accent px-4 md:px-6">
          <Search width={20} height={20} className="shrink-0 text-muted" />
          <input
            autoFocus type="text" role="combobox" aria-expanded="true" aria-controls={`${id}-l`} aria-activedescendant={flat[now] ? `${id}-${now}` : undefined} aria-autocomplete="list" aria-label="Search" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" maxLength={100}
            placeholder="Client, number, order, page" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (flat.length) move(e.key === "ArrowDown" ? 1 : -1); }
              else if (e.key === "Enter") { e.preventDefault(); if (!waiting || flat[now]) go(flat[now]); }
            }}
            className="h-16 min-w-0 flex-1 bg-transparent text-lg !outline-none placeholder:text-muted"
          />
          <button type="button" aria-label="Close" onClick={() => box.current?.close()} className="-mr-2 grid size-11 shrink-0 place-items-center text-muted hover:text-foreground"><Close width={20} height={20} /></button>
        </div>
        <div ref={list} id={`${id}-l`} role="listbox" aria-label="Results" className="flex-1 overflow-y-auto overscroll-contain p-2 md:p-3">
          {groups.map((g) => (
            <div key={g.name} role="group" aria-label={g.name} className="pb-2">
              <p aria-hidden="true" className="px-3 pb-1 pt-3 text-sm font-semibold text-muted">{g.name}</p>
              {g.rows.map((f) => {
                const k = ++n;
                return (
                  <div key={f.id} role="option" id={`${id}-${k}`} data-n={k} aria-selected={k === now} onPointerMove={() => k !== now && setAt(k)} onClick={() => go(f)} className={`flex min-h-13 cursor-pointer items-center gap-4 rounded-[3px] px-3 py-2 ${k === now ? "bg-foreground/[0.08]" : ""}`}>
                    <i aria-hidden="true" className={`h-7 w-1 shrink-0 rounded-[1px] ${k === now ? "bg-accent" : ""}`} />
                    <span className="min-w-0 flex-1"><span className="block truncate font-bold">{f.title}</span>{f.about && f.about !== "Page" && <span className="block truncate text-sm text-muted">{f.about}</span>}</span>
                    {f.tag && <Tag>{f.tag}</Tag>}
                  </div>
                );
              })}
            </div>
          ))}
          {!flat.length && !waiting && <p className="px-3 py-8 text-center text-muted">{got.problem ?? `Nothing found for “${find}”.`}</p>}
        </div>
        <p role="status" className="sr-only">{find && !waiting ? `${flat.length} ${flat.length === 1 ? "result" : "results"}` : ""}</p>
        <p aria-hidden="true" className="hidden gap-5 border-t border-line px-6 py-3 text-xs font-semibold text-muted md:flex"><span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span></p>
      </div>
    </dialog>
  );
}
