export type DealConfidence = "low" | "medium" | "high";

export type Deal = {
  product: string;
  discountPercent?: number;
  store?: string;
  date?: string; // human-readable sale date when mentioned
  confidence: DealConfidence;
  source: "ai" | "rule";
};

export type NewsArticle = {
  title: string;
  url: string;
  publishedAt: string; // ISO timestamp
  publisher: string;
  snippet: string;
  deal?: Deal;
};

export type NewsSource = {
  name: string;
  feed: string;
  aggregator: boolean;
};
