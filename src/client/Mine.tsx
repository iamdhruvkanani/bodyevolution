"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Mine, Talk, Tick } from "@/client/types";
import { demoClient, orders, owned } from "@/content/demo-client";
import { tiers } from "@/content/membership";
import { sampleThread } from "@/content/messages";
import { addDays, dayKey } from "@/lib/demo";
import { addCheckin, addWeight, markRead, sendMessage, toggleDone, toggleGrocery, toggleMeal, useDemo, useToday } from "@/lib/demo-store";
import { checkIn, logWeight, say, seen, tick, type Reply } from "@/server/actions/account";

/**
 * Who is using the client area, and what they can do there. Every dashboard screen
 * reads this and nothing else, so the same screens show a real account or the
 * invented client people can look around with (sample = true, kept in the browser).
 * The doing functions answer with a problem to show, or "".
 */
export type Me = Mine & {
  /** null until the browser knows today's date: show <Skeleton /> */
  now: Date | null;
  toggle: (kind: Tick, key: string) => void;
  logWeight: (kg: number) => Promise<string>;
  checkIn: (week: string, rating: number, note: string) => Promise<string>;
  send: (text: string) => Promise<string>;
  read: () => void;
};
const Ctx = createContext<Me | null>(null);
export const useMine = () => useContext(Ctx)!;

export const MineProvider = ({ start, children }: { start: Mine | null; children: ReactNode }) => (start ? <Real start={start}>{children}</Real> : <Sample>{children}</Sample>);

const LOST = "That did not save. Please check your connection.";

function Real({ start, children }: { start: Mine; children: ReactNode }) {
  const now = useToday(), router = useRouter();
  // What was just ticked, shown at once while it saves
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [problem, setProblem] = useState("");
  useEffect(() => {
    if (!problem) return;
    const t = setTimeout(() => setProblem(""), 6000);
    return () => clearTimeout(t);
  }, [problem]);
  // Coming back to the page after a while: see what is new
  useEffect(() => {
    let at = Date.now();
    const back = () => {
      if (document.visibilityState !== "visible" || Date.now() - at < 60_000) return;
      at = Date.now();
      router.refresh();
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [router]);

  const me = useMemo<Me>(() => {
    const list = (kind: Tick) => {
      const set = new Set(start.state[kind]);
      for (const [k, on] of Object.entries(ticks)) if (k.startsWith(`${kind}:`)) set[on ? "add" : "delete"](k.slice(kind.length + 1));
      return [...set];
    };
    const state = { ...start.state, done: list("done"), meals: list("meals"), groceries: list("groceries") };
    const run = async (fn: () => Promise<Reply>) => {
      try {
        const r = await fn();
        if (r.ok) return "";
        if (r.out) router.push("/login");
        return r.error;
      } catch {
        return LOST;
      }
    };
    return {
      ...start, state, now,
      toggle: async (kind, key) => {
        const on = !state[kind].includes(key), k = `${kind}:${key}`;
        setTicks((t) => ({ ...t, [k]: on }));
        const bad = await run(() => tick(kind, key, on));
        if (bad) {
          setTicks((t) => ({ ...t, [k]: !on }));
          setProblem(bad);
        }
      },
      logWeight: (kg) => run(() => logWeight(kg)),
      checkIn: (w, r, n) => run(() => checkIn(w, r, n)),
      send: (text) => run(() => say(text)),
      read: () => { if (start.unread) void run(seen); },
    };
  }, [start, ticks, now, router]);

  return (
    <Ctx value={me}>
      {children}
      {problem && <p role="alert" className="dash-in fixed inset-x-5 bottom-20 z-50 mx-auto max-w-md rounded-[3px] bg-[#071c37] px-5 py-4 text-center font-semibold text-white shadow-card ring-1 ring-white/20 lg:bottom-8">{problem}</p>}
    </Ctx>
  );
}

/** The invented client: everything stays in this browser */
function Sample({ children }: { children: ReactNode }) {
  const now = useToday(), demo = useDemo();
  const me = useMemo<Me>(() => {
    const d = now ?? new Date(0), ago = (n: number) => dayKey(addDays(d, -n)), m = owned.membership, tier = tiers.find((t) => t.id === m.tier) ?? tiers[0];
    const thread: Talk[] = [
      ...sampleThread.map((x) => { const [h, min] = x.time.split(":").map(Number); return { from: x.from, at: addDays(d, -x.daysAgo).getTime() + (h * 60 + min) * 60_000, text: x.text }; }),
      ...demo.messages.map((x) => ({ from: "me" as const, at: x.at, text: x.text, own: true })),
    ];
    const did = (fn: () => void) => { fn(); return Promise.resolve(""); };
    return {
      sample: true, name: demoClient.name, email: demoClient.email, mobile: "", coach: demoClient.coach, active: true, now,
      plans: owned.plans.map((p) => ({ id: p.id, diet: p.diet, started: ago(p.startedDaysAgo) })),
      programs: owned.programs.map((p) => ({ id: p.id, started: p.startedDaysAgo ? ago(p.startedDaysAgo) : "" })),
      library: true,
      membership: tier ? { name: tier.name, price: tier.price, since: addDays(d, -m.startedDaysAgo).getTime(), until: addDays(d, m.renewsInDays).getTime() } : null,
      written: null, call: null,
      orders: [...orders].sort((a, b) => a.daysAgo - b.daysAgo).map((o) => ({ id: o.id, at: addDays(d, -o.daysAgo).getTime(), items: o.items, total: o.amount, state: "Paid" })),
      thread, unread: now && !demo.read && !demo.messages.length ? sampleThread.length - 1 - sampleThread.map((x) => x.from).lastIndexOf("me") : 0,
      state: demo, reviews: { names: [], city: "", things: [] }, login: { password: false, google: false, canGoogle: false, confirm: false },
      toggle: (kind, key) => (kind === "done" ? toggleDone : kind === "meals" ? toggleMeal : toggleGrocery)(key),
      logWeight: (kg) => did(() => addWeight(kg)),
      checkIn: (w, r, n) => did(() => addCheckin(w, r, n)),
      send: (text) => did(() => sendMessage(text)),
      read: markRead,
    };
  }, [now, demo]);
  return <Ctx value={me}>{children}</Ctx>;
}
