"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const isIn = () => {
  try {
    return localStorage.getItem("be-in") === "1";
  } catch {
    return false;
  }
};
/** The website's pages are the same for everyone, so the menu learns from this browser whether someone is signed in. Only a label: /login checks properly. */
export const LoginLabel = ({ children }: { children: string }) => (useSyncExternalStore(noop, isIn, () => false) ? "My account" : children);
