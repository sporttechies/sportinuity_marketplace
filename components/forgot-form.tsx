"use client";

import { useState } from "react";
import Link from "next/link";
import { account } from "@/lib/api";
import { btnPrimary, inputCls, labelCls } from "./ui";

export default function ForgotForm() {
  const [email, setEmail] = useState(""); const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(""); const [error, setError] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try { setDone((await account.forgotPassword(email.trim())).message); }
    catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); }
    finally { setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-md">
      <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-6 ring-1 ring-slate-200">
        <p className="text-sm text-slate-600">Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
        {done ? <p role="status" className="rounded-xl bg-[#eaf5ee] p-4 text-sm font-semibold text-[#1c673e]">{done} The link works for 1 hour.</p> : (
          <>
            <div><label className={labelCls} htmlFor="fe">Email</label><input id="fe" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
            <button disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Sending…" : "Send reset link"}</button>
          </>
        )}
      </form>
      <p className="mt-4 text-center text-sm"><Link href="/account/login" className="font-bold text-[#007cc2] hover:underline">Back to sign in</Link></p>
    </div>
  );
}
