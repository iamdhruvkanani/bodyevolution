import type { NextRequest } from "next/server";
import { features } from "@/config/features";
import { allClients } from "@/server/business";
import { log } from "@/server/auth";
import { accountByEmail, accountByGoogle, addGoogle, editAccount, getAccount, joinClients, makeAccount, openSession, prove, readInvite, takeInvite, type Account } from "@/server/clients";
import { backFromGoogle, googleOn, type GooglePerson } from "@/server/google";
import { loadSiteNow } from "@/server/site";
import { store } from "@/server/store";
import type { Client } from "@/admin/types";

const to = (path: string) => new Response(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
/** Back to a page with a short code; the page has the words (src/content/login.ts) */
const sorry = (why: string, page = "/login") => to(`${page}?why=${why}`);

/** Google sends people here after they choose their account */
export async function GET(request: NextRequest) {
  if (!googleOn()) return sorry("google");
  try {
    if (request.nextUrl.searchParams.get("error")) return sorry("cancelled");
    const trip = await backFromGoogle(request.nextUrl.searchParams);
    if (!trip) return sorry("google");
    const { person, purpose, invite } = trip;
    const known = await accountByGoogle(person.sub);

    if (purpose === "add") {
      const me = await getAccount();
      if (!me) return sorry("google");
      if ((known && known.id !== me.id) || !(await addGoogle(me, person.sub))) return sorry("other", "/dashboard/account");
      if (person.sure && person.email === me.email) await prove(me, "google");
      return to("/dashboard/account?why=added");
    }

    if (purpose === "join") return await join(person, known, invite);

    if (known) return await enter(known);
    const same = await accountByEmail(person.email);
    if (same) {
      if (same.off) return sorry("off");
      // Google cannot be certain about this address, so the password decides
      if (!person.sure) return sorry("password");
      // Whoever made this account never showed the address was theirs. Now its owner is here: only they may keep a way in.
      if (!same.proven) await editAccount(same.id, (a) => ({ ...a, pass: "", google: "", gen: a.gen + 1 }));
      const now = (await store.get<Account>("account", same.id))!;
      if (!(await addGoogle(now, person.sub))) return sorry("google");
      await prove(now, "google");
      await joinKnown(now, person);
      return await enter((await store.get<Account>("account", now.id))!);
    }
    // New here. If the coach already has exactly one client with this address, it is them.
    const client = person.sure ? await onlyClient(person.email) : undefined;
    await loadSiteNow();
    if (!client && !features.signUp) return sorry("closed");
    const a = await makeAccount({ name: client?.name ?? person.name, email: person.email, google: person.sub, proven: person.sure ? "google" : "", how: "google", client: client?.id });
    if (!a) return sorry("google");
    await log("Website", client ? `${client.name} made an account with Google` : "Someone made an account with Google");
    return await enter(a, true);
  } catch (e) {
    console.error("Google sign-in failed:", e instanceof Error ? e.message : e);
    return sorry("google");
  }
}

async function enter(a: Account, fresh = false) {
  if (a.off) return sorry("off");
  await openSession(a);
  return to(fresh ? "/dashboard?new=1" : "/dashboard");
}
/** The coach's client with this address, when there is exactly one and nobody signs in to it yet */
async function onlyClient(email: string, not = ""): Promise<Client | undefined> {
  const all = (await allClients()).filter((c) => !c.sample && !c.unproven && c.id !== not && c.email === email);
  return all.length === 1 && !all[0].account ? all[0] : undefined;
}
async function joinKnown(a: Account, person: GooglePerson) {
  const c = await onlyClient(person.email, a.client), mine = await store.get<Client>("client", a.client);
  if (c && mine?.selfMade && c.id !== a.client) await joinClients(a.client, c.id);
}

/** Came from a private link */
async function join(person: GooglePerson, known: Account | undefined, invite: string) {
  const c = await readInvite(invite);
  if (!c) return sorry("link");
  const theirs = c.account ? await store.get<Account>("account", c.account) : undefined;
  if (theirs) {
    // They already have an account: the link lets them in, and Google works from now on
    if (theirs.off) return sorry("off");
    if ((known && known.id !== theirs.id) || !(await takeInvite(invite)) || !(await addGoogle(theirs, person.sub))) return sorry("other");
    await prove(theirs, "coach");
    return await enter(theirs);
  }
  const mine = known ?? (person.sure ? await accountByEmail(person.email) : undefined);
  if (mine) {
    // An account of their own from before: join the two. Signing in to it the usual way comes first if Google is not on it yet.
    if (!known) return sorry("first");
    const own = await store.get<Client>("client", mine.client);
    if (mine.off || !own?.selfMade || !(await takeInvite(invite)) || !(await joinClients(mine.client, c.id))) return sorry("other");
    const now = (await store.get<Account>("account", mine.id))!;
    await prove(now, "coach");
    return await enter(now);
  }
  const a = await makeAccount({ name: c.name, email: person.email, google: person.sub, proven: "coach", how: "invite", client: c.id });
  if (!a) return sorry("password");
  await takeInvite(invite);
  return await enter(a, true);
}
