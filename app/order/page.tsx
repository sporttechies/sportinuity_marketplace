import type { Metadata } from "next";
import OrderLookup from "@/components/order-lookup";

export const metadata: Metadata = { title: "Track an order", robots: { index: false } };

export default function OrderPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8">
      <h1 className="mb-2 text-center text-3xl font-black tracking-tight">Track an order</h1>
      <p className="mb-6 text-center text-slate-600">Enter your order number and the email or phone you ordered with.</p>
      <OrderLookup />
    </main>
  );
}
