import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { shop, ApiError, type Seller } from "@/lib/api";
import ProductCard from "@/components/product-card";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<Seller | null> {
  try { return await shop.seller(slug); } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await load((await params).slug).catch(() => null);
  return s ? { title: s.name, description: s.description ?? `Products from ${s.name}` } : { title: "Seller not found" };
}

export default async function SellerPage({ params }: Props) {
  const { slug } = await params;
  const s = await load(slug);
  if (!s) notFound();
  const { data, total } = await shop.products({ vendor: slug, limit: 48 }).catch(() => ({ data: [], total: 0 }));
  const place = [s.city, s.country].filter(Boolean).join(", ");
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-8">
      <header className="flex flex-wrap items-center gap-5 rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
        {s.logoUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.logoUrl} alt="" className="size-20 rounded-2xl object-cover ring-1 ring-slate-200" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold uppercase tracking-[.14em] text-[#17633e]">Seller</p>
          <h1 className="text-3xl font-black tracking-tight">{s.name}</h1>
          {place && <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500"><MapPin className="size-4" />{place}</p>}
          {s.description && <p className="mt-3 max-w-3xl leading-7 text-slate-600">{s.description}</p>}
        </div>
      </header>
      <h2 className="mt-10 text-2xl font-black">Products <span className="text-base font-semibold text-slate-400">{total}</span></h2>
      {data.length ? <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{data.map((p) => <li key={p.slug}><ProductCard p={p} /></li>)}</ul>
        : <p className="mt-5 rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">This seller has no products listed right now.</p>}
    </main>
  );
}
