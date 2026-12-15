import type { PriceProvider, PriceQuote } from "@/lib/prices/provider";

export const flipkartPriceProvider: PriceProvider = {
  name: "flipkart",
  enabled: Boolean(
    process.env.FLIPKART_AFFILIATE_ID && process.env.FLIPKART_AFFILIATE_TOKEN
  ),
  async getPrice(productQuery: string): Promise<PriceQuote | null> {
    if (!this.enabled) return null;

    // Stub: Flipkart Affiliate API integration goes here.
    // Requires FLIPKART_AFFILIATE_ID and FLIPKART_AFFILIATE_TOKEN env vars.
    // Without keys, getPrice returns null and the app works normally.
    // Do not implement price history storage yet.
    return null;
  },
};
