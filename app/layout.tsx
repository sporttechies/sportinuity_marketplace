import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import VerifyBanner from "@/components/verify-banner";
import SiteFooter from "@/components/site-footer";
import { AuthProvider } from "@/components/auth";
import { SITE_URL } from "@/lib/format";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Sportinuity Shop", template: "%s | Sportinuity Shop" },
  description: "Sports kit, gear and merchandise from Sportinuity and trusted sellers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <AuthProvider>
          <SiteHeader />
          <VerifyBanner />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
