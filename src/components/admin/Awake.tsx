/** @jsxImportSource react */
"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/** Nothing inside can be typed in or pressed until the page is listening, so no words are lost on a slow connection */
export function Awake({ children }: { children: ReactNode }) {
  const on = useSyncExternalStore(() => () => {}, () => true, () => false);
  return <div inert={!on} data-ready={on || undefined}>{children}</div>;
}
