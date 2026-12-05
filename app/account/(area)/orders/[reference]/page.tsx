import OrderView from "@/components/order-view";

export default async function AccountOrderPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  return <OrderView reference={decodeURIComponent(reference)} />;
}
