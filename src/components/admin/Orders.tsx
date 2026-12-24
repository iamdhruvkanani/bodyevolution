/** @jsxImportSource react */
"use client";

import Link from "next/link";
import { useState } from "react";
import { orderStates, payMethods, rupee, type OrderItem, type OrderState } from "@/admin/types";
import { Dialog, Empty, inputCls, Pills, Select, smallBtn, stateTone, Tag, Text, Toggle, useAct, useAsked } from "@/components/admin/kit";
import { Close, Download, Plus } from "@/components/ui/Icons";
import { addOrder, setOrderState } from "@/server/actions/business";

export type Line = { id: string; number: string; when: string; client: string; name: string; what: string; total: number; method: string; state: OrderState; note: string; sample: boolean };

export function OrderList({ rows, clients, goods, today, start, look = "" }: { /** Opened from search */ look?: string; rows: Line[]; clients: { id: string; name: string }[]; goods: OrderItem[]; today: string; start: string }) {
  const [view, setView] = useState<"all" | OrderState>("all");
  const [asked, setAsked] = useAsked(), [forOne, setForOne] = useState(!!start), adding = asked || forOne;
  const setAdding = (v: boolean) => { setAsked(v); if (!v) setForOne(false); };
  const [open, setOpen] = useState<Line | null>(rows.find((r) => r.id === look) ?? null);
  const [busy, run] = useAct();
  const shown = rows.filter((r) => view === "all" || r.state === view);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Pills label="Which orders" value={view} onChange={setView} options={[["all", "All", rows.length], ...(Object.entries(orderStates) as [OrderState, string][]).map(([k, l]) => [k, l, rows.filter((r) => r.state === k).length] as [OrderState, string, number])]} />
        <div className="flex gap-2"><a download href="/admin/export?what=orders" className={`${smallBtn} !min-h-11`}><Download width={16} height={16} />Spreadsheet</a><button type="button" onClick={() => setAdding(true)} className="btn-brick"><Plus width={17} height={17} />Add order</button></div>
      </div>
      {shown.length === 0 ? <Empty>{rows.length ? "No orders like that." : "Deposits and sales you record appear here. Card and UPI payments on the website will too, once Razorpay is connected."}</Empty> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
          {shown.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => setOpen(r)} className="flex min-h-18 w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-foreground/[0.04] md:px-6">
                <span className="min-w-0 flex-1"><span className="block truncate font-bold">{r.what}</span><span className="block truncate text-sm text-muted">{r.name}, {r.when}</span></span>
                {r.sample && <span className="max-md:hidden"><Tag>Sample</Tag></span>}
                <span className="hidden w-24 text-sm tabular-nums text-muted md:block">{r.number}</span>
                <span className="flex shrink-0 flex-col items-end gap-1 md:w-48 md:flex-row md:items-center md:justify-end md:gap-4"><strong className="font-display tabular-nums">{rupee(r.total)}</strong><Tag tone={stateTone(r.state)}>{orderStates[r.state]}</Tag></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding && <AddOrder clients={clients} goods={goods} today={today} start={start} onClose={() => setAdding(false)} />}
      {open && (
        <Dialog title={open.number} onClose={() => setOpen(null)}>
          <p className="font-display text-3xl font-extrabold tabular-nums">{rupee(open.total)}</p>
          <p className="mt-2">{open.what}</p>
          <p className="mt-1 text-muted">{open.client ? <Link href={`/admin/clients/${open.client}`} className="font-semibold text-accent-text underline underline-offset-4">{open.name}</Link> : open.name}, {open.when}, {open.method}</p>
          {open.note && <p className="mt-3 rounded-[3px] bg-foreground/[0.05] p-3 text-sm">{open.note}</p>}
          <p className="mb-2 mt-6 text-sm font-bold">Mark as</p>
          <div className="flex flex-wrap gap-2">{(Object.entries(orderStates) as [OrderState, string][]).map(([k, l]) => <button key={k} type="button" disabled={busy || k === open.state} onClick={() => run(() => setOrderState(open.id, k), `Marked as ${l.toLowerCase()}`, () => setOpen(null))} className={smallBtn}>{l}</button>)}</div>
          <p className="mt-4 text-sm text-muted">Marking as refunded only keeps the record. Send the money back yourself.</p>
        </Dialog>
      )}
    </>
  );
}

function AddOrder({ clients, goods, today, start, onClose }: { clients: { id: string; name: string }[]; goods: OrderItem[]; today: string; start: string; onClose: () => void }) {
  const [busy, run] = useAct();
  const [client, setClient] = useState(start);
  const [items, setItems] = useState<(Omit<OrderItem, "price"> & { price: string })[]>([]);
  const [v, setV] = useState({ method: "UPI", date: today, note: "", waiting: false });
  const total = items.reduce((n, i) => n + (Number(i.price) || 0), 0);
  const put = (i: number, x: Partial<(typeof items)[number]>) => setItems(items.map((it, k) => (k === i ? { ...it, ...x } : it)));
  return (
    <Dialog title="Add an order" onClose={onClose}>
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); run(() => addOrder({ client, items: items.map((i) => ({ ...i, price: Number(i.price) })), method: v.method, state: v.waiting ? "waiting" : "paid", date: v.date, note: v.note }), "Order added", onClose); }}>
        <Select label="Client" required value={client} onChange={(e) => setClient(e.target.value)} hint={clients.length ? undefined : "Add the client first, under Clients."} className="sm:col-span-2"><option value="">Choose</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select>
        <Select label="What they bought" value="" onChange={(e) => { const g = e.target.value === "other" ? { kind: "other" as const, ref: "", name: "", price: 0 } : goods[Number(e.target.value)]; if (g) setItems([...items, { ...g, price: g.price ? String(g.price) : "" }]); }} className="sm:col-span-2"><option value="">Add an item</option>{goods.map((g, i) => <option key={i} value={i}>{g.name}, {rupee(g.price)}</option>)}<option value="other">Something else</option></Select>
        {items.length > 0 && <ul className="grid gap-2 sm:col-span-2">{items.map((it, i) => <li key={i} className="flex items-center gap-2">{it.kind === "other" ? <input aria-label="Item name" required placeholder="What is it?" value={it.name} onChange={(e) => put(i, { name: e.target.value })} className={inputCls} /> : <span className="min-w-0 flex-1 font-semibold">{it.name}</span>}<span className="flex w-32 shrink-0 items-center gap-1.5 font-semibold">₹<input aria-label={`Price of ${it.name || "item"}`} required inputMode="numeric" value={it.price} onChange={(e) => put(i, { price: e.target.value.replace(/\D/g, "") })} className={inputCls} /></span><button type="button" aria-label={`Remove ${it.name || "item"}`} onClick={() => setItems(items.filter((_, k) => k !== i))} className="grid size-10 shrink-0 place-items-center text-muted hover:text-accent-text"><Close width={16} height={16} /></button></li>)}</ul>}
        <Select label="Paid by" value={v.method} onChange={(e) => setV({ ...v, method: e.target.value })}>{payMethods.map((m) => <option key={m}>{m}</option>)}</Select>
        <Text label="Date" type="date" max={today} required value={v.date} onChange={(e) => setV({ ...v, date: e.target.value })} />
        <Text label="Note" value={v.note} maxLength={500} onChange={(e) => setV({ ...v, note: e.target.value })} className="sm:col-span-2" />
        <div className="sm:col-span-2"><Toggle label="Not paid yet" on={v.waiting} onChange={(waiting) => setV({ ...v, waiting })} /></div>
        <button disabled={busy || !items.length} className="btn-brick mt-2 !min-h-12 disabled:opacity-50 sm:col-span-2">{busy ? "Adding" : `Add order, ${rupee(total)}`}</button>
      </form>
    </Dialog>
  );
}
