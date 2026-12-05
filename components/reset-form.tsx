"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { account } from "@/lib/api";
import { btnPrimary, inputCls, labelCls } from "./ui";

export default function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false); const [error, setError] = useState("");
  if (!token) return <p role="alert" className="mx-auto max-w-md rounded-2xl bg-red-50 p-6 text-red-800">This link is incomplete. <Link href="/account/forgot-password" className="font-bold underline">Request a new one</Link>.</p>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (pw !== pw2) return setError("The two passwords don't match");
    setBusy(true); setError("");
    try { await account.resetPassword(token, pw); setDone(true); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); }
    finally { setBusy(false); }
  }
  if (done) return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-6 text-center ring-1 ring-slate-200">
      <h2 className="text-lg font-black">Password changed</h2>
      <p className="mt-2 text-sm text-slate-600">You can now sign in with your new password. Any other signed-in devices have been signed out.</p>
      <Link href="/account/login" className={`${btnPrimary} mt-5`}>Sign in</Link>
    </div>
  );
  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
      <div><label className={labelCls} htmlFor="np">New password</label><input id="np" type="password" className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" minLength={8} required /><p className="mt-1 text-xs text-slate-500">At least 8 characters.</p></div>
      <div><label className={labelCls} htmlFor="np2">Repeat the new password</label><input id="np2" type="password" className={inputCls} value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" minLength={8} required /></div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error} {/expired|invalid/.test(error) && <Link href="/account/forgot-password" className="underline">Get a new link</Link>}</p>}
      <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Saving…" : "Change password"}</button>
    </form>
  );
}
