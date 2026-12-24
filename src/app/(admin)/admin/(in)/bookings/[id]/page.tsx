/** @jsxImportSource react */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { rupee, type Booking } from "@/admin/types";
import { date, hhmm, time, waLink, when } from "@/admin/when";
import { BookingDetail } from "@/components/admin/Bookings";
import { Head } from "@/components/admin/kit";
import { steps } from "@/content/booking";
import { coach } from "@/content/coach";
import { reminders } from "@/content/reminders";
import { longDay } from "@/i18n/dates";
import { fill } from "@/i18n/translate";
import { readable } from "@/lib/booking";
import { indiaDate, slotEnd } from "@/lib/slots";
import { mailOn, mailSwitches } from "@/server/mail";
import { gate } from "@/server/gate";
import { store } from "@/server/store";

export const metadata: Metadata = { title: "Booking" };

export default gate<{ params: Promise<{ id: string }> }>("business", async (_, { params }) => {
  const b = await store.get<Booking>("booking", (await params).id);
  if (!b) notFound();
  const now = Date.now(), switches = await mailSwitches(), mail = mailOn() && !!b.email && !b.sample;
  const goes = (r: (typeof reminders)[number]) => { const at = Date.parse(b.slot) - (r.hoursBefore ?? 0) * 3_600_000; return mail && switches.reminders && b.meet && b.remind.includes("email") && (r.id === "day" || r.id === "hour") && at > now ? when(at, now).toLowerCase().replace(/^\w{3}, /, (d) => d[0].toUpperCase() + d.slice(1)) : ""; };
  const words = { name: b.name.split(" ")[0], coach: coach.name, day: b.slot ? longDay(Date.parse(b.slot), "en") : "", time: b.slot ? time(b.slot) : "" };
  const known = new Set(steps.flatMap((s) => s.questions.map((q) => q.id)));
  const answers = steps.map((s) => ({ title: s.title, rows: s.questions.map((q) => ({ q: q.label, a: readable(q, b.answers) })).filter((r) => r.a) })).filter((s) => s.rows.length);
  // Answers to questions that were removed from the form since
  const old = Object.entries(b.answers).filter(([k, v]) => !known.has(k) && v.length).map(([k, v]) => ({ q: k, a: [v].flat().join(", ") }));
  if (old.length) answers.push({ title: "Older questions", rows: old });
  return (
    <>
      <Head title={b.name} back={["/admin/bookings", "Bookings"]} />
      <BookingDetail key={`${b.slot}${b.meet}`} b={{
        id: b.id, name: b.name, client: b.client, mobile: b.mobile, email: b.email, state: b.state, when: b.slot ? `${longDay(Date.parse(b.slot), "en")}, ${time(b.slot)}` : "No time yet", date: b.slot ? indiaDate(Date.parse(b.slot)) : "", time: b.slot ? hhmm(b.slot) : "", wish: b.wish, deposit: rupee(b.deposit), paid: b.paid, meet: b.meet, notes: b.notes, from: b.from, mail: mail && switches.calls, told: !!(b.mailed?.booked || b.mailed?.received), agreed: b.agreedAt ? when(b.agreedAt, now) + `, ${date(b.agreedAt).slice(-4)}` : "", past: !!b.slot && slotEnd(b.slot) < now, answers,
        reminders: b.slot && b.state === "confirmed" && slotEnd(b.slot) > now ? reminders.map((r) => { const text = fill(r.text, words) + (b.meet ? `\n${b.meet}` : ""); return { id: r.id, when: r.when, text, sent: b.sent.includes(r.id), link: b.mobile ? waLink(b.mobile, text) : "", goes: goes(r) }; }) : [],
      }} />
    </>
  );
});
