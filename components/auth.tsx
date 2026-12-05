"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { account, ApiError, getToken, TOKEN_KEY, type Customer } from "@/lib/api";

type Auth = {
  ready: boolean;
  user: Customer | null;
  signIn: (token: string, user: Customer) => void;
  signOut: () => void;
  setUser: (u: Customer) => void;
};
const Ctx = createContext<Auth>({ ready: false, user: null, signIn: () => {}, signOut: () => {}, setUser: () => {} });
export const useAuth = () => useContext(Ctx);

/** Optional customer sign-in. Guests never see an error here: no token just means "not signed in". */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [ready, setReady] = useState(false);

  const signOut = useCallback(() => {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
    setUser(null);
  }, []);
  const signIn = useCallback((token: string, u: Customer) => {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* the session just won't persist */ }
    setUser(u);
  }, []);

  useEffect(() => {
    if (!getToken()) { setReady(true); return; }
    account.me().then(setUser).catch((e) => { if (e instanceof ApiError && (e.status === 401 || e.status === 403)) signOut(); }).finally(() => setReady(true));
  }, [signOut]);

  const value = useMemo(() => ({ ready, user, signIn, signOut, setUser }), [ready, user, signIn, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Wrap account pages: sends guests to the sign-in page. */
export function RequireSignIn({ children }: { children: React.ReactNode }) {
  const { ready, user } = useAuth();
  useEffect(() => {
    if (ready && !user) window.location.replace(`/account/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, [ready, user]);
  if (!ready || !user) return <p className="p-10 text-center text-slate-500" role="status">Loading…</p>;
  return <>{children}</>;
}
