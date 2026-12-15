import type { Signal } from "@/lib/signals/types";

/**
 * Desidime deals RSS adapter.
 *
 * TODO: Desidime's homepage returns 403 from this environment, so the official
 * RSS feed URL could not be discovered by checking
 * `<link rel="alternate" type="application/rss+xml">` on the homepage.
 * Do NOT guess a URL. Once the correct feed URL is known, replace the disabled
 * stub below with a real fetch + parse using the existing RSS parser from
 * lib/news.ts (parseRss / cleanSnippet).
 *
 * The adapter keeps the same interface as the other signal sources so the
 * verdict engine and UI keep working when it is enabled.
 */
export async function fetchDealsSignals(): Promise<Signal[]> {
  // Disabled: no confirmed RSS feed URL for Desidime.
  return [];
}
