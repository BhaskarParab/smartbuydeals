import { fetchWithTimeout, UA_HEADER } from "@/lib/http";
import type { Signal, SignalSource } from "@/lib/signals/types";
import { CATEGORIES } from "@/lib/categories";

const SOURCE: SignalSource = "wikipedia-launches";
const WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php";

// Product lines to check launch dates for. Only categories with
// launchProducts in categories.ts will be queried.
function getLaunchQueries(): Array<{ category: string; product: string }> {
  const queries: Array<{ category: string; product: string }> = [];
  for (const cat of CATEGORIES) {
    for (const product of cat.launchProducts ?? []) {
      queries.push({ category: cat.id, product });
    }
  }
  return queries;
}

type WikipediaPage = {
  pageid: number;
  title: string;
  extract?: string;
};

type WikipediaQuery = {
  pages: Record<string, WikipediaPage>;
};

type WikipediaResponse = {
  query?: WikipediaQuery;
};

// Common date patterns found in Wikipedia release-date sections.
// Order matters: more specific patterns first.
const DATE_PATTERNS: RegExp[] = [
  // "Released October 13, 2023"
  /(released|launched|available|went on sale|first released)\s+(?:on\s+)?([A-Za-z]+ \d{1,2},? \d{4})/i,
  // "October 13, 2023"
  /\b([A-Za-z]+ \d{1,2},? \d{4})\b/,
  // "13 October 2023"
  /\b(\d{1,2} [A-Za-z]+ \d{4})\b/,
];

function parseDateFromText(text: string): string | null {
  for (const pattern of DATE_PATTERNS) {
    const m = text.match(pattern);
    if (!m) continue;
    const dateStr = m[m.length - 1];
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) return d.toISOString();
  }
  return null;
}

function isRecentLaunch(publishedAt: string, days: number): boolean {
  const launch = new Date(publishedAt).getTime();
  const now = Date.now();
  const ageDays = (now - launch) / (1000 * 60 * 60 * 24);
  return ageDays >= 0 && ageDays <= days;
}

export async function fetchLaunchSignals(): Promise<Signal[]> {
  const queries = getLaunchQueries();
  if (queries.length === 0) return [];

  const signals: Signal[] = [];

  for (const { category, product } of queries) {
    const url = `${WIKIPEDIA_API}?action=query&prop=extracts&exintro=1&explaintext=1&format=json&redirects=1&titles=${encodeURIComponent(product)}`;

    let xml: string | null = null;
    try {
      xml = await fetchWithTimeout(url, {
        headers: { "User-Agent": UA_HEADER, Accept: "application/json" },
      });
    } catch {
      continue;
    }
    if (!xml) continue;

    let parsed: WikipediaResponse;
    try {
      parsed = JSON.parse(xml);
    } catch {
      continue;
    }

    const pages = parsed.query?.pages;
    if (!pages) continue;

    for (const page of Object.values(pages)) {
      const extract = page.extract ?? "";
      const publishedAt = parseDateFromText(extract);
      if (!publishedAt) continue;

      signals.push({
        id: `wiki-${page.pageid}`,
        title: `${product} launch date`,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, "_"))}`,
        source: SOURCE,
        category,
        publishedAt,
        snippet: extract.slice(0, 200),
      });
    }
  }

  // Keep only launches within the recent window
  return signals.filter((s) => isRecentLaunch(s.publishedAt, 30));
}
