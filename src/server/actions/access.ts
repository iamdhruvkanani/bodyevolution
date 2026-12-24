"use server";

import { refresh } from "next/cache";
import type { Client, Result } from "@/admin/types";
import { act, Oops } from "@/server/act";
import { log, type Me } from "@/server/auth";
import { editAccount, editClient, joinClients, makeInvite, prove, removeAccount, type Account } from "@/server/clients";
import { mailOn } from "@/server/mail";
import { mailInvite } from "@/server/notify";
import { store } from "@/server/store";

/** What the coach can do about a client's sign-in. Nobody here ever sees a password. */
const done = (me: Me, what: string) => log(me.name, what).then(() => refresh());
async function find(id: string) {
  const c = await store.get<Client>("client", String(id));
  if (!c) throw new Oops("This client no longer exists.");
  if (c.sample) throw new Oops("This is a sample client. Try it with a real one.");
  return c;
}
async function theirs(c: Client) {
  const a = c.account ? await store.get<Account>("account", c.account) : undefined;
  if (!a) throw new Oops("They have no account.");
  return a;
}

/** A private link to make an account, or to set a new password. `note` is the secret part of the address. */
export async function invite(id: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await find(id), a = c.account ? await store.get<Account>("account", c.account) : undefined;
    if (a?.off) throw new Oops("Their sign-in is switched off. Switch it on first.");
    const token = await makeInvite(c.id, me.name);
    await log(me.name, a ? `Made a new password link for ${c.name}` : `Invited ${c.name} to the website`);
    return { secret: token }; // not "note": that is shown as a message on screen
  });
}
/** Makes a link and emails it to them, without showing it here */
export async function emailInvite(id: string): Promise<Result> {
  return act("business", async (me) => {
    if (!mailOn()) throw new Oops("Email is not set up yet.");
    const c = await find(id), a = c.account ? await store.get<Account>("account", c.account) : undefined;
    if (a?.off) throw new Oops("Their sign-in is switched off. Switch it on first.");
    const to = a?.email ?? c.email;
    if (!to) throw new Oops("Add their email address first.");
    const r = await mailInvite(c, to, await makeInvite(c.id, me.name));
    if (!r.ok) throw new Oops(r.problem ?? "The email did not go.");
    await log(me.name, a ? `Emailed ${c.name} a new password link` : `Invited ${c.name} by email`);
    refresh();
  });
}
export async function switchAccess(id: string, on: boolean): Promise<Result> {
  return act("business", async (me) => {
    const c = await find(id), a = await theirs(c);
    await editAccount(a.id, (x) => ({ ...x, off: on !== true, gen: x.gen + 1 }));
    await store.remove("invite", c.id);
    await done(me, `Switched ${c.name}'s sign-in ${on === true ? "on" : "off"}`);
  });
}
export async function signThemOut(id: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await find(id), a = await theirs(c);
    await editAccount(a.id, (x) => ({ ...x, gen: x.gen + 1 }));
    await done(me, `Signed ${c.name} out everywhere`);
  });
}
export async function removeAccess(id: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await find(id);
    if (c.account) await removeAccount(c.account);
    await editClient(c.id, (x) => ({ ...x, account: undefined, unproven: undefined }));
    await store.remove("invite", c.id);
    await done(me, `Removed ${c.name}'s sign-in`);
  });
}
/** "Yes, the same person": the account moves to the client the coach already had */
export async function samePerson(id: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await find(id), old = c.maybe ? await store.get<Client>("client", c.maybe) : undefined;
    if (!old) throw new Oops("The other client no longer exists.");
    if (!(await joinClients(c.id, old.id))) throw new Oops("Both of them can already sign in, so they cannot be joined.");
    const a = (await store.get<Client>("client", old.id))?.account, account = a ? await store.get<Account>("account", a) : undefined;
    if (account) await prove(account, "coach");
    await done(me, `Joined ${c.name}'s new account to ${old.name}`);
    return { id: old.id };
  });
}
export async function notSame(id: string): Promise<Result> {
  return act("business", async (me) => {
    const c = await find(id);
    await editClient(c.id, (x) => ({ ...x, maybe: undefined }));
    await done(me, `Kept ${c.name} as a separate client`);
  });
}
