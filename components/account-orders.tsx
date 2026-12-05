"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { account, type OrderSummary } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusPill } from "./order-view";
import { btnDark, inputCls, labelCls } from "./ui";

export default function AccountOrders() {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState("");
  const [ref, setRef] = useState(""); const [contact, setContact] = useState("");
  const [claimMsg, setClaimMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => account.orders().then(setOrders).catch((e) => setError(e instanceof Error ? e.message : "Couldn't load orders")), []);
  useEffect(() => { void load(); }, [load]);

  async function claim(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setClaimMsg(null);
    try { await account.claim(ref.trim(), contact.trim()); setClaimMsg({ ok: true, text: `Added ${ref.trim().toUpperCase()} to your account.` }); setRef(""); setContact(""); await load(); }
    catch (err) { setClaimMsg({ ok: false, text: err instanceof Error ? err.message : "Couldn't add that order" }); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-8">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}
      {orders === null && !error ? <p className="text-slate-500" role="status">Loading…</p>
        : orders && orders.length === 0 ? <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-slate-200"><p className="font-black">No orders yet</p><p className="mt-1 text-sm text-slate-600">Orders you place while signed in will show here.</p><Link href="/products" className="mt-4 inline-block font-bold text-[#007cc2] underline">Browse products</Link></div>
        : (
          <ul className="space-y-3">
            {orders?.map((o) => (
              <li key={o.reference}><Link href={`/account/orders/${o.reference}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-5 ring-1 ring-slate-200 hover:ring-[#007cc2]">
                <span><span className="block font-black">{o.reference}</span><span className="text-sm text-slate-500">{formatDateTime(o.createdAt)} · {o.itemCount} item{o.itemCount === 1 ? "" : "s"}</span></span>
                <span className="flex items-center gap-4"><span className="font-black">{formatMoney(o.totalCents, o.currency)}</span><StatusPill s={o.status} /></span>
              </Link></li>
            ))}
          </ul>
        )}

      <form onSubmit={claim} className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <h2 className="text-lg font-black">Ordered as a guest before?</h2>
        <p className="mt-1 text-sm text-slate-600">Add that order to your account with its order number and the email or phone you used.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div><label className={labelCls} htmlFor="cr">Order number</label><input id="cr" className={inputCls} placeholder="SO-1001" value={ref} onChange={(e) => setRef(e.target.value)} required /></div>
          <div><label className={labelCls} htmlFor="cc">Email or phone</label><input id="cc" className={inputCls} value={contact} onChange={(e) => setContact(e.target.value)} required /></div>
          <button disabled={busy} className={btnDark}>{busy ? "Adding…" : "Add order"}</button>
        </div>
        {claimMsg && <p role={claimMsg.ok ? "status" : "alert"} className={`mt-3 text-sm font-semibold ${claimMsg.ok ? "text-[#1c673e]" : "text-red-700"}`}>{claimMsg.text}</p>}
      </form>
    </div>
  );
}
