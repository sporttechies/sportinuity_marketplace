import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductListItem } from "@/lib/api";
import { priceRange } from "@/lib/format";

export default function ProductCard({ p }: { p: ProductListItem }) {
  return (
    <Link href={`/products/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        {p.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.coverUrl} alt={p.name} loading="lazy" className="size-full object-cover transition duration-300 group-hover:scale-105" />
        ) : <span className="grid size-full place-items-center text-slate-300"><ImageOff className="size-8" /></span>}
        {p.onSale && <span className="absolute left-3 top-3 rounded-full bg-[#d0ee27] px-3 py-1 text-xs font-black uppercase tracking-wide text-[#102331]">Sale</span>}
        {!p.inStock && <span className="absolute right-3 top-3 rounded-full bg-[#102331]/90 px-3 py-1 text-xs font-bold text-white">Sold out</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="truncate text-xs font-bold uppercase tracking-[.12em] text-[#17633e]">{p.vendor?.name ?? "Sportinuity"}</p>
        <h3 className="mt-1 line-clamp-2 font-black leading-snug text-[#102331] group-hover:text-[#007cc2]">{p.name}</h3>
        <p className="mt-auto pt-3 text-lg font-black text-[#102331]">{priceRange(p.priceFromCents, p.priceToCents, p.currency)}</p>
      </div>
    </Link>
  );
}
