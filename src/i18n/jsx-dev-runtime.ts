import * as D from "react/jsx-dev-runtime";
import * as R from "react/jsx-runtime";
import { prepare } from "@/i18n/runtime-core";

export type { JSX } from "react/jsx-runtime";
export const Fragment = D.Fragment;

type Dev = (type: unknown, props: unknown, key: string | undefined, isStatic: boolean, source?: unknown, self?: unknown) => unknown;
const dev = (D as unknown as { jsxDEV: Dev }).jsxDEV;
const make = (type: unknown, props: Record<string, unknown>) => (R.jsx as unknown as (t: unknown, p: unknown) => unknown)(type, props);

export function jsxDEV(type: unknown, props: Record<string, unknown>, key: string | undefined, isStatic: boolean, source?: unknown, self?: unknown) {
  const [t, p] = prepare(type, props, make);
  return dev(t, p, key, isStatic, source, self);
}
