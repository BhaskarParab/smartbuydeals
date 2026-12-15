import { Metadata } from "next";
import Link from "next/link";
import {
  fetchSaleNews,
  formatNewsDate,
  cleanSnippet,
  NEWS_SOURCES,
} from "@/lib/news";
import {
  formatDiscount,
  formatStore,
  formatProduct,
  formatDate,
  dealBadgeLabel,
  dealConfidenceLabel,
  enrichArticle,
} from "@/lib/enrich";
import { fetchAllSignals } from "@/lib/signals/index";
import { allVerdicts } from "@/lib/verdict";
import type { Deal, DealConfidence } from "@/types/news";
import BuyNowOrWaitWidget from "@/components/BuyNowOrWaitWidget";

export const revalidate = 3600; // refresh hourly

export const metadata: Metadata = {
  title: "Sale News",
  description:
    "Latest Indian online shopping sale news aggregated from Economic Times, Mint, Moneycontrol, Business Standard and Google News.",
  openGraph: {
    title: "Sale News - SmartBuyDeal",
    description:
      "Latest Indian online shopping sale news from major Indian business publications.",
    type: "website",
  },
};

export default async function NewsPage() {
  let articles: Awaited<ReturnType<typeof fetchSaleNews>> = [];
  let error: string | null = null;

  try {
    articles = await fetchSaleNews({ max: 50, enrich: true });
  } catch {
    error = "We couldn't fetch sale news right now. Please try again later.";
  }

  // Buy-or-wait verdicts (AI/rule enrichment of live signals), same as home page
  let results: Awaited<ReturnType<typeof fetchAllSignals>> = [];
  try {
    results = await fetchAllSignals();
  } catch {
    results = [];
  }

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

  const verdicts = allVerdicts(results, { dealMap });

  // Sort news: high confidence deals first, then medium, low, then no deal.
  // Within the same confidence keep newest first.
  function confRank(c: DealConfidence | undefined): number {
    switch (c) {
      case "high":
        return 0;
      case "medium":
        return 1;
      case "low":
        return 2;
      default:
        return 3;
    }
  }
  articles.sort((a, b) => {
    const ra = confRank(a.deal?.confidence);
    const rb = confRank(b.deal?.confidence);
    if (ra !== rb) return ra - rb;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Sale News
        </h1>
        <p className="mt-2 max-w-2xl text-zinc-600">
          Latest Indian online shopping sale coverage, aggregated from public
          RSS feeds of major Indian business publications. Updated hourly.
        </p>
      </div>

      {/* Source attribution */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Sources
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {NEWS_SOURCES.map((src) => (
            <span
              key={src.name}
              className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-xs font-medium text-zinc-700"
            >
              {src.name}
            </span>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center">
          <p className="text-sm font-medium text-amber-800">{error}</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center">
          <p className="text-zinc-500">
            No sale news found in the latest feed.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {articles.map((a, i) => {
            const snippet = cleanSnippet(a.snippet, a.title);
            const deal = a.deal;
            return (
              <li
                key={`${a.url}-${i}`}
                className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-accent/40"
              >
                <a
                  href={a.url}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="group block"
                >
                  <h2 className="text-base font-semibold leading-snug text-foreground group-hover:text-accent sm:text-lg">
                    {a.title}
                  </h2>
                  {snippet && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                      {snippet}
                    </p>
                  )}
                  {deal && (
                    <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                        Deal details (simple summary)
                      </p>
                      <dl className="grid grid-cols-2 gap-2 text-sm">
                        <dt className="text-zinc-500">Product</dt>
                        <dd className="text-zinc-700">{formatProduct(deal)}</dd>
                        <dt className="text-zinc-500">Discount</dt>
                        <dd className="text-zinc-700">{formatDiscount(deal)}</dd>
                        <dt className="text-zinc-500">Store</dt>
                        <dd className="text-zinc-700">{formatStore(deal)}</dd>
                        <dt className="text-zinc-500">Date</dt>
                        <dd className="text-zinc-700">{formatDate(deal)}</dd>
                      </dl>
                      <p className="mt-2 flex items-center gap-1.5 text-xs">
                        <span
                          className={
                            "inline-flex items-center rounded-full border px-2 py-0.5 font-medium " +
                            (deal.confidence === "high"
                              ? "border-green-200 bg-green-50 text-green-700"
                              : deal.confidence === "medium"
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-zinc-200 bg-zinc-100 text-zinc-600")
                          }
                        >
                          {dealConfidenceLabel(deal.confidence)}
                        </span>
                        <span className="text-zinc-400">
                          {dealBadgeLabel(deal)}
                        </span>
                      </p>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <span className="inline-flex items-center rounded-full bg-accent/10 px-2 py-0.5 font-medium text-accent">
                      {a.publisher}
                    </span>
                    <time dateTime={a.publishedAt}>
                      {formatNewsDate(a.publishedAt)}
                    </time>
                    <span className="ml-auto text-accent opacity-0 transition-opacity group-hover:opacity-100">
                      Read &rarr;
                    </span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {/* Buy now or wait widget — AI enrichment of live signals */}
      <BuyNowOrWaitWidget verdicts={verdicts} />

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-xs leading-relaxed text-zinc-500">
        <p>
          Article titles, snippets and links are aggregated from public RSS
          feeds and remain the property of their respective publishers. We link
          to the original source for every story. If you are a publisher and
          would like your feed removed, please contact us through the{" "}
          <Link
            href="/about"
            className="font-medium text-accent hover:underline"
          >
            about page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
