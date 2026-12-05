"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { account, checkout, shop, type Address, type ShopSettings } from "@/lib/api";
import { countries } from "@/lib/countries";
import { useAuth } from "./auth";
import { usePricedCart } from "./use-priced-cart";
import { formatMoney } from "@/lib/format";

const input = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-[#007cc2] focus:ring-4 focus:ring-[#007cc2]/15";
const label = "mb-1.5 block text-sm font-bold";

export default function CheckoutForm() {
  const router = useRouter();
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const { cart, priced, loading, error } = usePricedCart(method);
  const { user } = useAuth();
  const cs = useMemo(countries, []);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [saveAddr, setSaveAddr] = useState(false);
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", city: "", country: "KE", shipNotes: "", notes: "" });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  // Signed in: fill in details and offer saved addresses (only into fields the buyer hasn't typed in yet).
  useEffect(() => {
    if (!user) return;
    setF((p) => ({ ...p, name: p.name || user.name, email: p.email || user.email, phone: p.phone || user.phone || "" }));
    account.addresses().then((list) => {
      setAddresses(list);
      const d = list.find((a) => a.isDefault);
      if (d) setF((p) => (p.address ? p : { ...p, address: d.address, city: d.city, country: d.country, shipNotes: d.notes ?? "" }));
    }).catch(() => {});
  }, [user]);
  function pickAddress(id: string) {
    const a = addresses.find((x) => x.id === id);
    if (a) setF((p) => ({ ...p, address: a.address, city: a.city, country: a.country, shipNotes: a.notes ?? "" }));
  }

  useEffect(() => { shop.settings().then(setSettings).catch(() => setProblem("Couldn't load shop settings. Please refresh.")); }, []);

  const hasSellerItems = !!priced?.lines.some((l) => l.vendorId);
  const pickupOk = !!settings?.pickupEnabled && !hasSellerItems;
  const deliveryOk = settings?.deliveryEnabled !== false;
  useEffect(() => {
    if (!settings) return;
    if (method === "pickup" && !pickupOk && priced) setMethod("delivery");
    if (method === "delivery" && !deliveryOk && pickupOk) setMethod("pickup");
  }, [settings, pickupOk, deliveryOk, method, priced]);

  if (!cart.items.length) return <div className="rounded-3xl bg-white p-12 text-center ring-1 ring-slate-200"><h2 className="text-xl font-black">Your cart is empty</h2><Link href="/products" className="mt-4 inline-block font-bold text-[#007cc2] underline">Browse products</Link></div>;
  if (error) return <p role="alert" className="rounded-2xl bg-red-50 p-6 text-red-800">{error}</p>;
  if (!priced || !settings) return <p className="p-10 text-center text-slate-500" role="status">Loading…</p>;

  const needsAddress = method === "delivery";
  const canSubmit = priced.ok && !loading && !busy && agree && f.name.trim() && (f.email.trim() || f.phone.trim()) && (!needsAddress || (f.address.trim() && f.city.trim() && f.country));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true); setProblem("");
    try {
      const o = await checkout.placeOrder({
        contactName: f.name.trim(), contactEmail: f.email.trim() || null, contactPhone: f.phone.trim() || null, deliveryMethod: method,
        shipAddress: needsAddress ? f.address.trim() : null, shipCity: needsAddress ? f.city.trim() : null, shipCountry: needsAddress ? f.country.trim() : null,
        shipNotes: needsAddress ? f.shipNotes.trim() || null : null, notes: f.notes.trim() || null, items: cart.items,
      });
      if (user && saveAddr && needsAddress && addresses.length < 10) {
        try { await account.addAddress({ label: f.city.trim().slice(0, 40) || "Address", recipient: f.name.trim(), phone: f.phone.trim() || null, address: f.address.trim(), city: f.city.trim(), country: f.country, notes: f.shipNotes.trim() || null, isDefault: addresses.length === 0 }); } catch { /* the order matters more than the saved address */ }
      }
      const contact = f.email.trim() || f.phone.trim();
      try { sessionStorage.setItem(`sportinuity_order_${o.reference}`, contact); } catch { /* the buyer can still look the order up */ }
      cart.clear();
      router.push(`/order/${o.reference}`);
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "Couldn't place your order.");
      setBusy(false);
    }
  }

  const cur = priced.currency ?? settings.currency;
  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="text-lg font-black">Your details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className={label} htmlFor="name">Full name</label><input id="name" className={input} value={f.name} onChange={set("name")} autoComplete="name" required /></div>
            <div><label className={label} htmlFor="email">Email</label><input id="email" type="email" className={input} value={f.email} onChange={set("email")} autoComplete="email" /></div>
            <div><label className={label} htmlFor="phone">Phone</label><input id="phone" type="tel" className={input} value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>
          </div>
          {!user && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">Ordering often? <Link href="/account/login?next=/checkout" className="font-bold text-[#007cc2] underline">Sign in or create an account</Link> to save your details and see your order history. Or just continue as a guest.</p>}
          <p className="mt-2 text-xs text-slate-500">Give an email or a phone number. You&apos;ll use it with your order number to track the order, and we send the invoice to your email.</p>
        </section>

        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="text-lg font-black">Delivery</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery method">
            {([["delivery", "Delivery", deliveryOk, settings.deliveryInfo ?? ""], ["pickup", "Pickup", pickupOk, hasSellerItems ? "Not available when your cart has items from other sellers." : settings.pickupAddress ?? ""]] as const).map(([k, t, ok, d]) => (
              <label key={k} className={`rounded-2xl border p-4 ${!ok ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${method === k ? "border-[#007cc2] bg-[#e8f4fb]" : "border-slate-200"}`}>
                <input type="radio" name="method" className="sr-only" checked={method === k} disabled={!ok} onChange={() => setMethod(k)} />
                <span className="block font-black">{t}</span><span className="mt-1 block text-sm text-slate-600">{d}</span>
              </label>
            ))}
          </div>
          {needsAddress && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {addresses.length > 0 && (
                <div className="sm:col-span-2"><label className={label} htmlFor="saved">Use a saved address</label>
                  <select id="saved" className={input} defaultValue="" onChange={(e) => pickAddress(e.target.value)}><option value="">Choose…</option>{addresses.map((a) => <option key={a.id} value={a.id}>{a.label} — {a.address}, {a.city}</option>)}</select></div>
              )}
              <div className="sm:col-span-2"><label className={label} htmlFor="addr">Address</label><input id="addr" className={input} value={f.address} onChange={set("address")} autoComplete="street-address" required /></div>
              <div><label className={label} htmlFor="city">City</label><input id="city" className={input} value={f.city} onChange={set("city")} autoComplete="address-level2" required /></div>
              <div><label className={label} htmlFor="country">Country</label><select id="country" className={input} value={f.country} onChange={(e) => setF((p) => ({ ...p, country: e.target.value }))} autoComplete="country">{cs.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></div>
              <div className="sm:col-span-2"><label className={label} htmlFor="sn">Delivery notes (optional)</label><input id="sn" className={input} value={f.shipNotes} onChange={set("shipNotes")} /></div>
              {user && <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" className="size-4" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} />Save this address to my account</label>}
            </div>
          )}
          {method === "pickup" && settings.pickupInstructions && <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">{settings.pickupInstructions}</p>}
        </section>

        <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="text-lg font-black">Payment</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">We&apos;ll send you an invoice with bank transfer details. Your items are reserved for you until it is paid.</p>
          <label className={`${label} mt-4`} htmlFor="notes">Note to us (optional)</label>
          <textarea id="notes" rows={2} className="w-full rounded-xl border border-slate-200 p-3.5 text-sm outline-none focus:border-[#007cc2] focus:ring-4 focus:ring-[#007cc2]/15" value={f.notes} onChange={set("notes")} />
        </section>
      </div>

      <aside className="h-fit rounded-3xl bg-white p-6 ring-1 ring-slate-200 lg:sticky lg:top-32">
        <h2 className="text-lg font-black">Order summary</h2>
        <ul className="mt-4 divide-y divide-slate-100 text-sm">
          {priced.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-3 py-2.5">
              <span><span className="font-semibold">{l.quantity} × {l.productName}</span>{l.variantName && <span className="text-slate-500"> · {l.variantName}</span>}{l.issue && <span className="block font-semibold text-red-700">{l.issue}</span>}</span>
              {l.lineTotalCents !== undefined && <span className="font-bold">{formatMoney(l.lineTotalCents, cur)}</span>}
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-bold">{formatMoney(priced.subtotalCents, cur)}</dd></div>
          <div className="flex justify-between"><dt>{method === "pickup" ? "Pickup" : "Delivery"}</dt><dd className="font-bold">{priced.deliveryFeeCents === null ? "—" : priced.deliveryFeeCents === 0 ? "Free" : formatMoney(priced.deliveryFeeCents, cur)}</dd></div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-base"><dt className="font-black">Total</dt><dd className="font-black">{formatMoney(priced.totalCents, cur)}</dd></div>
        </dl>
        {priced.shippingIssue && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{priced.shippingIssue}</p>}
        {priced.mixedCurrencies && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">Items in different currencies can&apos;t be ordered together.</p>}
        <label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4" /><span>I understand I&apos;ll pay by invoice, and that items from other sellers are sent by those sellers.</span></label>
        {problem && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{problem}</p>}
        <button disabled={!canSubmit} className="mt-4 h-12 w-full rounded-xl bg-[#d0ee27] font-black text-[#102331] hover:bg-[#c2e015] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400">{busy ? "Placing order…" : "Place order"}</button>
        <Link href="/cart" className="mt-3 block text-center text-sm font-semibold text-slate-500 hover:text-[#007cc2]">Back to cart</Link>
      </aside>
    </form>
  );
}
