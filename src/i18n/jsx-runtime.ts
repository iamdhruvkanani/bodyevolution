import * as R from "react/jsx-runtime";
import { prepare, runs } from "@/i18n/runtime-core";

export type { JSX } from "react/jsx-runtime";
export const Fragment = R.Fragment;

type Fn = (type: unknown, props: unknown, key?: string) => unknown;
const one = R.jsx as unknown as Fn;
const many = R.jsxs as unknown as Fn;
const make = (type: unknown, props: Record<string, unknown>) => one(type, props);

/** For components from outside this project, whose insides do not come through here */
export const textIn = (children: unknown) => runs(children, make);

export function jsx(type: unknown, props: Record<string, unknown>, key?: string) {
  const [t, p] = prepare(type, props, make);
  return one(t, p, key);
}
export function jsxs(type: unknown, props: Record<string, unknown>, key?: string) {
  const [t, p] = prepare(type, props, make);
  return many(t, p, key);
}
