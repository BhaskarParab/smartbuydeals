"use server";

import { fetchAllSignals } from "@/lib/signals/index";
import { allVerdicts } from "@/lib/verdict";
import { enrichArticle } from "@/lib/enrich";
import type { Deal } from "@/types/news";

export async function getBuyNowOrWaitVerdicts() {
  let results: Awaited<ReturnType<typeof fetchAllSignals>> = [];
  try {
    results = await fetchAllSignals();
  } catch {
    results = [];
  }

  // AI-enrich every signal with deal extraction (Gemini/Groq when a key is
  // present, rule-based fallback otherwise) — same approach as the news page.
  const dealMap = new Map<string, Deal>();
  await Promise.allSettled(
    results.flatMap((r) => (r.ok ? r.signals : [])).map(async (s) => {
      try {
        const deal = await enrichArticle({
          title: s.title,
          snippet: s.snippet,
          publishedAt: s.publishedAt,
        });
        if (deal) dealMap.set(s.id, deal);
      } catch {
        // enrichment is optional; skip on any error
      }
    })
  );

  return allVerdicts(results, { dealMap });
}
