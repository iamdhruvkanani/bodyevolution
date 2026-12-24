import type { Area } from "@/server/auth";

/** The parts of Today. Everyone can hide the ones they do not need; `area` keeps a part from people who may not see it. */
export const panels = [
  { id: "numbers", name: "Main numbers" },
  { id: "calls", name: "Calls this week", area: "business" },
  { id: "next", name: "Do next", area: "business" },
  { id: "tasks", name: "Tasks" },
  { id: "care", name: "Clients to check on", area: "business" },
  { id: "money", name: "Money and goal", area: "money" },
  { id: "visitors", name: "Visitors" },
  { id: "path", name: "From visitor to client", area: "business" },
  { id: "says", name: "What stands out" },
  { id: "log", name: "What happened lately", area: "settings" },
  { id: "ready", name: "Finish the website", area: "site" },
] as const satisfies readonly { id: string; name: string; area?: Area }[];
export type PanelId = (typeof panels)[number]["id"];
