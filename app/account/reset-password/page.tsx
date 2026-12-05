import type { Metadata } from "next";
import { Suspense } from "react";
import ResetForm from "@/components/reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-8">
      <h1 className="mb-6 text-center text-3xl font-black tracking-tight">Choose a new password</h1>
      <Suspense fallback={null}><ResetForm /></Suspense>
    </main>
  );
}
