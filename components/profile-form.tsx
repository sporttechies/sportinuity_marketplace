"use client";

import { useState } from "react";
import { account } from "@/lib/api";
import { useAuth } from "./auth";
import { btnDark, inputCls, labelCls } from "./ui";

export default function ProfileForm() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? ""); const [phone, setPhone] = useState(user?.phone ?? "");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [msg, setMsg] = useState<{ k: "p" | "w"; ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try { setUser(await account.updateProfile({ name: name.trim(), phone: phone.trim() || null })); setMsg({ k: "p", ok: true, t: "Saved." }); }
    catch (err) { setMsg({ k: "p", ok: false, t: err instanceof Error ? err.message : "Couldn't save" }); }
    finally { setBusy(false); }
  }
  async function savePw(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try { await account.changePassword({ currentPassword: pw.currentPassword || undefined, newPassword: pw.newPassword }); if (user) setUser({ ...user, hasPassword: true }); setPw({ currentPassword: "", newPassword: "" }); setMsg({ k: "w", ok: true, t: "Password changed." }); }
    catch (err) { setMsg({ k: "w", ok: false, t: err instanceof Error ? err.message : "Couldn't change password" }); }
    finally { setBusy(false); }
  }
  const Note = ({ k }: { k: "p" | "w" }) => msg?.k === k ? <p role={msg.ok ? "status" : "alert"} className={`text-sm font-semibold ${msg.ok ? "text-[#1c673e]" : "text-red-700"}`}>{msg.t}</p> : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={saveProfile} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <h2 className="text-lg font-black">Your details</h2>
        <div><label className={labelCls} htmlFor="pn">Full name</label><input id="pn" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} /></div>
        <div><label className={labelCls} htmlFor="pe">Email</label><input id="pe" className={`${inputCls} bg-slate-50`} value={user?.email ?? ""} disabled /></div>
        <div><label className={labelCls} htmlFor="pp">Phone</label><input id="pp" type="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <Note k="p" /><button disabled={busy} className={btnDark}>Save</button>
      </form>
      <form onSubmit={savePw} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <h2 className="text-lg font-black">{user?.hasPassword === false ? "Set a password" : "Change password"}</h2>
        {user?.hasPassword === false ? <p className="text-sm text-slate-600">You signed in with Google. Add a password if you&apos;d also like to sign in with your email.</p>
          : <div><label className={labelCls} htmlFor="cp">Current password</label><input id="cp" type="password" autoComplete="current-password" className={inputCls} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>}
        <div><label className={labelCls} htmlFor="np">New password</label><input id="np" type="password" autoComplete="new-password" className={inputCls} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required minLength={8} /></div>
        <Note k="w" /><button disabled={busy} className={btnDark}>{user?.hasPassword === false ? "Set password" : "Change password"}</button>
      </form>
    </div>
  );
}
