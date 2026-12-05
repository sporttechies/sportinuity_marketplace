"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "sportinuity_shop_cart";
export type CartItem = { variantId: string; quantity: number };

const listeners = new Set<() => void>();
const read = () => {
  try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; }
};
const parse = (raw: string): CartItem[] => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => x && typeof x.variantId === "string" && Number.isInteger(x.quantity) && x.quantity > 0).slice(0, 30) : [];
  } catch { return []; }
};
function write(items: CartItem[]) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode: the cart just won't persist */ }
  listeners.forEach((l) => l());
}
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => { listeners.delete(cb); window.removeEventListener("storage", cb); };
};

/** The shopping cart: variant ids and quantities in this browser. Prices are always worked out by the server. */
export function useCart() {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const items = useMemo(() => parse(raw), [raw]);
  const add = useCallback((variantId: string, quantity: number) => {
    const cur = parse(read());
    const found = cur.find((i) => i.variantId === variantId);
    if (found) found.quantity = Math.min(100, found.quantity + quantity);
    else cur.push({ variantId, quantity: Math.min(100, quantity) });
    write(cur);
  }, []);
  const setQuantity = useCallback((variantId: string, quantity: number) => {
    write(parse(read()).map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(1, Math.min(100, quantity)) } : i)));
  }, []);
  const remove = useCallback((variantId: string) => write(parse(read()).filter((i) => i.variantId !== variantId)), []);
  const clear = useCallback(() => write([]), []);
  return { items, count: items.reduce((n, i) => n + i.quantity, 0), add, setQuantity, remove, clear };
}
