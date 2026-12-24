"use server";

import { refresh } from "next/cache";
import { pickSources, slug } from "@/admin/figures";
import { rupee, type Result } from "@/admin/types";
import { act, Oops } from "@/server/act";
import { log, newId } from "@/server/auth";
import { pageNames } from "@/server/reports";
import { store } from "@/server/store";

export async function setGoal(month: number): Promise<Result> {
  return act("money", async (me) => {
    if (!Number.isInteger(month) || month < 0 || month > 999_999_999) throw new Oops("Enter an amount in whole rupees.");
    await store.put("setting", "money-goal", { month });
    await log(me.name, month ? `Set the monthly goal to ${rupee(month)}` : "Removed the monthly goal");
    refresh();
  });
}

export type Made = { id: string; page: string; src: string; tag: string };
type List = { all: Made[] };
export async function addLink(v: { page: string; src: string; tag: string }): Promise<Result> {
  return act(undefined, async (me) => {
    const tag = slug(v?.tag), src = pickSources.find((s) => s === v?.src);
    if (!tag) throw new Oops("Give the link a name, with English letters or numbers.");
    if (!src || !pageNames().has(String(v.page))) throw new Oops("Pick a page and a place.");
    let full = false;
    await store.change<List>("setting", "links", (o) => {
      const all = o?.all ?? [];
      full = all.length >= 200;
      if (full || all.some((l) => l.page === v.page && l.src === src && l.tag === tag)) return undefined;
      return { all: [{ id: newId(4), page: v.page, src, tag }, ...all] };
    });
    if (full) throw new Oops("That is a lot of links. Remove some old ones first.");
    await log(me.name, `Made a link for ${src}, ${tag}`);
    refresh();
  });
}
export async function dropLink(id: string): Promise<Result> {
  return act(undefined, async (me) => {
    await store.change<List>("setting", "links", (o) => (o ? { all: o.all.filter((l) => l.id !== id) } : undefined));
    await log(me.name, "Removed a link from the list");
    refresh();
  });
}
