"use client";

import Link from "next/link";
import { ImageOff, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { usePricedCart } from "./use-priced-cart";
import { formatMoney } from "@/lib/format";

export default function CartView() {
  const { cart, priced, loading, error } = usePricedCart(null);

  if (!cart.items.length) {
    return (
      <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-slate-200">
        <ShoppingBag className="mx-auto size-10 text-slate-300" />
        <h2 className="mt-3 text-xl font-black">Your cart is empty</h2>
        <Link href="/products" className="mt-5 inline-flex h-12 items-center rounded-xl bg-[#d0ee27] px-7 font-black text-[#102331]">Start shopping</Link>
      </div>
    );
  }
  if (error) return <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-800">{error}</p>;
  if (!priced) return <p className="p-10 text-center text-slate-500" role="status">Loading your cart…</p>;

  const blocked = !priced.ok;
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-3">
        {priced.lines.map((l) => (
          <li key={l.variantId} className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="size-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
              {l.imageUrl ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={l.imageUrl} alt="" className="size-full object-cover" /> : <span className="grid size-full place-items-center text-slate-300"><ImageOff className="size-6" /></span>}
            </div>
            <div className="min-w-0 flex-1">
              {l.productSlug ? <Link href={`/products/${l.productSlug}`} className="font-black hover:text-[#007cc2]">{l.productName}</Link> : <span className="font-black">Unavailable item</span>}
              {l.variantName && <p className="text-sm text-slate-500">{l.variantName}</p>}
              <p className="text-xs font-semibold text-[#17633e]">Sold by {l.sellerName ?? "Sportinuity"}</p>
              {l.issue && <p role="alert" className="mt-1 text-sm font-semibold text-red-700">{l.issue}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-lg border border-slate-200" role="group" aria-label="Quantity">
                  <button aria-label="Fewer" onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)} disabled={l.quantity <= 1} className="grid size-9 place-items-center hover:bg-slate-50 disabled:text-slate-300"><Minus className="size-3.5" /></button>
                  <span className="w-8 text-center text-sm font-bold">{l.quantity}</span>
                  <button aria-label="More" onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)} disabled={l.maxQuantity !== undefined && l.quantity >= l.maxQuantity} className="grid size-9 place-items-center hover:bg-slate-50 disabled:text-slate-300"><Plus className="size-3.5" /></button>
                </div>
                <button onClick={() => cart.remove(l.variantId)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-red-700"><Trash2 className="size-4" />Remove</button>
              </div>
            </div>
            {l.lineTotalCents !== undefined && l.currency && <p className="shrink-0 font-black">{formatMoney(l.lineTotalCents, l.currency)}</p>}
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-slate-200 lg:sticky lg:top-32">
        <h2 className="text-lg font-black">Summary</h2>
        {priced.mixedCurrencies && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Your cart has items in different currencies. Please order them separately.</p>}
        {priced.currency && (
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Subtotal</dt><dd className="font-bold">{formatMoney(priced.subtotalCents, priced.currency)}</dd></div>
            <p className="text-xs text-slate-500">Delivery is worked out at checkout.</p>
          </dl>
        )}
        {loading && <p className="mt-3 text-xs text-slate-400" role="status">Updating…</p>}
        {blocked && !priced.mixedCurrencies && <p className="mt-3 text-sm text-red-700">Fix the items marked above to continue.</p>}
        {blocked || loading
          ? <span aria-disabled className="mt-5 grid h-12 cursor-not-allowed place-items-center rounded-xl bg-slate-200 font-black text-slate-400">Checkout</span>
          : <Link href="/checkout" className="mt-5 grid h-12 place-items-center rounded-xl bg-[#d0ee27] font-black text-[#102331] hover:bg-[#c2e015]">Checkout</Link>}
        <button onClick={cart.clear} className="mt-3 w-full text-center text-sm font-semibold text-slate-500 hover:text-red-700">Empty cart</button>
      </aside>
    </div>
  );
}
