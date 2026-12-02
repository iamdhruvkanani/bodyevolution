"use client";

import type { MouseEvent, ReactNode } from "react";
import { setGoal } from "@/lib/goal-store";
import type { GoalId } from "@/content/plans";

/**
 * A link that selects a goal in "Find your plan" and scrolls there. Without
 * JavaScript it still works: it goes to /?goal=...#plans.
 */
export function GoalLink({ goal, className, children }: { goal: GoalId; className?: string; children: ReactNode }) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const target = document.getElementById("plans");
    if (!target) return; // not on the Home page: let the link navigate
    e.preventDefault();
    setGoal(goal);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  return (
    <a href={`/?goal=${goal}#plans`} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
