"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OrderLookup() {
  const router = useRouter();
  const [ref, setRef] = useState("");
  const [contact, setContact] = useState("");
  function go(e: React.FormEvent) {
    e.preventDefault();
    const r = ref.trim().toUpperCase();
    try { sessionStorage.setItem(`sportinuity_order_${r}`, contact.trim()); } catch { /* ignore */ }
    router.push(`/order/${encodeURIComponent(r)}`);
  }
  const cls = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-[#007cc2] focus:ring-4 focus:ring-[#007cc2]/15";
  return (
    <form onSubmit={go} className="mx-auto max-w-md space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
      <div><label htmlFor="ref" className="mb-1.5 block text-sm font-bold">Order number</label><input id="ref" className={cls} placeholder="SO-1001" value={ref} onChange={(e) => setRef(e.target.value)} required /></div>
      <div><label htmlFor="contact" className="mb-1.5 block text-sm font-bold">Email or phone used on the order</label><input id="contact" className={cls} value={contact} onChange={(e) => setContact(e.target.value)} required /></div>
      <button className="h-12 w-full rounded-xl bg-[#102331] font-bold text-white hover:bg-[#17394f]">Find my order</button>
    </form>
  );
}
