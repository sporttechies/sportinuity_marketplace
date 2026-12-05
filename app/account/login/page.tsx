import type { Metadata } from "next";
import { Suspense } from "react";
import SignInForm from "@/components/sign-in-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-8">
      <h1 className="mb-6 text-center text-3xl font-black tracking-tight">Your account</h1>
      <Suspense fallback={null}><SignInForm /></Suspense>
    </main>
  );
}
