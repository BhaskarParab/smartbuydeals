import { fetchWithTimeout, UA_HEADER } from "@/lib/http";
import type { Signal, SignalSource } from "@/lib/signals/types";
import { CATEGORIES } from "@/lib/categories";

const SOURCE: SignalSource = "reddit";
const REDDIT_URL = "https://www.reddit.com/r/dealsindia/hot.json?limit=40";

type RedditChild = {
  data: {
    title: string;
    url: string;
    score: number;
    created_utc: number;
    stickied: boolean;
    over_18: boolean;
  };
};

type RedditData = {
  children: RedditChild[];
};

type RedditResponse = {
  data: RedditData;
};

function matchesCategory(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

export async function fetchRedditSignals(): Promise<Signal[]> {
  let xml: string | null = null;
  try {
    xml = await fetchWithTimeout(REDDIT_URL, {
      headers: { "User-Agent": UA_HEADER },
    });
  } catch {
    // Reddit may return 403/429 from cloud IPs — treat as optional signal
    return [];
  }
  if (!xml) return [];

  let parsed: RedditResponse;
  try {
    parsed = JSON.parse(xml);
  } catch {
    return [];
  }

  const signals: Signal[] = [];
  const now = Date.now();

  for (const child of parsed.data.children) {
    const post = child.data;
    if (post.stickied || post.over_18) continue;

    const title = post.title;
    const createdAt = new Date(post.created_utc * 1000).toISOString();

    for (const cat of CATEGORIES) {
      if (!matchesCategory(title, cat.keywords)) continue;

      signals.push({
        id: `rd-${post.url}`,
        title,
        url: post.url,
        source: SOURCE,
        category: cat.id,
        publishedAt: createdAt,
        score: post.score,
      });
      break;
    }
  }

  // Keep only recent deals (within ~7 days) to avoid stale noise
  return signals.filter((s) => {
    const ageDays = (now - new Date(s.publishedAt).getTime()) / (1000 * 60 * 60 * 24);
    return ageDays <= 7;
  });
}
