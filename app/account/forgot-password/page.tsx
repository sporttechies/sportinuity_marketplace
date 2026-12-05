import type { Metadata } from "next";
import ForgotForm from "@/components/forgot-form";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function Page() {
  return (
    <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-8">
      <h1 className="mb-6 text-center text-3xl font-black tracking-tight">Reset your password</h1>
      <ForgotForm />
    </main>
  );
}
