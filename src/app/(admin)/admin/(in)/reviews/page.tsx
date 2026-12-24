/** @jsxImportSource react */
import type { Metadata } from "next";
import { date, when } from "@/admin/when";
import { Reviews } from "@/components/admin/Reviews";
import { Head } from "@/components/admin/kit";
import { features } from "@/config/features";
import { averageOf, barsOf, showFrom } from "@/content/client-reviews";
import { can } from "@/server/auth";
import { allClients } from "@/server/business";
import { gate } from "@/server/gate";
import { mailOn, mailSwitches } from "@/server/mail";
import { allReviews, reviewThings } from "@/server/reviews";

export const metadata: Metadata = { title: "Reviews" };

export default gate("business", async (me) => {
  const now = Date.now(), [all, clients, mail] = await Promise.all([allReviews(), allClients(), mailSwitches()]);
  const name = new Map(clients.map((c) => [c.id, c.name])), up = all.filter((r) => r.state === "shown" && !r.sample);
  const asked = clients.filter((c) => c.asked && !c.sample), wrote = asked.filter((c) => all.some((r) => r.client === c.id && r.from === "client"));
  return (
    <>
      <Head title="Reviews" sub="Real words from real clients. You read each one before it shows." />
      <Reviews
        rows={all.map((r) => ({ ...r, person: name.get(r.client) ?? "", when: when(r.at, now), said: date(r.agreedAt) }))}
        sum={{ average: averageOf(up), n: up.length, bars: barsOf(up), need: Math.max(0, showFrom - up.length), on: features.showReviews, asked: asked.length, wrote: wrote.length, auto: mailOn() && mail.reviews, settings: can(me, "settings") }}
        things={reviewThings()} clients={clients.map((c) => ({ id: c.id, name: c.name }))}
      />
    </>
  );
});
