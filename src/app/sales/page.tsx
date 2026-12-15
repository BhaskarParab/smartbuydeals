import { Metadata } from "next";
import sales from "@/data/sales.json";
import type { Sale } from "@/types/sale";
import { getSalesByPhase, sortByStartDate } from "@/lib/sales";
import SalesPageClient from "@/components/SalesPageClient";

// Revalidate hourly so the upcoming/live/past buckets stay accurate
// without rebuilding the site manually.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "All Sales",
  description: "Browse all upcoming, live, and past sales across Indian online stores.",
  openGraph: {
    title: "All Sales - SmartBuyDeal",
    description: "Browse all upcoming, live, and past sales across Indian online stores.",
    type: "website",
  },
};

export default function SalesPage() {
  const { upcoming, live, past } = getSalesByPhase(sales as Sale[]);
  return (
    <SalesPageClient
      upcoming={sortByStartDate(upcoming)}
      live={sortByStartDate(live)}
      past={sortByStartDate(past).reverse()}
    />
  );
}
