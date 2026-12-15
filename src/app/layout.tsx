import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SiteBanner from "@/components/SiteBanner";
import sales from "@/data/sales.json";
import type { Sale } from "@/types/sale";
import { getSalesByPhase } from "@/lib/sales";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Revalidate hourly so the live-sale banner / nav badge updates within an
// hour of a sale going live or ending.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    template: "%s | SmartBuyDeal",
    default: "SmartBuyDeal - Indian Sale Calendar & Buy Now or Wait Guide",
  },
  description:
    "Track major Indian online shopping sales and get a buy now or wait verdict. Republic Day sale, Amazon Great Indian Festival, Flipkart Big Billion Days, and more.",
  metadataBase: new URL("https://smartbuydeal.in"),
  openGraph: {
    siteName: "SmartBuyDeal",
    title: "SmartBuyDeal - Indian Sale Calendar & Buy Now or Wait Guide",
    description:
      "Track major Indian online shopping sales and get a buy now or wait verdict.",
    type: "website",
    url: "https://smartbuydeal.in",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Compute live sales count once per render — this re-runs on ISR refresh
  const { live } = getSalesByPhase(sales as Sale[]);
  const liveCount = live.length;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteBanner liveCount={liveCount} />
        <Navigation liveCount={liveCount} />
        <main id="main-content" className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            {children}
          </div>
        </main>
        <Footer />
      </body>
    </html>
  );
}