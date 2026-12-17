import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/providers/store-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { Toasts } from "@/components/ui/toasts";
import { StylistWidget } from "@/components/stylist/stylist-widget";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "MEHRAYA — Threads of modern tradition", template: "%s | MEHRAYA" },
  description:
    "Ready-to-wear clothing rooted in craft. Discover considered kurta sets, co-ords, shalwar kameez and trousers for women and men.",
  openGraph: {
    title: "MEHRAYA — Threads of modern tradition",
    description: "Considered, ready-to-wear clothing for the way you actually live.",
    type: "website",
  },
  icons: { icon: "/images/editorial/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <StoreProvider>
          <AuthProvider>
            <Header />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <CartDrawer />
            <Toasts />
            <StylistWidget />
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
