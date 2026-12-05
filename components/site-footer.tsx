import Link from "next/link";
import { MAIN_SITE_URL, SELLER_URL } from "@/lib/format";

export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#102331] text-sm text-white/80">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <p className="text-lg font-extrabold text-white">Sportinuity Shop</p>
          <p className="mt-2 max-w-xs leading-6">Sports kit, gear and merchandise from Sportinuity and trusted sellers.</p>
        </div>
        <div>
          <p className="font-bold text-white">Shop</p>
          <ul className="mt-3 space-y-2"><li><Link href="/products" className="hover:text-white">All products</Link></li><li><Link href="/cart" className="hover:text-white">Your cart</Link></li><li><Link href="/order" className="hover:text-white">Track an order</Link></li><li><Link href="/account" className="hover:text-white">Your account</Link></li></ul>
        </div>
        <div>
          <p className="font-bold text-white">Sell with us</p>
          <ul className="mt-3 space-y-2"><li><a href={`${SELLER_URL}/register`} className="hover:text-white">Become a seller</a></li><li><a href={SELLER_URL} className="hover:text-white">Seller sign in</a></li></ul>
        </div>
        <div>
          <p className="font-bold text-white">Sportinuity</p>
          <ul className="mt-3 space-y-2"><li><a href={MAIN_SITE_URL} className="hover:text-white">Sports travel &amp; logistics</a></li><li><a href={`${MAIN_SITE_URL}/events`} className="hover:text-white">Events</a></li></ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} Sportinuity. Items sold by other sellers are sent directly by them.</div>
    </footer>
  );
}
