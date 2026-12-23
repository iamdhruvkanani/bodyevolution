"use client";

import { useEffect, useRef } from "react";
import { addItem } from "@/lib/cart-store";
import { track } from "@/lib/track";
import type { CartItem } from "@/lib/cart";

/**
 * The Buy buttons across the site link to /cart?plan=...&diet=..., ?program=... or
 * ?membership=... . This adds that item to the cart once, then tidies the address to /cart
 * so a refresh does not add it again. Unknown values are ignored.
 */
export function AddFromQuery() {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const q = new URLSearchParams(window.location.search);
    const plan = q.get("plan"), program = q.get("program"), membership = q.get("membership");
    const item: CartItem | null = plan ? { kind: "plan", id: plan, diet: q.get("diet") === "non-veg" ? "non-veg" : "veg" } : program ? { kind: "program", id: program } : membership === "monthly" || membership === "quarterly" || membership === "yearly" ? { kind: "membership", id: membership } : null;
    if (item) {
      addItem(item);
      track("add_to_cart", { item: `${item.kind}:${item.id}` });
    }
    if (q.toString()) window.history.replaceState(null, "", window.location.pathname);
  }, []);
  return null;
}
