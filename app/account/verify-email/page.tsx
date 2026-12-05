import type { Metadata } from "next";
import { Suspense } from "react";
import VerifyEmail from "@/components/verify-email";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-8">
      <h1 className="mb-6 text-center text-3xl font-black tracking-tight">Confirm your email</h1>
      <Suspense fallback={null}><VerifyEmail /></Suspense>
    </main>
  );
}
