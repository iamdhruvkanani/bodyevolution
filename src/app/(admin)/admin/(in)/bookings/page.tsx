/** @jsxImportSource react */
import type { Metadata } from "next";
import Link from "next/link";
import { dayName, time } from "@/admin/when";
import { BookingList } from "@/components/admin/Bookings";
import { Head } from "@/components/admin/kit";
import { features } from "@/config/features";
import { slotEnd } from "@/lib/slots";
import { allBookings, allClients } from "@/server/business";
import { gate } from "@/server/gate";

export const metadata: Metadata = { title: "Bookings" };

export default gate("business", async () => {
  const now = Date.now();
  const [bookings, clients] = await Promise.all([allBookings(), allClients()]);
  return (
    <>
      <Head title="Bookings" right={<Link href="/admin/hours" className="btn-brick btn-brick--outline">Call times</Link>} />
      <BookingList saving={features.takeBookings} clients={clients.map((c) => ({ id: c.id, name: c.name }))} rows={bookings.map((b) => ({ id: b.id, name: b.name, state: b.state, when: b.slot, day: b.slot ? dayName(b.slot, now) : "", time: b.slot ? time(b.slot) : "", future: !b.slot || slotEnd(b.slot) > now, wish: b.wish, meet: !!b.meet, sample: !!b.sample }))} />
    </>
  );
});
