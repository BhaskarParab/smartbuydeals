export type PriceQuote = {
  price: number;
  currency: string;
  url: string;
  fetchedAt: string; // ISO timestamp
  source: "flipkart" | "amazon";
};

export type PriceProvider = {
  name: "flipkart" | "amazon";
  enabled: boolean;
  getPrice: (productQuery: string) => Promise<PriceQuote | null>;
};

export function isPriceProviderEnabled(
  provider: "flipkart" | "amazon"
): boolean {
  if (provider === "flipkart") {
    return Boolean(
      process.env.FLIPKART_AFFILIATE_ID && process.env.FLIPKART_AFFILIATE_TOKEN
    );
  }
  if (provider === "amazon") {
    return Boolean(
      process.env.AMAZON_PAAPI_ACCESS_KEY &&
        process.env.AMAZON_PAAPI_SECRET_KEY &&
        process.env.AMAZON_PARTNER_TAG
    );
  }
  return false;
}
