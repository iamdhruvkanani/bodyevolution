/** @jsxImportSource react */
import type { Metadata } from "next";
import { rupee } from "@/admin/types";
import { date } from "@/admin/when";
import { Head } from "@/components/admin/kit";
import { OrderList } from "@/components/admin/Orders";
import { indiaDate } from "@/lib/slots";
import { allClients, allOrders, catalogue } from "@/server/business";
import { gate } from "@/server/gate";

export const metadata: Metadata = { title: "Orders" };

export default gate<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>("money", async (_, { searchParams }) => {
  const [orders, clients, q] = await Promise.all([allOrders(), allClients(), searchParams]);
  const today = indiaDate(Date.now());
  const month = orders.filter((o) => o.state === "paid" && indiaDate(o.at).startsWith(today.slice(0, 7))).reduce((n, o) => n + o.total, 0);
  const start = typeof q.client === "string" && clients.some((c) => c.id === q.client) ? q.client : "";
  return (
    <>
      <Head title="Orders" sub={`${rupee(month)} paid this month.`} />
      <OrderList key={`${start}${q.open ?? ""}`} look={typeof q.open === "string" ? q.open : ""} start={start} today={today} goods={catalogue()} clients={clients.map((c) => ({ id: c.id, name: c.name }))} rows={orders.map((o) => ({ id: o.id, number: o.number, when: date(o.at), client: o.client, name: o.name, what: o.items.map((i) => i.name).join(", "), total: o.total, method: o.method, state: o.state, note: o.note, sample: !!o.sample }))} />
    </>
  );
});
