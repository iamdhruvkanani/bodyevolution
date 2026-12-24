/** @jsxImportSource react */
import type { Metadata } from "next";
import { dayName, time, when } from "@/admin/when";
import { Head } from "@/components/admin/kit";
import { Messages } from "@/components/admin/Messages";
import { allClients, allThreads } from "@/server/business";
import { gate } from "@/server/gate";

export const metadata: Metadata = { title: "Messages" };

export default gate<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>("business", async (_, { searchParams }) => {
  const now = Date.now();
  const [clients, threads, q] = await Promise.all([allClients(), allThreads(), searchParams]);
  const at = typeof q.client === "string" && clients.some((c) => c.id === q.client) ? q.client : "";
  return (
    <>
      <Head title="Messages" sub="Your record with each client. Messages go out on WhatsApp until clients can sign in to the website." />
      <Messages key={at} at={at} clients={clients.map((c) => ({ id: c.id, name: c.name, mobile: c.mobile }))} talks={threads.flatMap((t) => {
        const c = clients.find((x) => x.id === t.client), last = t.items.at(-1);
        if (!c || !last) return [];
        const day = dayName(last.at, now);
        return [{ client: c.id, name: c.name, mobile: c.mobile, unread: t.unread, last: last.text, lastWhen: day === "Today" ? time(last.at) : day, items: c.id === at ? t.items.map((m) => ({ at: m.at, when: when(m.at, now), from: m.from, text: m.text, by: m.by ?? "" })) : [] }];
      })} />
    </>
  );
});
