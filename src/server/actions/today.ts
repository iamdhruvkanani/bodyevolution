"use server";

import { refresh } from "next/cache";
import { nextDue, repeats } from "@/admin/tasks";
import { fullDay } from "@/admin/range";
import { panels, type PanelId } from "@/admin/today";
import type { Client, Result, Task } from "@/admin/types";
import { indiaDate } from "@/lib/slots";
import { act, Oops, text } from "@/server/act";
import { can, log, newId, type Me } from "@/server/auth";
import { store } from "@/server/store";
import { mayTask, team } from "@/server/tasks";

const DAY = 86_400_000;
type Words = { text: string; due: string; repeat: string; client: string; who: string };
/** What was typed, checked */
async function clean(me: Me, v: Words) {
  const t = text(v.text, 500);
  if (!t) throw new Oops("Write what needs doing.");
  const repeat = repeats.find(([id]) => id === v.repeat)?.[0] ?? "";
  const due = /^20\d\d-\d\d-\d\d$/.test(String(v.due)) && !Number.isNaN(Date.parse(v.due)) ? v.due : repeat ? indiaDate(Date.now()) : "";
  const client = v.client ? String(v.client) : "", who = v.who ? String(v.who) : "";
  if (client && (!can(me, "business") || !(await store.get<Client>("client", client)))) throw new Oops("Pick a client from the list.");
  if (who) {
    const p = (await team()).find((s) => s.id === who);
    if (!p) throw new Oops("Pick someone from the team.");
    if (client && !can(p, "business")) throw new Oops(`${p.name} cannot open client details. Pick someone else, or leave the client out.`);
  }
  return { text: t, due, repeat, client, who };
}
async function edit(me: Me, id: string, fn: (t: Task) => Task) {
  let mine = true;
  const t = await store.change<Task>("task", String(id), (o) => ((mine = !o || mayTask(me, o)), o && mine ? fn(o) : undefined));
  if (!t || !mine) throw new Oops("This task no longer exists.");
  return t;
}

export async function saveTask(id: string | null, v: Words): Promise<Result> {
  return act(undefined, async (me) => {
    const next = await clean(me, v);
    if (id) await edit(me, id, (o) => ({ ...o, ...next, start: next.due === o.due && next.repeat === o.repeat ? o.start : next.due }));
    else {
      const all = await store.entries<Task>("task");
      // Finished ones go after two months
      for (const [old, t] of all) if (t.done && t.done < Date.now() - 60 * DAY) await store.remove("task", old);
      if (all.length > 2000) throw new Oops("That is a lot of tasks. Remove some old ones first.");
      const t: Task = { id: newId(), at: Date.now(), ...next, start: next.due, by: me.id, done: 0 };
      await store.put("task", t.id, t);
      await log(me.name, "Added a task");
    }
    refresh();
  });
}
export async function finishTask(id: string, done: boolean): Promise<Result> {
  return act(undefined, async (me) => {
    const today = indiaDate(Date.now());
    let note = done ? "Done" : "Back on the list";
    await edit(me, id, (o) => {
      if (!done) return { ...o, done: 0 };
      if (!o.repeat) return { ...o, done: Date.now() };
      const due = nextDue(o, today);
      note = `Done. Next one: ${fullDay(due)}`;
      return { ...o, due };
    });
    if (done) await log(me.name, "Finished a task");
    refresh();
    return { note };
  });
}
export async function dropTask(id: string): Promise<Result> {
  return act(undefined, async (me) => {
    const t = await store.get<Task>("task", String(id));
    if (t && !mayTask(me, t)) throw new Oops("This task no longer exists.");
    await store.remove("task", String(id));
    refresh();
  });
}

/** Which parts of Today this person does not want to see */
export async function setToday(hide: PanelId[]): Promise<Result> {
  return act(undefined, async (me) => {
    await store.put("setting", `today-${me.id}`, { hide: panels.map((p) => p.id).filter((p) => Array.isArray(hide) && hide.includes(p)) });
    refresh();
  });
}
