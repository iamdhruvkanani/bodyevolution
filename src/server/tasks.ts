import "server-only";
import { fullDay } from "@/admin/range";
import type { Task } from "@/admin/types";
import { dayName } from "@/admin/when";
import { indiaDate } from "@/lib/slots";
import { can, type Me, type Staff } from "@/server/auth";
import { allClients } from "@/server/business";
import { store } from "@/server/store";

/** Owners see every task. Others see their own, those they wrote and those for everyone. A task about a client is only for people who may see clients. */
export const mayTask = (me: Me, t: Task) => me.role === "owner" || ((!t.client || can(me, "business")) && (!t.who || t.who === me.id || t.by === me.id));
export const tasksFor = async (me: Me) => (await store.all<Task>("task")).filter((t) => mayTask(me, t)).sort((a, b) => (a.due || "9").localeCompare(b.due || "9") || a.at - b.at);
export const team = async () => (await store.all<Staff>("staff")).filter((s) => s.active).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map((s) => ({ id: s.id, name: s.name, role: s.role }));

/** Everything the task list needs on screen */
export async function taskList(me: Me, client?: string) {
  const now = Date.now(), today = indiaDate(now), [tasks, people, clients] = await Promise.all([tasksFor(me), team(), can(me, "business") ? allClients() : []]);
  const names = new Map(clients.map((c) => [c.id, c.name])), staff = new Map(people.map((p) => [p.id, p.name]));
  const soon = (d: string) => (d < today ? `Was due ${dayName(`${d}T12:00:00+05:30`, now).toLowerCase() === "yesterday" ? "yesterday" : fullDay(d)}` : dayName(`${d}T12:00:00+05:30`, now));
  return {
    today, me: me.id, people: people.map((p) => ({ id: p.id, name: p.name, work: can(p, "business") })), clients: clients.map((c) => ({ id: c.id, name: c.name })),
    tasks: tasks.filter((t) => !client || t.client === client).map((t) => ({ ...t, about: names.get(t.client) ?? "", forWho: !t.who ? "" : t.who === me.id ? (people.length > 1 ? "for you" : "") : staff.has(t.who) ? `for ${staff.get(t.who)}` : "", late: !!t.due && t.due <= today, soon: t.due ? soon(t.due) : "" })),
  };
}
