"use server";

import { refresh } from "next/cache";
import type { Result } from "@/admin/types";
import { isEmail } from "@/lib/booking";
import { act, Oops, text } from "@/server/act";
import { cleanEmail, endAllSessions, hashPassword, log, newId, passwordProblem, roles, type Role, type Staff } from "@/server/auth";
import { addSamples, removeSamples } from "@/server/samples";
import { checkDatabase, type DatabaseCheck } from "@/server/connect";
import { mailAddress, mailOn, saveMailSwitches, sendNote, type MailSwitches } from "@/server/mail";
import { storageStatus, store } from "@/server/store";

const owners = async () => (await store.all<Staff>("staff")).filter((s) => s.role === "owner" && s.active);

export async function addStaff(v: { name: string; email: string; role: Role; password: string }): Promise<Result> {
  return act("settings", async (me) => {
    const name = text(v.name, 80), email = cleanEmail(String(v.email));
    if (!name) throw new Oops("Enter a name.");
    if (!isEmail(email)) throw new Oops("Enter a valid email address.");
    if (!Object.hasOwn(roles, v.role)) throw new Oops("Pick a role.");
    if ((await store.all<Staff>("staff")).some((s) => s.email === email)) throw new Oops("Someone already uses that email.");
    const bad = passwordProblem(String(v.password));
    if (bad) throw new Oops(bad);
    const id = newId();
    await store.put<Staff>("staff", id, { id, name, email, role: v.role, active: true, createdAt: new Date().toISOString(), pass: await hashPassword(String(v.password)) });
    await log(me.name, `Added ${name} as ${roles[v.role].label.toLowerCase()}`);
    refresh();
  });
}

export async function changeStaff(id: string, v: { role?: Role; active?: boolean; password?: string }): Promise<Result> {
  return act("settings", async (me) => {
    const p = await store.get<Staff>("staff", String(id));
    if (!p) throw new Oops("This person no longer exists.");
    if (id === me.id) throw new Oops("Change your own account under My account.");
    if (v.role !== undefined && !Object.hasOwn(roles, v.role)) throw new Oops("Pick a role.");
    let pass = p.pass;
    if (v.password !== undefined) {
      const bad = passwordProblem(String(v.password));
      if (bad) throw new Oops(bad);
      pass = await hashPassword(String(v.password));
    }
    const next = { ...p, role: v.role ?? p.role, active: v.active === undefined ? p.active : v.active === true, pass };
    if (p.role === "owner" && p.active && (next.role !== "owner" || !next.active) && (await owners()).length < 2) throw new Oops("There must be at least one owner.");
    await store.put<Staff>("staff", p.id, next);
    await endAllSessions(p.id);
    await log(me.name, `Changed ${p.name}'s account`);
    refresh();
  });
}

export async function removeStaff(id: string): Promise<Result> {
  return act("settings", async (me) => {
    if (id === me.id) throw new Oops("You cannot remove yourself.");
    const p = await store.get<Staff>("staff", String(id));
    if (!p) return;
    await endAllSessions(p.id);
    await store.remove("staff", p.id);
    await store.remove("setting", `today-${p.id}`);
    await log(me.name, `Removed ${p.name}`);
    refresh();
  });
}

/** Saves, reads and removes one line, and makes sure outsiders are kept out */
export async function checkStorage(): Promise<Result & { check?: DatabaseCheck }> {
  let check: DatabaseCheck | undefined;
  const r = await act("settings", async () => {
    const s = await storageStatus();
    if (s.problem) throw new Oops(s.problem);
    if (s.where === "database") check = await checkDatabase();
  });
  return { ...r, check };
}

export async function loadSamples(): Promise<Result> {
  return act("settings", async (me) => {
    await addSamples();
    await log(me.name, "Added sample clients and bookings");
    refresh();
  });
}
export async function clearSamples(): Promise<Result> {
  return act("settings", async (me) => {
    await removeSamples();
    await log(me.name, "Removed the sample clients and bookings");
    refresh();
  });
}

/* --------------------------------------------------------------- emails */
export async function setMail(v: MailSwitches): Promise<Result> {
  return act("settings", async (me) => {
    await saveMailSwitches({ calls: v.calls === true, reminders: v.reminders === true, messages: v.messages === true, reviews: v.reviews === true, team: v.team === true });
    await log(me.name, "Changed which emails go out");
    refresh();
  });
}
/** Sends one to yourself, so you can see that it arrives */
export async function testMail(): Promise<Result> {
  return act("settings", async (me) => {
    if (!mailOn()) throw new Oops("Email is not set up yet.");
    const r = await sendNote(me.email, "Your emails work", `This is a test from your website. Emails go out from ${mailAddress()}.`, "/admin", "Open the admin");
    if (!r.ok) throw new Oops(r.problem ?? "The email did not go.");
    refresh();
    return { note: `Sent to ${me.email}. Look in spam too` };
  });
}
