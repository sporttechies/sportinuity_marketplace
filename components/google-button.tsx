"use client";

import { useEffect, useRef, useState } from "react";
import { account } from "@/lib/api";
import { useAuth } from "./auth";

type GoogleId = { initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void; renderButton: (el: HTMLElement, o: Record<string, unknown>) => void };
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

const SRC = "https://accounts.google.com/gsi/client";
function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    const s = existing ?? Object.assign(document.createElement("script"), { src: SRC, async: true, defer: true });
    s.addEventListener("load", () => resolve());
    s.addEventListener("error", () => reject(new Error("Couldn't load Google")));
    if (!existing) document.head.appendChild(s);
  });
}

/** "Continue with Google". Renders nothing when Google sign-in isn't set up on the server or can't load. */
export default function GoogleButton({ next }: { next: string }) {
  const { signIn } = useAuth();
  const box = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { account.googleConfig().then(setClientId).catch(() => setClientId(null)); }, []);
  useEffect(() => {
    if (!clientId || !box.current) return;
    let live = true;
    loadScript().then(() => {
      if (!live || !box.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          setError("");
          try { const r = await account.google(credential); signIn(r.token, r.user); window.location.assign(next); }
          catch (e) { setError(e instanceof Error ? e.message : "Google sign-in failed"); }
        },
      });
      window.google.accounts.id.renderButton(box.current, { theme: "outline", size: "large", shape: "pill", text: "continue_with", width: 320 });
    }).catch(() => setClientId(null));
    return () => { live = false; };
  }, [clientId, next, signIn]);

  if (!clientId) return null;
  return (
    <div className="mt-5">
      <div className="mb-4 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
      <div ref={box} className="flex justify-center" />
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}
    </div>
  );
}
