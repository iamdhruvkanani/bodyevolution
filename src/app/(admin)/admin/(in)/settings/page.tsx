/** @jsxImportSource react */
import type { Metadata } from "next";
import { when } from "@/admin/when";
import { Head } from "@/components/admin/kit";
import { Settings } from "@/components/admin/Settings";
import { features } from "@/config/features";
import { legalInfo } from "@/content/legal";
import { can, roles, type LogEntry, type Role, type Staff } from "@/server/auth";
import { allClients } from "@/server/business";
import { googleOn } from "@/server/google";
import { gate } from "@/server/gate";
import { mailAddress, mailOn, mailSwitches, type MailRow } from "@/server/mail";
import { storageStatus, store } from "@/server/store";

export const metadata: Metadata = { title: "Settings" };

export default gate<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>(undefined, async (me, { searchParams }) => {
  const tab = (await searchParams).tab;
  const now = Date.now();
  const owner = can(me, "settings");
  const [people, log, storage, clients, mails, clock, switches] = owner ? await Promise.all([store.all<Staff>("staff"), store.all<LogEntry>("log"), storageStatus(), allClients(), store.all<MailRow>("mail"), store.get<{ at: number }>("setting", "email-clock"), mailSwitches()]) : [[], [], null, [], [], undefined, undefined];
  return (
    <>
      <Head title="Settings" />
      <Settings key={String(tab ?? "")} start={typeof tab === "string" ? tab : ""} me={{ name: me.name, email: me.email }} owner={storage && {
        switches: { ...features },
        people: people.sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((p) => ({ id: p.id, name: p.name, email: p.email, role: p.role, active: p.active, me: p.id === me.id })),
        roles: (Object.keys(roles) as Role[]).map((id) => ({ id, label: roles[id].label, about: roles[id].about })),
        log: log.sort((a, b) => b.at - a.at).slice(0, 80).map((l) => ({ when: when(l.at, now), who: l.who, what: l.what })),
        storage, samples: clients.some((c) => c.sample), legalDraft: legalInfo.status !== "final", google: googleOn(),
        mail: {
          on: mailOn(), from: mailAddress(), me: me.email, switches: switches!,
          clock: { on: !!clock && now - clock.at < 45 * 60_000, last: clock ? when(clock.at, now) : "" },
          team: people.filter((p) => p.active && can(p, "business")).map((p) => p.name),
          rows: mails.sort((a, b) => b.at - a.at).slice(0, 12).map((r) => ({ when: when(r.at, now), to: r.to, what: r.what, ok: r.ok, problem: r.problem })),
        },
      }} />
    </>
  );
});
