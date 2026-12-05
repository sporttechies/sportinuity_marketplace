"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, ImageOff, Minus, Plus } from "lucide-react";
import type { ProductDetail } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";

/** Photo gallery, variant picker and "add to cart" for one product. */
export default function ProductView({ product }: { product: ProductDetail }) {
  const { add } = useCart();
  const firstBuyable = product.variants.find((v) => v.inStock) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstBuyable?.id ?? "");
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [added, setAdded] = useState(false);
  const v = useMemo(() => product.variants.find((x) => x.id === variantId), [product.variants, variantId]);
  const imgs = product.images;
  const max = v ? Math.max(1, v.maxQuantity) : 1;

  function pick(id: string) { setVariantId(id); setQty(1); setAdded(false); }
  function addToCart() {
    if (!v || !v.inStock) return;
    add(v.id, Math.min(qty, max));
    setAdded(true);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div>
        <div className="aspect-square overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
          {imgs[photo] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imgs[photo].url} alt={imgs[photo].alt || product.name} className="size-full object-cover" />
          ) : <span className="grid size-full place-items-center text-slate-300"><ImageOff className="size-10" /></span>}
        </div>
        {imgs.length > 1 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {imgs.map((i, n) => (
              <li key={i.url}>
                <button onClick={() => setPhoto(n)} aria-label={`Photo ${n + 1}`} aria-current={n === photo} className={`size-16 overflow-hidden rounded-xl ring-2 transition ${n === photo ? "ring-[#007cc2]" : "ring-transparent hover:ring-slate-300"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.url} alt="" className="size-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <p className="text-sm font-bold uppercase tracking-[.14em] text-[#17633e]">
          {product.category ? <Link href={`/products?category=${product.category.slug}`} className="hover:underline">{product.category.name}</Link> : "Sportinuity Shop"}
        </p>
        <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{product.name}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sold by {product.vendor ? <Link href={`/sellers/${product.vendor.slug}`} className="font-bold text-[#007cc2] hover:underline">{product.vendor.name}</Link> : <strong>Sportinuity</strong>}
          {product.brand ? ` · ${product.brand}` : ""}
        </p>
        {product.summary && <p className="mt-4 text-lg leading-7 text-slate-600">{product.summary}</p>}

        {v && (
          <p className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-black">{formatMoney(v.priceCents, product.currency)}</span>
            {v.compareAtCents && <span className="text-lg text-slate-400 line-through">{formatMoney(v.compareAtCents, product.currency)}</span>}
          </p>
        )}

        {product.variants.length > 1 && (
          <fieldset className="mt-6">
            <legend className="text-sm font-bold">Choose an option</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((x) => (
                <button key={x.id} type="button" onClick={() => pick(x.id)} disabled={!x.inStock} aria-pressed={x.id === variantId}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:text-slate-300 disabled:line-through ${x.id === variantId ? "border-[#007cc2] bg-[#e8f4fb] text-[#007cc2]" : "border-slate-200 bg-white hover:border-slate-400"}`}>
                  {x.name}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {v && (
          <div className="mt-6 space-y-4">
            {v.inStock && v.available !== null && <p className="text-sm font-semibold text-[#a36a00]">Only {v.available} left</p>}
            {!v.inStock && <p className="text-sm font-semibold text-red-700">Sold out</p>}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white" role="group" aria-label="Quantity">
                <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={!v.inStock || qty <= 1} className="grid size-11 place-items-center rounded-l-xl hover:bg-slate-50 disabled:text-slate-300"><Minus className="size-4" /></button>
                <span className="w-10 text-center font-bold" aria-live="polite">{v.inStock ? qty : 0}</span>
                <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={!v.inStock || qty >= max} className="grid size-11 place-items-center rounded-r-xl hover:bg-slate-50 disabled:text-slate-300"><Plus className="size-4" /></button>
              </div>
              <button type="button" onClick={addToCart} disabled={!v.inStock} className="h-11 flex-1 rounded-xl bg-[#d0ee27] px-6 font-black text-[#102331] transition hover:bg-[#c2e015] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:flex-none">
                {v.inStock ? "Add to cart" : "Sold out"}
              </button>
            </div>
            {added && (
              <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-[#eaf5ee] px-4 py-3 text-sm font-semibold text-[#1c673e]">
                <span className="inline-flex items-center gap-1.5"><Check className="size-4" />Added to your cart</span>
                <Link href="/cart" className="underline">View cart</Link>
                <Link href="/checkout" className="underline">Checkout</Link>
              </p>
            )}
          </div>
        )}

        {product.description && (
          <section className="mt-10 border-t border-slate-200 pt-6">
            <h2 className="text-lg font-black">About this product</h2>
            <p className="mt-2 whitespace-pre-line leading-7 text-slate-600">{product.description}</p>
          </section>
        )}
        {product.vendor && <p className="mt-6 rounded-xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">This item is sold and sent by {product.vendor.name}. You pay Sportinuity, and your order is split so each seller sends their own items.</p>}
      </div>
    </div>
  );
}
