import type { Metadata } from "next";
import AccountShell from "@/components/account-shell";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default function AreaLayout({ children }: { children: React.ReactNode }) {
  return <AccountShell>{children}</AccountShell>;
}
