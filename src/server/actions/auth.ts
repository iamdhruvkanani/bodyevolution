"use server";

import { redirect } from "next/navigation";
import type { Result } from "@/admin/types";
import { cleanEmail, endAllSessions, endSession, hashPassword, checkPassword, isSetUp, log, newId, passwordProblem, setupKeyMissing, setupKeyOk, signIn, startSession, tooMany, visitor, type Staff } from "@/server/auth";
import { isEmail } from "@/lib/booking";
import { act, Oops, text } from "@/server/act";
import { store, StorageError } from "@/server/store";

export type FormState = { error?: string; email?: string; name?: string } | null;
const field = (f: FormData, k: string) => (typeof f.get(k) === "string" ? (f.get(k) as string) : "");

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = field(f, "email");
  try {
    const who = await signIn(email, field(f, "password"));
    if (who === "slow") return { error: "Too many tries. Please wait 15 minutes.", email };
    if (!who) return { error: "That email and password do not match.", email };
    await startSession(who.id);
    await log(who.name, "Signed in");
  } catch (e) {
    if (e instanceof StorageError) return { error: e.message, email };
    throw e;
  }
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/** Makes the first owner. Closes for good once there is one. */
export async function setup(_: FormState, f: FormData): Promise<FormState> {
  const name = text(field(f, "name"), 80), email = cleanEmail(field(f, "email")), pass = field(f, "password");
  const back = { name, email };
  try {
    if (await isSetUp()) return { ...back, error: "The admin is already set up. Please sign in." };
    if (setupKeyMissing()) return { ...back, error: "Set ADMIN_SETUP_KEY on your host first, then come back." };
    if (await tooMany(`setup:${await visitor()}`, 10)) return { ...back, error: "Too many tries. Please wait 15 minutes." };
    if (!setupKeyOk(field(f, "key"))) return { ...back, error: "That setup key is not right." };
    if (!name) return { ...back, error: "Enter your name." };
    if (!isEmail(email)) return { ...back, error: "Enter a valid email address." };
    const bad = passwordProblem(pass);
    if (bad) return { ...back, error: bad };
    if (pass !== field(f, "again")) return { ...back, error: "The two passwords are different." };
    const id = newId();
    // Only one person can win, even if two send this at the same moment
    if (!(await store.create("setting", "first-owner", { id }))) return { ...back, error: "The admin is already set up. Please sign in." };
    await store.put<Staff>("staff", id, { id, name, email, role: "owner", active: true, createdAt: new Date().toISOString(), pass: await hashPassword(pass) });
    await startSession(id);
    await log(name, "Set up the admin");
  } catch (e) {
    if (e instanceof StorageError) return { ...back, error: e.message };
    throw e;
  }
  redirect("/admin");
}

export async function changeMyPassword(now: string, next: string): Promise<Result> {
  return act(undefined, async (me) => {
    if (await tooMany(`pw:${me.id}`, 10)) throw new Oops("Too many tries. Please wait 15 minutes.");
    const p = await store.get<Staff>("staff", me.id);
    if (!p || !(await checkPassword(String(now).slice(0, 200), p.pass))) throw new Oops("Your current password is not right.");
    const bad = passwordProblem(String(next));
    if (bad) throw new Oops(bad);
    const pass = await hashPassword(next);
    await store.change<Staff>("staff", me.id, (o) => (o ? { ...o, pass } : undefined));
    await endAllSessions(me.id);
    await startSession(me.id); // stay signed in here, out everywhere else
    await log(me.name, "Changed their password");
    return { note: "Password changed. Other devices are signed out." };
  });
}

