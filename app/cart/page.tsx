import type { Metadata } from "next";
import CartView from "@/components/cart-view";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8">
      <h1 className="mb-6 text-3xl font-black tracking-tight">Your cart</h1>
      <CartView />
    </main>
  );
}
