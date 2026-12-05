import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8">
      <h1 className="mb-6 text-3xl font-black tracking-tight">Checkout</h1>
      <CheckoutForm />
    </main>
  );
}
