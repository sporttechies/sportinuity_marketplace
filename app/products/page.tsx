import type { Metadata } from "next";
import Link from "next/link";
import { shop, type Category, type ProductListItem } from "@/lib/api";
import ProductCard from "@/components/product-card";

export const metadata: Metadata = { title: "All products", description: "Browse sports kit, gear and merchandise." };
export const dynamic = "force-dynamic";

const PAGE = 24;
const SORTS = [["newest", "Newest"], ["price_asc", "Price: low to high"], ["price_desc", "Price: high to low"], ["name", "Name"]];

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const q = sp.q?.trim() || undefined;
  const category = sp.category || undefined;
  const vendor = sp.seller || undefined;
  const sort = sp.sort && SORTS.some(([k]) => k === sp.sort) ? sp.sort : "newest";
  const offset = Math.max(0, parseInt(sp.offset ?? "0", 10) || 0);

  let data: ProductListItem[] = [], total = 0, categories: Category[] = [], error = "";
  try {
    [{ data, total }, categories] = await Promise.all([shop.products({ q, category, vendor, sort, limit: PAGE, offset }), shop.categories()]);
  } catch (e) { error = e instanceof Error ? e.message : "Couldn't load products."; }

  const href = (o: number) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q); if (category) p.set("category", category); if (vendor) p.set("seller", vendor); if (sort !== "newest") p.set("sort", sort); if (o) p.set("offset", String(o));
    const s = p.toString();
    return `/products${s ? `?${s}` : ""}`;
  };
  const active = categories.find((c) => c.slug === category);

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8">
      <h1 className="text-3xl font-black tracking-tight">{q ? `Results for “${q}”` : active ? active.name : "All products"}</h1>
      <form className="mt-5 flex flex-wrap items-center gap-3" action="/products">
        {q && <input type="hidden" name="q" value={q} />}
        {vendor && <input type="hidden" name="seller" value={vendor} />}
        <select name="category" defaultValue={category ?? ""} aria-label="Category" className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name} ({c.productCount})</option>)}
        </select>
        <select name="sort" defaultValue={sort} aria-label="Sort by" className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold">
          {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <button className="h-11 rounded-xl bg-[#102331] px-5 text-sm font-bold text-white hover:bg-[#17394f]">Apply</button>
        {(q || category || vendor) && <Link href="/products" className="text-sm font-bold text-[#007cc2] hover:underline">Clear filters</Link>}
        <p className="ml-auto text-sm text-slate-500">{total} product{total === 1 ? "" : "s"}</p>
      </form>

      {error ? <p role="alert" className="mt-8 rounded-2xl bg-red-50 p-6 text-red-800">{error}</p>
        : data.length === 0 ? <p className="mt-8 rounded-2xl bg-white p-10 text-center text-slate-500 ring-1 ring-slate-200">No products found. Try a different search or <Link href="/products" className="font-bold text-[#007cc2] underline">see everything</Link>.</p>
        : <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{data.map((p) => <li key={p.slug}><ProductCard p={p} /></li>)}</ul>}

      {total > PAGE && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-between">
          {offset > 0 ? <Link href={href(Math.max(0, offset - PAGE))} className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold ring-1 ring-slate-200 hover:ring-[#007cc2]">Previous</Link> : <span />}
          <span className="text-sm text-slate-500">{offset + 1}–{Math.min(offset + PAGE, total)} of {total}</span>
          {offset + PAGE < total ? <Link href={href(offset + PAGE)} className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold ring-1 ring-slate-200 hover:ring-[#007cc2]">Next</Link> : <span />}
        </nav>
      )}
    </main>
  );
}
