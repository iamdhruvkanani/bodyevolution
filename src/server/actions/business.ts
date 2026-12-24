"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { bookingStates, clientStates, orderStates, payMethods, type Booking, type BookingState, type Client, type ClientState, type Order, type OrderItem, type OrderState, type Result, type Task, type Thread } from "@/admin/types";
import { slug } from "@/admin/figures";
import { consultation } from "@/content/booking";
import { isEmail, isMobile, mobileDigits } from "@/lib/booking";
import { act, moment, Oops, text } from "@/server/act";
import { log, newId, type Me } from "@/server/auth";
import { allBookings, allOrders, catalogue, clientFor, depositItem, emptyClient, freeSlot, holdSlot, makeOrder } from "@/server/business";
import { removeAccount } from "@/server/clients";
import { mailOn } from "@/server/mail";
import { coachWrote, emailReminder, tellAboutCall } from "@/server/notify";
import { dropReviewsOf } from "@/server/reviews";
import { store } from "@/server/store";

/** Saves a line in the activity list and, when a call changed, emails the client. Gives back what to say on screen. */
async function told(me: Me, what: string, id: string, said: string) {
  await log(me.name, what);
  const note = await tellAboutCall(id, said);
  refresh();
  return note ? { note } : undefined;
}
const done = (me: Me, what: string) => log(me.name, what).then(() => refresh());
const day = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
async function editBooking(id: string, fn: (b: Booking) => Booking) {
  const b = await store.change<Booking>("booking", String(id), (o) => (o ? fn(o) : undefined));
  if (!b) throw new Oops("This booking no longer exists.");
  return b;
}
async function editClient(id: string, fn: (c: Client) => Client) {
  const c = await store.change<Client>("client", String(id), (o) => (o ? fn(o) : undefined));
  if (!c) throw new Oops("This client no longer exists.");
  return c;
}
function person(v: { name?: string; email?: string; mobile?: string }) {
  const name = text(v.name, 80), email = text(v.email, 120).toLowerCase(), mobile = text(v.mobile, 20);
  if (!name) throw new Oops("Enter a name.");
  if (email && !isEmail(email)) throw new Oops("Enter a valid email address.");
  if (mobile && !isMobile(mobile)) throw new Oops("Enter a 10-digit Indian mobile number.");
  return { name, email, mobile: mobileDigits(mobile) };
}

/* ------------------------------------------------------------- bookings */
export async function addBooking(v: { client?: string; name?: string; email?: string; mobile?: string; date: string; time: string; paid: boolean; method: string; notes?: string; remind?: boolean }): Promise<Result> {
  return act("business", async (me) => {
    const slot = moment(v.date, v.time);
    const c = v.client ? await store.get<Client>("client", String(v.client)) : await clientFor(person(v));
    if (!c) throw new Oops("Pick a client.");
    const id = newId();
    if (!(await holdSlot(slot, id))) throw new Oops("You already have a call at that time.");
    const deposit = consultation.deposit;
    const order = v.paid === true ? await makeOrder({ at: Date.now(), client: c.id, name: c.name, items: [depositItem(deposit)], total: deposit, method: payMethods.includes(v.method) ? v.method : "UPI", state: "paid", note: "" }) : null;
    await store.put<Booking>("booking", id, { id, createdAt: Date.now(), client: c.id, name: c.name, email: c.email, mobile: c.mobile, slot, wish: "", state: order ? "confirmed" : "waiting", deposit, paid: !!order, order: order?.id ?? "", meet: "", remind: v.remind === true && c.email ? ["email"] : [], sent: [], answers: {}, notes: text(v.notes, 8000), from: "admin" });
    await done(me, `Added a call with ${c.name}`);
    return { id };
  });
}

export async function setBookingState(id: string, state: BookingState): Promise<Result> {
  return act("business", async (me) => {
    if (!Object.hasOwn(bookingStates, state)) throw new Oops("Pick a status.");
    const now = await store.get<Booking>("booking", String(id));
    if (!now) throw new Oops("This booking no longer exists.");
    const off = state === "cancelled";
    if (now.state === "cancelled" && !off && now.slot && !(await holdSlot(now.slot, now.id))) throw new Oops("Someone else has that time now. Move this booking first.");
    if (off) await freeSlot(now.slot, now.id);
    // Cancelled: if it opens again later, the client gets the details afresh
    await editBooking(id, (b) => ({ ...b, state, ...(b.state === "cancelled" && !off && { sent: [], mailed: { received: b.mailed?.received } }) }));
    if (state === "done") await store.change<Client>("client", now.client, (c) => (c && c.state === "lead" ? { ...c, state: "active" } : undefined));
    return told(me, `Marked ${now.name}'s call as ${bookingStates[state].toLowerCase()}`, now.id, off ? "Call cancelled" : "Saved");
  });
}

export async function moveBooking(id: string, date: string, time: string): Promise<Result> {
  return act("business", async (me) => {
    const slot = moment(date, time);
    const old = await store.get<Booking>("booking", String(id));
    if (!old) throw new Oops("This booking no longer exists.");
    if (old.slot === slot) return;
    if (!(await holdSlot(slot, old.id))) throw new Oops("You already have a call at that time.");
    await freeSlot(old.slot, old.id);
    // The reminders carry the time, so they need to go out again
    await editBooking(id, (b) => ({ ...b, slot, sent: [], state: b.state === "missed" || b.state === "cancelled" ? (b.paid ? "confirmed" : "waiting") : b.state }));
    return told(me, `Moved ${old.name}'s call`, old.id, "Time changed");
  });
}

export async function saveBooking(id: string, v: { meet?: string; notes?: string }): Promise<Result> {
  return act("business", async (me) => {
    const meet = v.meet === undefined ? undefined : text(v.meet, 300);
    if (meet && !/^https:\/\/[^\s]+$/.test(meet)) throw new Oops("Paste the full link, starting with https://");
    const b = await editBooking(id, (o) => ({ ...o, ...(meet !== undefined && { meet, ...(meet !== o.meet && o.mailed?.booked && { sent: o.sent.filter((s) => s !== "booked") }) }), ...(v.notes !== undefined && { notes: text(v.notes, 8000) }) }));
    if (meet === undefined) return done(me, `Wrote notes for ${b.name}`);
    return told(me, `Set the call link for ${b.name}`, b.id, "Link saved");
  });
}

export async function takeDeposit(id: string, method: string): Promise<Result> {
  return act("business", async (me) => {
    const b = await store.get<Booking>("booking", String(id));
    if (!b) throw new Oops("This booking no longer exists.");
    if (b.paid) throw new Oops("The deposit is already marked as paid.");
    // Marked first, so pressing twice cannot record it twice
    let first = false;
    await editBooking(id, (o) => ((first = !o.paid), { ...o, paid: true, state: o.state === "waiting" ? "confirmed" : o.state }));
    if (!first) return;
    const order = await makeOrder({ at: Date.now(), client: b.client, name: b.name, items: [depositItem(b.deposit)], total: b.deposit, method: payMethods.includes(method) ? method : "UPI", state: "paid", note: "", ...(b.sample && { sample: true }) });
    await editBooking(id, (o) => ({ ...o, order: order.id }));
    return told(me, `Marked ${b.name}'s deposit as paid`, b.id, "Deposit recorded");
  });
}

export async function reminderSent(id: string, reminder: string): Promise<Result> {
  return act("business", async () => {
    await editBooking(id, (b) => ({ ...b, sent: b.sent.includes(reminder) ? b.sent.filter((s) => s !== reminder) : [...b.sent, text(reminder, 40)] }));
    refresh();
  });
}

/** Sends one reminder by email now */
export async function mailReminder(id: string, reminder: string): Promise<Result> {
  return act("business", async () => {
    if (!mailOn()) throw new Oops("Email is not set up yet.");
    const r = await emailReminder(String(id), String(reminder));
    if (!r) throw new Oops("This call needs a time, a Meet link and an email address first.");
    if (!r.ok) throw new Oops(r.problem ?? "The email did not go.");
    refresh();
  });
}

export async function deleteBooking(id: string): Promise<Result> {
  return act("business", async (me) => {
    const b = await store.get<Booking>("booking", String(id));
    if (!b) return;
    await freeSlot(b.slot, b.id);
    await store.remove("booking", b.id);
    await done(me, `Deleted ${b.name}'s booking and its answers`);
  });
}

/* -------------------------------------------------------------- clients */
export async function saveClient(id: string | null, v: { name?: string; email?: string; mobile?: string; city?: string; goal?: string; state?: string; followUp?: string; source?: string }): Promise<Result> {
  return act("business", async (me) => {
    const next = { source: slug(v.source) || undefined, ...person(v), city: text(v.city, 60), goal: text(v.goal, 120), state: (Object.hasOwn(clientStates, String(v.state)) ? v.state : "lead") as ClientState, followUp: day(v.followUp) };
    if (id) {
      await editClient(id, (c) => ({ ...c, ...next }));
      // Their name and number on open bookings follow
      for (const b of (await allBookings()).filter((x) => x.client === id)) await editBooking(b.id, (o) => ({ ...o, name: next.name, email: next.email, mobile: next.mobile }));
      await done(me, `Changed ${next.name}'s details`);
      return { id };
    }
    const c = emptyClient(next);
    await store.put("client", c.id, c);
    await done(me, `Added ${c.name}`);
    return { id: c.id };
  });
}
export async function setFollowUp(id: string, date: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await editClient(id, (o) => ({ ...o, followUp: day(date) }));
    await done(me, day(date) ? `Set a follow-up for ${c.name}` : `Followed up with ${c.name}`);
  });
}
export async function savePlan(id: string, food: string, training: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await editClient(id, (o) => ({ ...o, plan: { food: text(food, 12000), training: text(training, 12000), at: Date.now() } }));
    await done(me, `Wrote ${c.name}'s plan`);
  });
}
export async function addNote(id: string, note: string): Promise<Result> {
  return act("business", async (me) => {
    const t = text(note, 6000);
    if (!t) throw new Oops("Write something first.");
    const c = await editClient(id, (o) => ({ ...o, notes: [{ at: Date.now(), by: me.name, text: t }, ...o.notes].slice(0, 500) }));
    await done(me, `Wrote a note about ${c.name}`);
  });
}
export async function removeNote(id: string, at: number): Promise<Result> {
  return act("business", async (me) => {
    const c = await editClient(id, (o) => ({ ...o, notes: o.notes.filter((n) => n.at !== at) }));
    await done(me, `Removed a note about ${c.name}`);
  });
}
export async function addWeight(id: string, date: string, kg: number): Promise<Result> {
  return act("business", async (me) => {
    const d = day(date), k = Math.round(Number(kg) * 10) / 10;
    if (!d) throw new Oops("Pick a date.");
    if (!(k >= 20 && k <= 350)) throw new Oops("Enter a weight from 20 to 350 kg.");
    const c = await editClient(id, (o) => ({ ...o, weights: [...o.weights.filter((w) => w.d !== d), { d, kg: k }].sort((a, b) => a.d.localeCompare(b.d)) }));
    await done(me, `Logged ${c.name}'s weight`);
  });
}
export async function removeWeight(id: string, date: string): Promise<Result> {
  return act("business", async () => {
    await editClient(id, (o) => ({ ...o, weights: o.weights.filter((w) => w.d !== date) }));
    refresh();
  });
}
/** Removes a person's details for good. Payment records stay for your accounts, without the name. */
export async function deleteClient(id: string): Promise<Result> {
  return act("business", async (me) => {
    for (const b of (await allBookings()).filter((x) => x.client === id)) {
      await freeSlot(b.slot, b.id);
      await store.remove("booking", b.id);
    }
    for (const o of (await allOrders()).filter((x) => x.client === id)) await store.put<Order>("order", o.id, { ...o, client: "", name: "Removed client", note: "" });
    const c = await store.get<Client>("client", String(id));
    if (c?.account) await removeAccount(c.account);
    for (const t of (await store.all<Task>("task")).filter((x) => x.client === id)) await store.remove("task", t.id);
    for (const k of ["thread", "track", "invite"] as const) await store.remove(k, String(id));
    await dropReviewsOf(String(id));
    await store.remove("client", String(id));
    await done(me, "Deleted a client and their details");
  });
}

/* ------------------------------------------------------------- messages */
export async function writeMessage(client: string, message: string, from: "coach" | "client"): Promise<Result> {
  return act("business", async (me) => {
    const t = text(message, 4000);
    if (!t) throw new Oops("Write something first.");
    const c = await store.get<Client>("client", String(client));
    if (!c) throw new Oops("This client no longer exists.");
    await store.change<Thread>("thread", String(client), (o) => ({ ...(o ?? { client }), items: [...(o?.items ?? []), { at: Date.now(), from: from === "client" ? ("client" as const) : ("coach" as const), text: t, ...(from !== "client" && { by: me.name }), via: c.account ? "Website" : "WhatsApp" }].slice(-2000), unread: from === "client" }));
    if (from !== "client") after(() => coachWrote(c));
    refresh();
  });
}
export async function markRead(client: string, read: boolean): Promise<Result> {
  return act("business", async () => {
    await store.change<Thread>("thread", String(client), (o) => (o ? { ...o, unread: read !== true } : undefined));
    refresh();
  });
}

/* --------------------------------------------------------------- orders */
export async function addOrder(v: { client: string; items: { kind: string; ref: string; name: string; price: number }[]; method: string; state: string; date: string; note: string }): Promise<Result> {
  return act("money", async (me) => {
    const c = await store.get<Client>("client", String(v.client));
    if (!c) throw new Oops("Pick a client.");
    const known = catalogue();
    const items: OrderItem[] = (Array.isArray(v.items) ? v.items : []).slice(0, 30).map((i) => {
      const price = Math.round(Number(i.price));
      if (!(price >= 0 && price <= 1_000_000)) throw new Oops("Check the prices.");
      const k = known.find((x) => x.kind === i.kind && x.ref === i.ref);
      const name = k?.name ?? text(i.name, 120);
      if (!name) throw new Oops("Give every item a name.");
      return { kind: k?.kind ?? "other", ref: k?.ref ?? "", name, price };
    });
    if (!items.length) throw new Oops("Add what they bought.");
    const at = day(v.date) ? Date.parse(`${v.date}T12:00:00+05:30`) : Date.now();
    const o = await makeOrder({ at, client: c.id, name: c.name, items, total: items.reduce((n, i) => n + i.price, 0), method: payMethods.includes(v.method) ? v.method : "UPI", state: v.state === "waiting" ? "waiting" : "paid", note: text(v.note, 500) });
    if (c.state === "lead" && o.state === "paid") await editClient(c.id, (x) => ({ ...x, state: "active" }));
    await done(me, `Added order ${o.number} for ${c.name}`);
    return { id: o.id };
  });
}
export async function setOrderState(id: string, state: OrderState): Promise<Result> {
  return act("money", async (me) => {
    if (!Object.hasOwn(orderStates, state)) throw new Oops("Pick a status.");
    const o = await store.change<Order>("order", String(id), (x) => (x ? { ...x, state } : undefined));
    if (!o) throw new Oops("This order no longer exists.");
    for (const b of (await allBookings()).filter((x) => x.order === o.id)) await editBooking(b.id, (x) => ({ ...x, paid: state === "paid" }));
    await done(me, `Marked order ${o.number} as ${orderStates[state].toLowerCase()}`);
  });
}
