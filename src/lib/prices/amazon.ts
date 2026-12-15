import type { PriceProvider, PriceQuote } from "@/lib/prices/provider";

export const amazonPriceProvider: PriceProvider = {
  name: "amazon",
  enabled: Boolean(
    process.env.AMAZON_PAAPI_ACCESS_KEY &&
      process.env.AMAZON_PAAPI_SECRET_KEY &&
      process.env.AMAZON_PARTNER_TAG
  ),
  async getPrice(productQuery: string): Promise<PriceQuote | null> {
    if (!this.enabled) return null;

    // Stub: Amazon PA-API integration goes here.
    // Requires AMAZON_PAAPI_ACCESS_KEY, AMAZON_PAAPI_SECRET_KEY, AMAZON_PARTNER_TAG env vars.
    // Without keys, getPrice returns null and the app works normally.
    // Do not implement price history storage yet.
    return null;
  },
};
