import type { Metadata } from "next";
import OrderView from "@/components/order-view";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderDetailPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
      <OrderView reference={decodeURIComponent(reference)} />
    </main>
  );
}
