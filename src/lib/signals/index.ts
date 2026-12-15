import type { Signal, SourceResult } from "@/lib/signals/types";
export type { SourceResult };
import { fetchGoogleNewsSignals } from "@/lib/signals/googleNews";
import { fetchRedditSignals } from "@/lib/signals/reddit";
import { fetchDealsSignals } from "@/lib/signals/deals";
import { fetchLaunchSignals } from "@/lib/signals/launches";
import type { Sale } from "@/types/sale";
import sales from "../../../data/sales.json";
import { getSalesByPhase } from "@/lib/sales";

const SALES_SOURCE: SourceResult["source"] = "sales-calendar";

/**
 * Convert sales from data/sales.json into signals so the verdict engine can
 * consider the curated sale calendar alongside live web signals.
 */
function salesToSignals(): Signal[] {
  const saleList = sales as Sale[];
  const now = new Date();
  const { upcoming, live } = getSalesByPhase(saleList, now);
  const signals: Signal[] = [];

  for (const sale of [...live, ...upcoming]) {
    for (const bc of sale.bestCategories) {
      const categoryId = bc.category
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      signals.push({
        id: `sc-${sale.slug}-${categoryId}`,
        title: `${sale.name} — ${bc.category}`,
        url: `/sales/${sale.slug}`,
        source: SALES_SOURCE,
        category: categoryId,
        publishedAt: sale.expectedStart,
        snippet: sale.summary,
      });
    }
  }

  return signals;
}

export async function fetchAllSignals(): Promise<SourceResult[]> {
  const fetchers: Array<{
    source: SourceResult["source"];
    fn: () => Promise<Signal[]>;
  }> = [
    { source: "google-news", fn: fetchGoogleNewsSignals },
    { source: "reddit", fn: fetchRedditSignals },
    { source: "deals", fn: fetchDealsSignals },
    { source: "wikipedia-launches", fn: fetchLaunchSignals },
  ];

  const settled = await Promise.allSettled(
    fetchers.map(async ({ source, fn }) => {
      try {
        const signals = await fn();
        return { source, ok: true, signals } as SourceResult;
      } catch (err) {
        return {
          source,
          ok: false,
          signals: [],
          error: err instanceof Error ? err.message : "Unknown error",
        } as SourceResult;
      }
    })
  );

  const results: SourceResult[] = [];
  for (const r of settled) {
    if (r.status === "fulfilled") {
      results.push(r.value);
    } else {
      // Shouldn't happen since we catch inside, but handle defensively
      results.push({
        source: "google-news",
        ok: false,
        signals: [],
        error: String(r.reason),
      });
    }
  }

  // Add sales calendar signals (always available, no network needed)
  results.push({ source: SALES_SOURCE, ok: true, signals: salesToSignals() });

  return results;
}

export function groupSignalsByCategory(
  results: SourceResult[]
): Record<string, Signal[]> {
  const grouped: Record<string, Signal[]> = {};
  for (const r of results) {
    if (!r.ok) continue;
    for (const s of r.signals) {
      if (!grouped[s.category]) grouped[s.category] = [];
      grouped[s.category].push(s);
    }
  }
  return grouped;
}

export function getSignalsForCategory(
  results: SourceResult[],
  categoryId: string
): Signal[] {
  const grouped = groupSignalsByCategory(results);
  return (grouped[categoryId] ?? []).sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export { SALES_SOURCE };
