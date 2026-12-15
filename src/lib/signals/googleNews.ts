import { fetchSaleNews } from "@/lib/news";
import type { Signal, SignalSource } from "@/lib/signals/types";
import { CATEGORIES } from "@/lib/categories";

const SOURCE: SignalSource = "google-news";

function matchesKeywords(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

export async function fetchGoogleNewsSignals(): Promise<Signal[]> {
  const articles = await fetchSaleNews({ max: 60 });
  const signals: Signal[] = [];

  for (const cat of CATEGORIES) {
    for (const article of articles) {
      const text = (article.title + " " + (article.snippet || "")).toLowerCase();
      if (!matchesKeywords(text, cat.keywords)) continue;

      signals.push({
        id: `gn-${article.url}`,
        title: article.title,
        url: article.url,
        source: SOURCE,
        category: cat.id,
        publishedAt: article.publishedAt,
        snippet: article.snippet || undefined,
      });
    }
  }

  return signals;
}
