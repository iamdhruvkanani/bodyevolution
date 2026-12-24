import type { Client, Thread } from "@/admin/types";
import { indiaDate } from "@/lib/slots";
import { log } from "@/server/auth";
import { allBookings, allClients, allOrders } from "@/server/business";
import { door, fileReply } from "@/server/door";
import type { Account, Track } from "@/server/clients";
import { store } from "@/server/store";

/** A value that starts with = + - @ would run as a formula in Excel, so it gets a quote in front */
const cell = (v: string | number) => {
  const s = typeof v === "number" ? String(v) : /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (rows: (string | number)[][]) => `\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams, what = q.get("what");
  const today = () => indiaDate(Date.now());
  if (what === "orders") {
    const me = await door("money");
    if (me instanceof Response) return me;
    await log(me.name, "Downloaded the orders");
    return fileReply(csv([["Order", "Date", "Client", "Items", "Total", "Paid by", "Status", "Note"], ...(await allOrders()).map((o) => [o.number, indiaDate(o.at), o.name, o.items.map((i) => i.name).join("; "), o.total, o.method, o.state, o.note])]), `orders-${today()}.csv`, "text/csv");
  }
  const me = await door("business");
  if (me instanceof Response) return me;
  if (what === "clients") {
    await log(me.name, "Downloaded the client list");
    return fileReply(csv([["Name", "Mobile", "Email", "City", "Goal", "Status", "Since"], ...(await allClients()).map((c) => [c.name, c.mobile, c.email, c.city, c.goal, c.state, indiaDate(c.createdAt)])]), `clients-${today()}.csv`, "text/csv");
  }
  const c = what === "client" ? await store.get<Client>("client", q.get("id") ?? "") : undefined;
  if (!c) return new Response("Not found", { status: 404 });
  // Everything held about one person, for when they ask for it
  const [bookings, orders, messages] = await Promise.all([allBookings(), allOrders(), store.get<Thread>("thread", c.id)]);
  const [progress, account] = await Promise.all([store.get<Track>("track", c.id), c.account ? store.get<Account>("account", c.account) : undefined]);
  await log(me.name, `Downloaded ${c.name}'s details`);
  return fileReply(JSON.stringify({ details: c, bookings: bookings.filter((b) => b.client === c.id), orders: orders.filter((o) => o.client === c.id), messages: messages?.items ?? [], progress: progress ?? null, signIn: account ? { email: account.email, google: !!account.google, since: new Date(account.createdAt).toISOString(), lastSeen: new Date(account.seen).toISOString(), agreed: new Date(account.agreedAt).toISOString() } : null }, null, 2), `client-details-${today()}.json`, "application/json");
}
