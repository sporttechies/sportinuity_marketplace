"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { account, getToken } from "@/lib/api";
import { useAuth } from "./auth";
import { btnDark } from "./ui";

// The link works once, so make sure React's dev double-run doesn't use it up.
const used = new Set<string>();

export default function VerifyEmail() {
  const token = useSearchParams().get("token") ?? "";
  const { setUser } = useAuth();
  const [state, setState] = useState<"working" | "ok" | "bad">(token ? "working" : "bad");
  const [error, setError] = useState(token ? "" : "This link is incomplete.");
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current || used.has(token)) return;
    started.current = true; used.add(token);
    account.verifyEmail(token)
      .then(async () => { setState("ok"); if (getToken()) { try { setUser(await account.me()); } catch { /* not signed in here */ } } })
      .catch((e) => { setError(e instanceof Error ? e.message : "Something went wrong"); setState("bad"); });
  }, [token, setUser]);

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center ring-1 ring-slate-200">
      {state === "working" && <p role="status" className="text-slate-600">Confirming your email…</p>}
      {state === "ok" && <><h2 className="text-xl font-black">Email confirmed</h2><p className="mt-2 text-sm text-slate-600">Thank you. Your account is all set.</p><Link href="/account" className={`${btnDark} mt-5`}>Go to your account</Link></>}
      {state === "bad" && <><h2 className="text-xl font-black">We couldn&apos;t confirm that link</h2><p role="alert" className="mt-2 text-sm text-slate-600">{error}</p><Link href="/account" className={`${btnDark} mt-5`}>Sign in to get a new link</Link></>}
    </div>
  );
}
