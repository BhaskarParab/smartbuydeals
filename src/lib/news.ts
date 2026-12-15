import type { NewsArticle, NewsSource } from "@/types/news";
import { enrichArticle } from "@/lib/enrich";

// ---------------------------------------------------------------------------
// Tier 1 sources — free, no API key, RSS-based.
// Sorted by reliability/coverage (best first). Google News aggregates the
// others, so we keep it as the primary source and add the direct newspaper
// feeds for source diversity and link-back compliance (§52 fair dealing).
// ---------------------------------------------------------------------------

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  hellip: "…", rupee: "₹",
};

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m);
}

/**
 * Turns an RSS description (which may contain HTML, escaped HTML, CDATA,
 * entities) into clean plain text. Removes text that just repeats the title
 * (typical for Google News), and truncates.
 */
export function cleanSnippet(raw?: string | null, title = "", max = 220): string {
  if (!raw) return "";

  // Decode first: Google News often sends escaped markup (&lt;a href=...&gt;)
  let text = decodeEntities(raw.replace(/<!\[CDATA\[|\]\]>/g, ""));

  text = text
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h\d)>/gi, " ")
    .replace(/<[^>]*>/g, " ");

  // Decode again for things like &amp;nbsp; and collapse whitespace
  text = decodeEntities(text).replace(/\s+/g, " ").trim();

  // Google News: description = title + publisher, which adds nothing
  const t = title.replace(/\s+/g, " ").trim();
  if (t && text.toLowerCase().startsWith(t.toLowerCase())) {
    text = text.slice(t.length).trim();
  }
  // What's left is usually just the publisher name (short) -> drop it
  if (text.length < 40 && /^[-–—|:\s]*[\w .&'’]+$/.test(text)) {
    text = "";
  }

  if (text.length > max) {
    text = text.slice(0, max).replace(/\s+\S*$/, "") + "…";
  }
  return text;
}

export const NEWS_SOURCES: NewsSource[] = [
  {
    name: "Google News",
    feed: "https://news.google.com/rss/search?q=(amazon+OR+flipkart+OR+myntra+OR+ajio)+sale+india&hl=en-IN&gl=IN&ceid=IN:en",
    aggregator: true,
    // Google News already filters by the query, so no keyword filter needed
  },
  {
    name: "Economic Times",
    feed: "https://economictimes.indiatimes.com/markets/stocks/news.cms",
    aggregator: false,
  },
  {
    name: "Mint",
    feed: "https://www.livemint.com/rss/companies",
    aggregator: false,
  },
  {
    name: "Moneycontrol",
    feed: "https://www.moneycontrol.com/rss/latestnews.xml",
    aggregator: false,
  },
  {
    name: "Business Standard",
    feed: "https://www.business-standard.com/rss/companies-101.rss",
    aggregator: false,
  },
];

// Keywords that mark a general-news article as sale-related.
// Only applied to non-aggregator feeds (Google News already filters).
const SALE_KEYWORDS = [
  "sale",
  "festival",
  "big billion days",
  "great indian festival",
  "end of season",
  "eos sale",
  "eof sale",
  "republic day sale",
  "independence day sale",
  "diwali sale",
  "discount",
  "deals",
  "offers",
  "mega sale",
];

// Investment/business-noise terms that should never appear in sale news.
const INVESTMENT_BLOCKLIST = [
  "stock",
  "stocks",
  "share price",
  "shareprice",
  "nifty",
  "sensex",
  "investment",
  "investor",
  "investing",
  "mutual fund",
  "sip",
  "equity",
  "dividend",
  "earnings",
  "quarterly results",
  "profit",
  "loss",
  "revenue",
  "market cap",
  "trading",
  "brokerage",
  "ipo",
  "buyback",
  "merger",
  "acquisition",
];

function matchesSaleKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  return SALE_KEYWORDS.some((kw) => lower.includes(kw));
}

function containsInvestmentNoise(text: string): boolean {
  const lower = text.toLowerCase();
  return INVESTMENT_BLOCKLIST.some((kw) => lower.includes(kw));
}

// ---------------------------------------------------------------------------
// HTTP fetch with timeout
// ---------------------------------------------------------------------------

async function fetchWithTimeout(
  url: string,
  ms: number
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        // Be a polite, identifiable crawler
        "User-Agent": "SmartBuyDealBot/1.0 (news aggregator; contact: hello@smartbuydeal.in)",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      // Cache at the platform level so ISR revalidation doesn't refetch
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// Minimal RSS 2.0 parser (no external dependency)
// ---------------------------------------------------------------------------

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, "").trim();
}

function pickTag(block: string, tag: string): string | null {
  // Handle both CDATA-wrapped and plain content
  const re = new RegExp(
    `<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`,
    "i"
  );
  const m = block.match(re);
  return m ? m[1].trim() : null;
}

function parseRss(xml: string, publisher: string): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let m: RegExpExecArray | null;
  while ((m = itemRe.exec(xml)) !== null) {
    const block = m[1];
    const titleRaw = pickTag(block, "title");
    const linkRaw = pickTag(block, "link");
    const pubRaw = pickTag(block, "pubDate") || pickTag(block, "date");
    const descRaw = pickTag(block, "description");

    if (!titleRaw || !linkRaw || !pubRaw) continue;

    const title = decodeEntities(stripTags(titleRaw));
    const url = decodeEntities(linkRaw.trim());
    const publishedAt = new Date(pubRaw).toISOString();
    const snippet = cleanSnippet(descRaw, title);
    if (!title || !url || isNaN(new Date(publishedAt).getTime())) continue;

    items.push({ title, url, publishedAt, publisher, snippet });
  }
  return items;
}

// ---------------------------------------------------------------------------
// Dedup — Google News links to the same article as the original publisher,
// so we dedupe on normalized title to avoid showing the same story twice.
// ---------------------------------------------------------------------------

function normalizeTitle(t: string): string {
  return t
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

function dedupe(articles: NewsArticle[]): NewsArticle[] {
  const seen = new Set<string>();
  const out: NewsArticle[] = [];
  for (const a of articles) {
    const key = normalizeTitle(a.title);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export type FetchNewsOptions = {
  perFeedTimeoutMs?: number;
  max?: number;
  enrich?: boolean;
};

export async function fetchSaleNews(
  opts: FetchNewsOptions = {}
): Promise<NewsArticle[]> {
  const { perFeedTimeoutMs = 6000, max = 60, enrich = false } = opts;

  const results = await Promise.allSettled(
    NEWS_SOURCES.map(async (src) => {
      const xml = await fetchWithTimeout(src.feed, perFeedTimeoutMs);
      if (!xml) return [];
      let items = parseRss(xml, src.name);
      items = items.filter(
        (a) =>
          matchesSaleKeywords(a.title) ||
          matchesSaleKeywords(a.snippet)
      );
      items = items.filter(
        (a) =>
          !containsInvestmentNoise(a.title) &&
          !containsInvestmentNoise(a.snippet)
      );
      return items;
    })
  );

  const all: NewsArticle[] = [];
  for (const r of results) {
    if (r.status === "fulfilled") all.push(...r.value);
  }

  // Sort by date descending (newest first)
  all.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const deduped = dedupe(all);
  const trimmed = deduped.slice(0, max);

  if (!enrich) return trimmed;

  // Enrich each article with structured deal info. One failure never blocks
  // the rest — enrichArticle degrades to rule-based extraction when no AI key
  // is set and returns null on any error.
  const enriched = await Promise.allSettled(
    trimmed.map(async (a, i) => {
      const deal = await enrichArticle({
        title: a.title,
        snippet: a.snippet || undefined,
        publishedAt: a.publishedAt,
      });
      return { index: i, article: { ...a, deal: deal || undefined } };
    })
  );

  const out = [...trimmed];
  for (const r of enriched) {
    if (r.status === "fulfilled") out[r.value.index] = r.value.article;
  }
  return out;
}

export function formatNewsDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}