"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Package } from "lucide-react";
import { account, checkout, getToken, type PublicOrder } from "@/lib/api";
import { countryName } from "@/lib/countries";
import { formatDateTime, formatMoney } from "@/lib/format";

const TONE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900", paid: "bg-sky-100 text-sky-900", shipped: "bg-indigo-100 text-indigo-900", completed: "bg-green-100 text-green-900", cancelled: "bg-slate-200 text-slate-700",
};
const LABEL: Record<string, string> = { pending: "Waiting for payment", paid: "Paid", shipped: "Sent", completed: "Completed", cancelled: "Cancelled" };
export const StatusPill = ({ s }: { s: string }) => <span className={`rounded-full px-3 py-1 text-xs font-bold ${TONE[s] ?? ""}`}>{LABEL[s] ?? s}</span>;

export default function OrderView({ reference }: { reference: string }) {
  const [contact, setContact] = useState<string | null>(null);
  const [viaAccount, setViaAccount] = useState(false);
  const [order, setOrder] = useState<PublicOrder | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState("");
  const [busy, setBusy] = useState(false);

  const fetchOrder = useCallback(async (c: string) => {
    setBusy(true); setError("");
    try { const o = await checkout.lookup(reference, c); setOrder(o); setContact(c); try { sessionStorage.setItem(`sportinuity_order_${reference}`, c); } catch { /* ignore */ } }
    catch (e) { setOrder(null); setContact(""); setError(e instanceof Error ? e.message : "Couldn't find that order"); }
    finally { setBusy(false); }
  }, [reference]);

  useEffect(() => {
    let live = true;
    const guest = () => {
      let saved = "";
      try { saved = sessionStorage.getItem(`sportinuity_order_${reference}`) ?? ""; } catch { /* ignore */ }
      if (saved) void fetchOrder(saved); else setContact("");
    };
    if (getToken()) {
      account.order(reference).then((o) => { if (live) { setOrder(o); setViaAccount(true); } }).catch(() => live && guest());
    } else guest();
    return () => { live = false; };
  }, [reference, fetchOrder]);

  async function pdf() {
    if (!order || (!contact && !viaAccount)) return;
    try {
      const blob = viaAccount ? await account.invoicePdf(order.reference) : await checkout.invoicePdf(order.reference, contact!);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = `${order.invoice?.number ?? order.reference}.pdf`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (e) { setError(e instanceof Error ? e.message : "Couldn't open the invoice"); }
  }

  if (!order) {
    return (
      <form onSubmit={(e) => { e.preventDefault(); void fetchOrder(asking.trim()); }} className="mx-auto max-w-md space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <h1 className="text-xl font-black">Order {reference}</h1>
        <p className="text-sm text-slate-600">Enter the email or phone you used on this order to see it.</p>
        <input aria-label="Email or phone" value={asking} onChange={(e) => setAsking(e.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-[#007cc2] focus:ring-4 focus:ring-[#007cc2]/15" />
        {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
        <button disabled={busy || contact === null} className="h-12 w-full rounded-xl bg-[#102331] font-bold text-white disabled:opacity-60">{busy ? "Looking…" : "Show my order"}</button>
      </form>
    );
  }

  const cur = order.currency;
  const multi = order.shipments.length > 1;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <div>
          <p className="text-sm font-bold uppercase tracking-[.14em] text-[#17633e]">Thank you</p>
          <h1 className="text-3xl font-black tracking-tight">Order {order.reference}</h1>
          <p className="mt-1 text-sm text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex flex-col items-end gap-3"><StatusPill s={order.status} />{order.invoice && <button onClick={pdf} className="inline-flex items-center gap-2 rounded-xl bg-[#102331] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#17394f]"><Download className="size-4" />Invoice {order.invoice.number}</button>}</div>
      </header>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}

      {order.status === "pending" && (
        <section className="rounded-3xl bg-[#fffbe6] p-6 ring-1 ring-amber-200">
          <h2 className="font-black">Pay by bank transfer</h2>
          {order.invoice ? (
            <p className="mt-1 text-sm leading-6 text-slate-700">Download your invoice for the bank details and pay <strong>{formatMoney(order.totalCents, cur)}</strong>, using {order.invoice.number} as the reference. We start preparing your order as soon as payment is confirmed.{order.invoice.dueDate ? ` Due by ${new Date(order.invoice.dueDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.` : ""}</p>
          ) : (
            <p className="mt-1 text-sm leading-6 text-slate-700">We&apos;ll send your invoice with the bank details for <strong>{formatMoney(order.totalCents, cur)}</strong> shortly{order.contactEmail ? ` to ${order.contactEmail}` : ""}. It will also appear on this page. Keep this page&apos;s order number ({order.reference}) handy.</p>
          )}
        </section>
      )}
      {order.status === "cancelled" && order.cancelReason && <p className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">This order was cancelled: {order.cancelReason}</p>}

      <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <h2 className="text-lg font-black">{multi ? "Parcels" : "Items"}</h2>
        {multi && <p className="mt-1 text-sm text-slate-600">Your order comes from {order.shipments.length} sellers, so it arrives in separate parcels.</p>}
        <div className="mt-4 space-y-5">
          {(order.shipments.length ? order.shipments : [null]).map((s) => {
            const items = order.items.filter((i) => (s ? i.shipment === s.reference : true));
            return (
              <div key={s?.reference ?? "all"} className="rounded-2xl border border-slate-200 p-4">
                {s && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-2 font-black"><Package className="size-4 text-[#007cc2]" />{s.sellerName} <span className="text-xs font-semibold text-slate-400">{s.reference}</span></p>
                    <StatusPill s={s.status} />
                  </div>
                )}
                <ul className="divide-y divide-slate-100 text-sm">
                  {items.map((i, n) => (
                    <li key={n} className="flex justify-between gap-3 py-2.5"><span><span className="font-semibold">{i.quantity} × {i.productName}</span>{i.variantName && <span className="text-slate-500"> · {i.variantName}</span>}</span><span className="font-bold">{formatMoney(i.unitPriceCents * i.quantity, cur)}</span></li>
                  ))}
                </ul>
                {s?.trackingInfo && <p className="mt-3 rounded-xl bg-indigo-50 p-3 text-sm text-indigo-900"><strong>Tracking:</strong> {s.trackingInfo}</p>}
                {s?.shippedAt && <p className="mt-2 text-xs text-slate-500">Sent {formatDateTime(s.shippedAt)}</p>}
              </div>
            );
          })}
        </div>
        <dl className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-bold">{formatMoney(order.subtotalCents, cur)}</dd></div>
          <div className="flex justify-between"><dt>{order.deliveryMethod === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="font-bold">{order.deliveryFeeCents ? formatMoney(order.deliveryFeeCents, cur) : "Free"}</dd></div>
          <div className="flex justify-between text-base"><dt className="font-black">Total</dt><dd className="font-black">{formatMoney(order.totalCents, cur)}</dd></div>
        </dl>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 text-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-black">{order.deliveryMethod === "pickup" ? "Pickup" : "Delivery address"}</h2>
          {order.deliveryMethod === "pickup" ? (
            <p className="mt-2 leading-6 text-slate-600">{order.pickup?.address}{order.pickup?.instructions ? ` — ${order.pickup.instructions}` : ""}</p>
          ) : <p className="mt-2 leading-6 text-slate-600">{[order.shipping?.address, order.shipping?.city, countryName(order.shipping?.country)].filter(Boolean).join(", ")}{order.shipping?.notes ? ` (${order.shipping.notes})` : ""}</p>}
        </div>
        <div className="rounded-3xl bg-white p-6 text-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-black">Contact</h2>
          <p className="mt-2 leading-6 text-slate-600">{order.contactName}<br />{order.contactEmail}{order.contactEmail && order.contactPhone ? " · " : ""}{order.contactPhone}</p>
        </div>
      </section>
    </div>
  );
}
