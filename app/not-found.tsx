import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-[.2em] text-[#17633e]">404</p>
      <h1 className="mt-2 text-3xl font-black">We couldn&apos;t find that page</h1>
      <p className="mt-3 text-slate-600">It may have been removed or sold out for good.</p>
      <Link href="/products" className="mt-6 inline-flex h-12 items-center rounded-xl bg-[#d0ee27] px-7 font-black text-[#102331]">Browse products</Link>
    </main>
  );
}
