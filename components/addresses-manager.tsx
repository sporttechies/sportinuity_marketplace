"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { account, type Address, type AddressInput } from "@/lib/api";
import { countries, countryName } from "@/lib/countries";
import { btnDark, btnPrimary, inputCls, labelCls } from "./ui";

const blank: AddressInput = { label: "", recipient: "", phone: "", address: "", city: "", country: "KE", notes: "" };

export default function AddressesManager() {
  const [list, setList] = useState<Address[] | null>(null);
  const [editing, setEditing] = useState<{ id: string | null; v: AddressInput & { isDefault?: boolean } } | null>(null);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const cs = useMemo(countries, []);
  const load = useCallback(() => account.addresses().then(setList).catch((e) => setError(e instanceof Error ? e.message : "Couldn't load addresses")), []);
  useEffect(() => { void load(); }, [load]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!editing) return;
    setBusy(true); setError("");
    const v = { ...editing.v, phone: editing.v.phone || null, notes: editing.v.notes || null };
    try { if (editing.id) await account.updateAddress(editing.id, v); else await account.addAddress(v); setEditing(null); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Couldn't save"); }
    finally { setBusy(false); }
  }
  async function remove(id: string) {
    if (!confirm("Delete this address?")) return;
    try { await account.removeAddress(id); await load(); } catch (err) { setError(err instanceof Error ? err.message : "Couldn't delete"); }
  }
  const set = (k: keyof AddressInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setEditing((p) => p && { ...p, v: { ...p.v, [k]: e.target.value } });

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
      {!editing && <button onClick={() => { setError(""); setEditing({ id: null, v: blank }); }} className={btnDark}>Add an address</button>}

      {editing && (
        <form onSubmit={save} className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:grid-cols-2">
          <h2 className="text-lg font-black sm:col-span-2">{editing.id ? "Edit address" : "New address"}</h2>
          <div><label className={labelCls} htmlFor="al">Name this address</label><input id="al" className={inputCls} placeholder="Home" value={editing.v.label} onChange={set("label")} required maxLength={40} /></div>
          <div><label className={labelCls} htmlFor="ar">Recipient</label><input id="ar" className={inputCls} value={editing.v.recipient} onChange={set("recipient")} required /></div>
          <div className="sm:col-span-2"><label className={labelCls} htmlFor="aa">Street address</label><input id="aa" className={inputCls} value={editing.v.address} onChange={set("address")} required /></div>
          <div><label className={labelCls} htmlFor="ac">City</label><input id="ac" className={inputCls} value={editing.v.city} onChange={set("city")} required /></div>
          <div><label className={labelCls} htmlFor="ak">Country</label><select id="ak" className={inputCls} value={editing.v.country} onChange={set("country")}>{cs.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></div>
          <div><label className={labelCls} htmlFor="ap">Phone (optional)</label><input id="ap" type="tel" className={inputCls} value={editing.v.phone ?? ""} onChange={set("phone")} /></div>
          <div><label className={labelCls} htmlFor="an">Delivery notes (optional)</label><input id="an" className={inputCls} value={editing.v.notes ?? ""} onChange={set("notes")} /></div>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" className="size-4" checked={!!editing.v.isDefault} onChange={(e) => setEditing((p) => p && { ...p, v: { ...p.v, isDefault: e.target.checked } })} />Use as my default address</label>
          <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Save address"}</button><button type="button" onClick={() => setEditing(null)} className="h-11 rounded-xl px-5 text-sm font-bold text-slate-600 hover:bg-slate-100">Cancel</button></div>
        </form>
      )}

      {list === null ? <p className="text-slate-500">Loading…</p> : list.length === 0 && !editing ? <p className="rounded-3xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">No saved addresses yet. Saved addresses fill in checkout for you.</p> : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((a) => (
            <li key={a.id} className="rounded-2xl bg-white p-5 text-sm ring-1 ring-slate-200">
              <p className="flex items-center gap-2 font-black">{a.label}{a.isDefault && <span className="rounded-full bg-[#e8f4fb] px-2.5 py-0.5 text-xs font-bold text-[#007cc2]">Default</span>}</p>
              <p className="mt-2 leading-6 text-slate-600">{a.recipient}<br />{a.address}<br />{a.city}, {countryName(a.country)}{a.phone && <><br />{a.phone}</>}{a.notes && <><br /><em>{a.notes}</em></>}</p>
              <div className="mt-3 flex gap-4 font-bold"><button onClick={() => { setError(""); setEditing({ id: a.id, v: { label: a.label, recipient: a.recipient, phone: a.phone ?? "", address: a.address, city: a.city, country: a.country, notes: a.notes ?? "", isDefault: a.isDefault } }); }} className="text-[#007cc2] hover:underline">Edit</button><button onClick={() => remove(a.id)} className="text-red-700 hover:underline">Delete</button></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
