import { Metadata } from "next";
import Link from "next/link";
import sales from "@/data/sales.json";
import type { Sale } from "@/types/sale";
import {
  getSalesByPhase,
  sortByStartDate,
  formatDisplayDate,
  daysUntil,
} from "@/lib/sales";
import {
  fetchSaleNews,
  cleanSnippet,
  formatNewsDate,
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
import type { Deal } from "@/types/news";
import CountdownRing from "@/components/CountdownRing";
import SaleCard from "@/components/SaleCard";
import BuyNowOrWaitWidget from "@/components/BuyNowOrWaitWidget";
import LiveSaleBanner from "@/components/LiveSaleBanner";
import { fetchAllSignals } from "@/lib/signals/index";
import { allVerdicts } from "@/lib/verdict";
import DealHeroCard from "@/components/DealHeroCard";
import PriceSparkline from "@/components/PriceSparkline";
import EndingSoonTicker from "@/components/EndingSoonTicker";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Home",
  description:
    "Discover the next upcoming sale in India with a live countdown. Plan your shopping around Republic Day sale, Amazon Great Indian Festival, Flipkart Big Billion Days, and more.",
  openGraph: {
    title: "Home - SmartBuyDeal",
    description:
      "Discover the next upcoming sale in India with a live countdown.",
    type: "website",
  },
};

export default async function Home() {
  const { upcoming, live } = getSalesByPhase(sales as Sale[]);
  const upcomingSorted = sortByStartDate(upcoming);
  const liveSorted = sortByStartDate(live);
  const nextSale = upcomingSorted[0];

  // Fetch live signals server-side once per ISR cycle
  let results: Awaited<ReturnType<typeof fetchAllSignals>> = [];
  try {
    results = await fetchAllSignals();
  } catch {
    results = [];
  }

  // Enrich each signal with AI/rule-based deal info for the Buy or Wait section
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

  // Recent sale news — high confidence only, enriched with deal details
  let homeNews: Awaited<ReturnType<typeof fetchSaleNews>> = [];
  try {
    homeNews = (await fetchSaleNews({ max: 20, enrich: true }))
      .filter((a) => a.deal?.confidence === "high")
      .slice(0, 6);
  } catch {
    homeNews = [];
  }

  const featuredDeal = homeNews.find((a) => a.deal) ?? homeNews[0];
  const endingSoon = liveSorted.filter((s) => {
    const d = daysUntil(new Date(s.expectedEnd));
    return d >= 0 && d <= 2;
  });

  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Live sales — shown first when any are active */}
      {liveSorted.length > 0 && <LiveSaleBanner sales={liveSorted} />}

      {/* Ending soon ticker — urgency to click through */}
      {endingSoon.length > 0 && <EndingSoonTicker sales={liveSorted} />}

      {/* Featured deal of the day + store trust bar */}
      {featuredDeal && (
        <>
          <DealHeroCard article={featuredDeal} />
        </>
      )}

      {/* Hero — next upcoming sale with a graphic progress-ring countdown */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-zinc-50 p-6 sm:p-8 md:p-12">
        <div className="text-center md:text-left">
          <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-accent">
            India&apos;s sale calendar
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            SmartBuyDeal
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-600 sm:text-lg md:mx-0">
            India&apos;s sale calendar and &ldquo;buy now or wait?&rdquo; guide.
            Plan your shopping around Amazon, Flipkart, Myntra and Ajio sales.
          </p>
        </div>

        {nextSale ? (
          <div className="mt-8 border-t border-zinc-200 pt-8">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Next upcoming sale
            </h2>
            <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:justify-between md:text-left">
              <div className="w-full min-w-0 flex-1">
                <h3 className="text-xl font-bold text-foreground sm:text-2xl">
                  {nextSale.name}
                </h3>
                <p className="mt-1 text-sm text-zinc-600">
                  {nextSale.store} &middot;{" "}
                  {formatDisplayDate(new Date(nextSale.expectedStart))} to{" "}
                  {formatDisplayDate(new Date(nextSale.expectedEnd))}
                </p>
                <PriceSparkline label="Price trend across stores" />
              </div>
              <div className="w-full md:w-auto">
                <CountdownRing endDate={nextSale.expectedStart} />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 text-center">
            <p className="text-zinc-500">No upcoming sales scheduled.</p>
          </div>
        )}
      </section>

      {/* Upcoming sales list */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground sm:text-xl">
            Upcoming sales
          </h2>
          {upcomingSorted.length > 0 && (
            <Link
              href="/sales"
              className="text-sm font-medium text-accent hover:underline"
            >
              View all &rarr;
            </Link>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcomingSorted.length > 0 ? (
            upcomingSorted.map((sale) => (
              <SaleCard key={sale.slug} sale={sale} showPhase={false} />
            ))
          ) : (
            <p className="text-zinc-500">No upcoming sales.</p>
          )}
        </div>
      </section>

      {/* Recent sale news */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground sm:text-xl">
            Recent sale news
          </h2>
          <Link
            href="/news"
            className="text-sm font-medium text-accent hover:underline"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {homeNews.length > 0 ? (
            homeNews.map((a, i) => {
              const snippet = cleanSnippet(a.snippet, a.title);
              const deal = a.deal;
              return (
                <a
                  key={`${a.url}-${i}`}
                  href={a.url}
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="block rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-accent/40"
                >
                  <h3 className="text-sm font-semibold leading-snug text-foreground group-hover:text-accent">
                    {a.title}
                  </h3>
                  {snippet && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                      {snippet}
                    </p>
                  )}
                  {deal && (
                    <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
                        Deal details
                      </p>
                      <dl className="grid grid-cols-2 gap-1.5 text-xs">
                        <dt className="text-zinc-500">Product</dt>
                        <dd className="text-zinc-700">{formatProduct(deal)}</dd>
                        <dt className="text-zinc-500">Discount</dt>
                        <dd className="text-zinc-700">{formatDiscount(deal)}</dd>
                        <dt className="text-zinc-500">Store</dt>
                        <dd className="text-zinc-700">{formatStore(deal)}</dd>
                        <dt className="text-zinc-500">Date</dt>
                        <dd className="text-zinc-700">{formatDate(deal)}</dd>
                      </dl>
                      <p className="mt-2 flex items-center gap-2 text-[10px]">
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
                  <div className="mt-3 flex items-center gap-2 text-[10px] text-zinc-500">
                    <span className="font-medium">{a.publisher}</span>
                    <time dateTime={a.publishedAt}>
                      {formatNewsDate(a.publishedAt)}
                    </time>
                  </div>
                </a>
              );
            })
          ) : (
            <p className="text-zinc-500">No recent sale news.</p>
          )}
        </div>
      </section>

      {/* Buy now or wait widget — receives live verdicts from server */}
      <BuyNowOrWaitWidget verdicts={verdicts} />
    </div>
  );
}
