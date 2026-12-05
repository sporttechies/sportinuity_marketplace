"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { account } from "@/lib/api";
import Link from "next/link";
import { useAuth } from "./auth";
import GoogleButton from "./google-button";
import { btnPrimary, inputCls, labelCls } from "./ui";

export default function SignInForm() {
  const next = useSearchParams().get("next");
  const { signIn } = useAuth();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  // Only same-site paths, so a crafted link can't send people elsewhere after sign-in.
  const dest = next && /^\/(?!\/)/.test(next) ? next : "/account";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const r = mode === "in" ? await account.login({ email: f.email.trim(), password: f.password }) : await account.register({ name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() || null, password: f.password });
      signIn(r.token, r.user);
      window.location.assign(dest);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="grid grid-cols-2 rounded-2xl bg-slate-200/60 p-1 text-sm font-bold" role="tablist">
        {([["in", "Sign in"], ["up", "Create account"]] as const).map(([k, t]) => (
          <button key={k} role="tab" aria-selected={mode === k} onClick={() => { setMode(k); setError(""); }} className={`h-10 rounded-xl ${mode === k ? "bg-white shadow-sm" : "text-slate-600"}`}>{t}</button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        {mode === "up" && <div><label className={labelCls} htmlFor="n">Full name</label><input id="n" className={inputCls} value={f.name} onChange={set("name")} autoComplete="name" required minLength={2} /></div>}
        <div><label className={labelCls} htmlFor="e">Email</label><input id="e" type="email" className={inputCls} value={f.email} onChange={set("email")} autoComplete="email" required /></div>
        {mode === "up" && <div><label className={labelCls} htmlFor="p">Phone (optional)</label><input id="p" type="tel" className={inputCls} value={f.phone} onChange={set("phone")} autoComplete="tel" /></div>}
        <div><label className={labelCls} htmlFor="pw">Password</label><input id="pw" type="password" className={inputCls} value={f.password} onChange={set("password")} autoComplete={mode === "in" ? "current-password" : "new-password"} required minLength={8} />{mode === "up" ? <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p> : <p className="mt-1 text-right text-xs"><Link href="/account/forgot-password" className="font-bold text-[#007cc2] hover:underline">Forgot your password?</Link></p>}</div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
        <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</button>
        <GoogleButton next={dest} />
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">An account is optional. You can always <a href="/checkout" className="font-bold text-[#007cc2] underline">check out as a guest</a>.</p>
    </div>
  );
}
