"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TOKEN_KEY } from "@/lib/api";
import { useAuth, RequireSignIn } from "./auth";

const TABS = [["/account", "Orders"], ["/account/addresses", "Addresses"], ["/account/profile", "Profile"]];

export default function AccountShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user } = useAuth();
  return (
    <RequireSignIn>
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm font-bold uppercase tracking-[.14em] text-[#17633e]">Your account</p><h1 className="text-3xl font-black tracking-tight">Hello, {user?.name.split(" ")[0]}</h1></div>
          <button onClick={() => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } window.location.assign("/"); }} className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-white">Sign out</button>
        </div>
        <nav aria-label="Account" className="mt-6 flex gap-1 border-b border-slate-200 text-sm font-bold">
          {TABS.map(([href, t]) => {
            const on = href === "/account" ? path === "/account" || path.startsWith("/account/orders") : path === href;
            return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`-mb-px border-b-2 px-4 py-3 ${on ? "border-[#007cc2] text-[#007cc2]" : "border-transparent text-slate-600 hover:text-slate-900"}`}>{t}</Link>;
          })}
        </nav>
        <div className="mt-8">{children}</div>
      </main>
    </RequireSignIn>
  );
}
