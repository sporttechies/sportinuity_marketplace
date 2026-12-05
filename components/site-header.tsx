"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Search, ShoppingBag, User } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useAuth } from "./auth";
import { MAIN_SITE_URL } from "@/lib/format";

function SearchBox() {
  const q = useSearchParams().get("q") ?? "";
  return (
    <form action="/products" role="search" className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input key={q} name="q" defaultValue={q} aria-label="Search the shop" placeholder="Search kit, gear, merchandise" className="h-11 w-full rounded-full border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#007cc2] focus:ring-4 focus:ring-[#007cc2]/15" />
    </form>
  );
}

export default function SiteHeader() {
  const { count } = useCart();
  const { user, ready } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="bg-[#102331] text-xs text-white/80">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-1.5 sm:px-8">
          <a href={MAIN_SITE_URL} className="inline-flex items-center gap-1.5 font-semibold hover:text-white"><ArrowLeft className="size-3.5" />Sportinuity.com</a>
          <span className="hidden sm:inline">Guest checkout · pay by invoice</span>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:gap-6 sm:px-8">
        <Link href="/" className="shrink-0 leading-tight">
          <span className="block text-xl font-extrabold tracking-tight text-[#007cc2]">Sportinuity</span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#17633e]">Shop</span>
        </Link>
        <div className="mx-auto hidden max-w-xl flex-1 md:block"><Suspense fallback={null}><SearchBox /></Suspense></div>
        <nav aria-label="Shop" className="ml-auto flex items-center gap-1 text-sm font-semibold">
          <Link href="/products" className="rounded-full px-3.5 py-2 text-slate-700 hover:bg-slate-100">All products</Link>
          <Link href="/order" className="hidden rounded-full px-3.5 py-2 text-slate-700 hover:bg-slate-100 sm:block">Track order</Link>
          <Link href={user ? "/account" : "/account/login"} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-slate-700 hover:bg-slate-100" aria-label={user ? "Your account" : "Sign in"}>
            <User className="size-4" /><span className="hidden max-w-[9rem] truncate sm:inline">{ready && user ? user.name.split(" ")[0] : "Sign in"}</span>
          </Link>
          <Link href="/cart" className="relative inline-flex items-center gap-2 rounded-full bg-[#102331] px-4 py-2 text-white hover:bg-[#17394f]" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            <ShoppingBag className="size-4" />Cart
            {count > 0 && <span className="grid min-w-5 place-items-center rounded-full bg-[#d0ee27] px-1.5 text-[11px] font-black text-[#102331]">{count}</span>}
          </Link>
        </nav>
      </div>
      <div className="px-4 pb-3 md:hidden"><Suspense fallback={null}><SearchBox /></Suspense></div>
    </header>
  );
}
