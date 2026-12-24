/** @jsxImportSource react */
import type { Metadata } from "next";
import { date, when } from "@/admin/when";
import { ClientList } from "@/components/admin/Clients";
import { Head } from "@/components/admin/kit";
import { indiaDate } from "@/lib/slots";
import { allBookings, allClients } from "@/server/business";
import { gate } from "@/server/gate";

export const metadata: Metadata = { title: "Clients" };

export default gate("business", async () => {
  const now = Date.now(), today = indiaDate(now);
  const [clients, bookings] = await Promise.all([allClients(), allBookings()]);
  return (
    <>
      <Head title="Clients" right={clients.length > 0 && <a download href="/admin/export?what=clients" className="btn-brick btn-brick--outline">Spreadsheet</a>} />
      <ClientList rows={clients.map((c) => {
        const next = bookings.find((b) => b.client === c.id && b.slot && Date.parse(b.slot) > now && (b.state === "confirmed" || b.state === "waiting"));
        return { id: c.id, name: c.name, mobile: c.mobile, email: c.email, city: c.city, goal: c.goal, state: c.state, next: next ? when(next.slot, now).replace(/^To/, "to") : "", followUp: c.followUp ? (c.followUp <= today ? "Follow up now" : `Follow up ${date(c.followUp)}`) : "", due: !next && !!c.followUp && c.followUp <= today, sample: !!c.sample };
      })} />
    </>
  );
});
