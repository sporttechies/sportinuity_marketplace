import Link from "next/link";
import { ArrowRight, FileText, Store, Truck } from "lucide-react";
import { shop, type Category, type ProductListItem } from "@/lib/api";
import ProductCard from "@/components/product-card";

export const revalidate = 60;

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try { return await p; } catch { return fallback; }
}

export default async function HomePage() {
  const [featured, latest, categories] = await Promise.all([
    safe(shop.products({ featured: true, limit: 8 }), { data: [] as ProductListItem[], total: 0 }),
    safe(shop.products({ sort: "newest", limit: 8 }), { data: [] as ProductListItem[], total: 0 }),
    safe(shop.categories(), [] as Category[]),
  ]);
  const picks = featured.data.length ? featured.data : latest.data;

  return (
    <main>
      <section className="bg-[#102331] text-white">
        <div className="mx-auto grid max-w-[1400px] items-center gap-8 px-4 py-14 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[.2em] text-[#d0ee27]">Sportinuity Shop</p>
            <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">Kit, gear and merchandise for the game.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/75">From Sportinuity and trusted sellers. One cart, one invoice, and each seller sends their own items.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#d0ee27] px-7 font-black text-[#102331] hover:bg-[#c2e015]">Shop all products<ArrowRight className="size-4" /></Link>
              <Link href="/order" className="inline-flex h-12 items-center rounded-xl border border-white/25 px-7 font-bold hover:bg-white/10">Track an order</Link>
            </div>
          </div>
          <ul className="grid gap-3 text-sm sm:grid-cols-3 lg:grid-cols-1">
            {[[FileText, "Pay by invoice", "Order as a guest, then pay by bank transfer."], [Store, "Trusted sellers", "Every seller is approved by Sportinuity."], [Truck, "Delivery or pickup", "Tracking shown on your order page."]].map(([Icon, t, d]) => {
              const I = Icon as typeof Truck;
              return <li key={t as string} className="flex gap-3 rounded-2xl bg-white/10 p-4"><I className="mt-0.5 size-5 shrink-0 text-[#d0ee27]" /><span><strong className="block">{t as string}</strong><span className="text-white/70">{d as string}</span></span></li>;
            })}
          </ul>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-8">
          <h2 className="text-2xl font-black">Shop by category</h2>
          <ul className="mt-5 flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.slug}><Link href={`/products?category=${c.slug}`} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold ring-1 ring-slate-200 hover:ring-[#007cc2]">{c.name}<span className="text-xs font-semibold text-slate-400">{c.productCount}</span></Link></li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-black">{featured.data.length ? "Featured" : "Latest products"}</h2>
          <Link href="/products" className="text-sm font-bold text-[#007cc2] hover:underline">See everything</Link>
        </div>
        {picks.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{picks.map((p) => <li key={p.slug}><ProductCard p={p} /></li>)}</ul>
        ) : <p className="mt-5 rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">Products are on their way. Please check back soon.</p>}
      </section>
    </main>
  );
}
