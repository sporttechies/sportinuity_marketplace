"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { account } from "@/lib/api";
import { useAuth } from "./auth";

/** Soft reminder for signed-in customers whose email isn't confirmed yet. */
export default function VerifyBanner() {
  const { ready, user } = useAuth();
  const path = usePathname();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  if (!ready || !user || user.emailVerified || path.startsWith("/account/verify-email")) return null;

  async function resend() {
    setState("sending");
    try { await account.resendVerification(); setState("sent"); }
    catch (e) { setState("error"); setMsg(e instanceof Error ? e.message : "Couldn't send"); }
  }
  return (
    <div role="status" className="bg-[#fff6d6] text-sm text-[#5c4300]">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 sm:px-8">
        <span>Please confirm your email address (<strong>{user.email}</strong>). We sent you a link.</span>
        {state === "sent" ? <strong>Sent. Check your inbox.</strong> : state === "error" ? <strong>{msg}</strong>
          : <button onClick={resend} disabled={state === "sending"} className="font-bold underline disabled:opacity-60">{state === "sending" ? "Sending…" : "Send it again"}</button>}
      </div>
    </div>
  );
}
