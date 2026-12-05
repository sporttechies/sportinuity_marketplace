"use client";

import { useEffect, useState } from "react";
import { checkout, type PricedCart } from "@/lib/api";
import { useCart } from "@/lib/cart";

/** Asks the server to price the cart (prices and stock are never trusted from the browser). */
export function usePricedCart(deliveryMethod: "delivery" | "pickup" | null) {
  const cart = useCart();
  const key = JSON.stringify(cart.items) + deliveryMethod;
  const [state, setState] = useState<{ key: string; priced: PricedCart | null; error: string }>({ key: "", priced: null, error: "" });

  useEffect(() => {
    if (!cart.items.length) return;
    let live = true;
    checkout.price(cart.items, deliveryMethod)
      .then((priced) => live && setState({ key, priced, error: "" }))
      .catch((e) => live && setState({ key, priced: null, error: e instanceof Error ? e.message : "Couldn't price your cart" }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const empty = cart.items.length === 0;
  return { cart, priced: empty ? null : state.priced, loading: !empty && state.key !== key, error: empty ? "" : state.error };
}
