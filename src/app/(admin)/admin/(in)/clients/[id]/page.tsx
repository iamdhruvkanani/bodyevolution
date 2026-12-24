/** @jsxImportSource react */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bookingStates, orderStates, reviewStates, rupee, type Client } from "@/admin/types";
import { date, when } from "@/admin/when";
import { ClientProfile } from "@/components/admin/Clients";
import { Head } from "@/components/admin/kit";
import { AskReview } from "@/components/admin/Reviews";
import { Tasks } from "@/components/admin/Today";
import { indiaDate } from "@/lib/slots";
import { can } from "@/server/auth";
import { accessOf, allBookings, allOrders } from "@/server/business";
import type { Account, Track } from "@/server/clients";
import { mailOn } from "@/server/mail";
import { gate } from "@/server/gate";
import { allReviews, askedOn, thingsFor } from "@/server/reviews";
import { store } from "@/server/store";
import { taskList } from "@/server/tasks";

export const metadata: Metadata = { title: "Client" };
const tone = (s: string) => (["confirmed", "paid", "done"].includes(s) ? "good" : s === "waiting" ? "wait" : ["missed", "refunded"].includes(s) ? "bad" : "plain") as "good" | "wait" | "bad" | "plain";

export default gate<{ params: Promise<{ id: string }> }>("business", async (me, { params }) => {
  const c = await store.get<Client>("client", (await params).id);
  if (!c) notFound();
  const now = Date.now(), today = indiaDate(now);
  const [bookings, orders] = await Promise.all([allBookings(), allOrders()]);
  const [account, other, track] = await Promise.all([c.account ? store.get<Account>("account", c.account) : undefined, c.maybe ? store.get<Client>("client", c.maybe) : undefined, store.get<Track>("track", c.id)]);
  const [tasks, things, reviews] = await Promise.all([taskList(me, c.id), thingsFor(c.id), allReviews()]), asked = askedOn(c);
  const mine = orders.filter((o) => o.client === c.id);
  return (
    <>
      <Head title={c.name} back={["/admin/clients", "Clients"]} />
      <ClientProfile key={c.id} c={{
        id: c.id, name: c.name, email: c.email, mobile: c.mobile, city: c.city, goal: c.goal, state: c.state, followUp: c.followUp, source: c.source ?? "", since: date(c.createdAt), today, due: c.followUp && c.followUp <= today ? "Due" : "",
        plan: { food: c.plan.food, training: c.plan.training, at: c.plan.at ? date(c.plan.at) : "" },
        notes: c.notes.map((n) => ({ ...n, when: when(n.at, now) })), weights: c.weights,
        calls: bookings.filter((b) => b.client === c.id).reverse().map((b) => ({ id: b.id, when: when(b.slot, now), state: bookingStates[b.state], tone: tone(b.state) })),
        access: accessOf(mine, now).map((a) => ({ name: a.name, open: a.open, until: a.until ? `${a.open ? "until" : "ended"} ${date(a.until)}` : `since ${date(a.since)}` })),
        mail: mailOn(),
        signIn: account ? { email: account.email, how: [account.pass && "Password", account.google && "Google"].filter(Boolean).join(" and "), seen: when(account.seen, now), since: date(account.createdAt), off: account.off, checked: !!account.proven } : null,
        maybe: other ? { id: other.id, name: other.name, about: [other.mobile && `+91 ${other.mobile}`, other.email].filter(Boolean).join(", "), stuck: !!other.account } : null, sample: !!c.sample,
        did: track ? { workouts: track.done.length, last: track.checkins.at(-1) ?? null } : null,
        orders: can(me, "money") ? mine.map((o) => ({ id: o.id, number: o.number, when: date(o.at), what: o.items.map((i) => i.name).join(", "), total: rupee(o.total), state: orderStates[o.state], tone: tone(o.state) })) : null,
      }}>
        <Tasks {...tasks} about={c.id} />
        <AskReview c={{ id: c.id, name: c.name, mobile: c.mobile, email: account?.email ?? c.email, mail: mailOn(), sample: !!c.sample, can: things.length > 0, asked: asked ? date(`${asked}T12:00:00+05:30`) : "", wrote: reviews.filter((r) => r.client === c.id).map((r) => ({ id: r.id, stars: r.stars, text: r.text, what: r.what, state: reviewStates[r.state] })) }} />
      </ClientProfile>
    </>
  );
});
