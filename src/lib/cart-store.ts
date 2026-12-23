"use client";

import { useSyncExternalStore } from "react";
import { itemKey, resolve, type CartItem } from "@/lib/cart";

/**
 * A guest cart kept in this browser (localStorage), shared by every part of the
 * site (cart page, header badge, buy buttons). Accounts and a server-side cart
 * come with the backend. Nothing here is sent anywhere.
 */
export type CartState = { items: CartItem[]; coupon: string | null };
const KEY = "be-cart";
const EMPTY: CartState = { items: [], coupon: null };

let cache: { raw: string | null; state: CartState } = { raw: null, state: EMPTY };
const listeners = new Set<() => void>();

function read(): CartState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.state;
  }
  if (raw === cache.raw) return cache.state;
  let state = EMPTY;
  try {
    const parsed = raw ? (JSON.parse(raw) as CartState) : EMPTY;
    // drop anything that no longer exists in the catalogue
    state = { items: (parsed.items ?? []).filter((i) => resolve(i) !== null), coupon: typeof parsed.coupon === "string" ? parsed.coupon : null };
  } catch {
    state = EMPTY;
  }
  cache = { raw, state };
  return state;
}

function write(next: CartState) {
  const raw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    /* private mode: the cart just lasts for this visit */
  }
  cache = { raw, state: next };
  listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
};

export const useCart = (): CartState => useSyncExternalStore(subscribe, read, () => EMPTY);

export function addItem(item: CartItem) {
  if (!resolve(item)) return; // unknown, or not on sale right now
  const { items, coupon } = read();
  let next = items.filter((i) => itemKey(i) !== itemKey(item));
  if (item.kind === "membership") next = next.filter((i) => i.kind !== "membership"); // only one membership
  write({ items: [...next, item], coupon });
}
export function removeItem(key: string) {
  const { items, coupon } = read();
  write({ items: items.filter((i) => itemKey(i) !== key), coupon });
}
export function setDiet(id: string, diet: "veg" | "non-veg") {
  const { items, coupon } = read();
  write({ items: items.map((i) => (i.kind === "plan" && i.id === id ? { ...i, diet } : i)), coupon });
}
export function setCoupon(code: string | null) {
  write({ ...read(), coupon: code });
}
export function clearCart() {
  write(EMPTY);
}
