import type { Sale } from "@/types/sale";
import type { Signal } from "@/lib/signals/types";
import type { Deal } from "@/types/news";
import {
  getSignalsForCategory,
  type SourceResult,
} from "@/lib/signals/index";
import {
  CATEGORIES,
  getCategoryById,
  DEFAULT_WAIT_WINDOW_DAYS,
  RECENT_NEWS_DAYS,
  RECENT_DEALS_DAYS,
  LAUNCH_RECENT_DAYS,
  MIN_DEALS_FOR_LIVE,
  MIN_REDDIT_SCORE,
  LIVE_SALE_PHRASES,
  UPCOMING_SALE_PHRASES,
} from "@/lib/categories";
import {
  getNowInKolkata,
  daysUntil,
  sortByStartDate,
} from "@/lib/sales";
import salesRaw from "../../data/sales.json";
import { readOverrides } from "@/lib/overrides";

const sales = salesRaw as Sale[];

export type Evidence = {
  title: string;
  url: string;
  source: string;
  deal?: Deal;
};

export type Verdict = {
  verdict: "buy-now" | "wait" | "unknown";
  reason: string;
  confidence: "low" | "medium" | "high";
  evidence: Evidence[];
};

export type LiveVerdict = {
  category: string;
  categoryLabel: string;
  verdict: Verdict;
  evidence: Evidence[];
  lastUpdated: string;
};

function isWithinDays(iso: string, days: number, now: Date): boolean {
  const target = new Date(iso).getTime();
  const diffDays = (target - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
}

function isRecent(iso: string, days: number, now: Date): boolean {
  const target = new Date(iso).getTime();
  const diffDays = (now.getTime() - target) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
}

function evidenceFrom(signal: Signal, deal?: Deal): Evidence {
  return {
    title: signal.title,
    url: signal.url,
    source: signal.source,
    deal,
  };
}

function distinctSourceTypes(signals: Signal[]): string[] {
  return Array.from(new Set(signals.map((s) => s.source)));
}

function confidenceFor(supporting: Signal[]): "low" | "medium" | "high" {
  const types = distinctSourceTypes(supporting).length;
  if (types >= 2) return "high";
  if (types === 1 && supporting.length >= 2) return "medium";
  return "low";
}

function buildReason(
  verdict: Verdict["verdict"],
  supporting: Signal[],
  context: string
): string {
  const count = supporting.length;
  if (count === 0) return context;
  const titles = supporting.slice(0, 3).map((s) => s.title);
  return `${context} ${titles.join("; ")}${count > 3 ? ` and ${count - 3} more` : ""}.`;
}

export function liveVerdict(
  categoryId: string,
  results: SourceResult[],
  opts: {
    now?: Date;
    userUrgencyDays?: number;
    dealMap?: Map<string, Deal>;
  } = {}
): LiveVerdict {
  const { now = getNowInKolkata(), userUrgencyDays, dealMap } = opts;
  const cat = getCategoryById(categoryId);
  const label = cat?.label ?? categoryId;
  const waitWindow = cat?.waitWindowDays ?? DEFAULT_WAIT_WINDOW_DAYS;

  // --- Override check ---
  const override = readOverrides(categoryId, now);
  if (override) {
    return {
      category: categoryId,
      categoryLabel: label,
      lastUpdated: now.toISOString(),
      verdict: {
        verdict: override.forceVerdict,
        reason: override.reason,
        confidence: "medium",
        evidence: [],
      },
      evidence: [],
    };
  }

  const categorySignals = getSignalsForCategory(results, categoryId);

  // Separate signals by type and recency
  const newsLive = categorySignals.filter(
    (s) =>
      s.source === "google-news" &&
      isRecent(s.publishedAt, RECENT_NEWS_DAYS, now) &&
      LIVE_SALE_PHRASES.some((p) =>
        (s.title + " " + (s.snippet ?? "")).toLowerCase().includes(p)
      )
  );

  const newsUpcoming = categorySignals.filter(
    (s) =>
      s.source === "google-news" &&
      isRecent(s.publishedAt, RECENT_NEWS_DAYS, now) &&
      UPCOMING_SALE_PHRASES.some((p) =>
        (s.title + " " + (s.snippet ?? "")).toLowerCase().includes(p)
      )
  );

  const dealsRecent = categorySignals.filter(
    (s) =>
      (s.source === "reddit" || s.source === "deals") &&
      isRecent(s.publishedAt, RECENT_DEALS_DAYS, now) &&
      (s.score ?? 0) >= MIN_REDDIT_SCORE
  );

  const launchesRecent = categorySignals.filter(
    (s) =>
      s.source === "wikipedia-launches" &&
      isRecent(s.publishedAt, LAUNCH_RECENT_DAYS, now)
  );

  // Sales calendar: upcoming sale for this category within wait window
  const calendarUpcoming = categorySignals.filter(
    (s) =>
      s.source === "sales-calendar" &&
      isWithinDays(s.publishedAt, waitWindow, now)
  );

  // Also check sales.json directly for category keyword match
  const directSale = sortByStartDate(sales).find((s) => {
    const d = daysUntil(new Date(s.expectedStart), now);
    if (d < 0 || d > waitWindow) return false;
    return s.bestCategories.some((bc) =>
      cat?.keywords.some((kw) => bc.category.toLowerCase().includes(kw))
    );
  });

  // --- Rule (a): buy-now (sale live) ---
  const saleLiveSupporting = [...newsLive, ...dealsRecent];
  if (saleLiveSupporting.length > 0) {
    const hasNews = newsLive.length > 0;
    const hasDeals = dealsRecent.length >= MIN_DEALS_FOR_LIVE;
    if (hasNews || hasDeals) {
      const conf = confidenceFor(saleLiveSupporting);
      return {
        category: categoryId,
        categoryLabel: label,
        lastUpdated: now.toISOString(),
          verdict: {
            verdict: "buy-now",
            reason: buildReason(
              "buy-now",
              saleLiveSupporting,
              "There's a sale going on right now for " + label + "!"
            ),
          confidence: conf,
          evidence: saleLiveSupporting.map((s) =>
            evidenceFrom(s, dealMap?.get(s.id))
          ),
        },
        evidence: saleLiveSupporting.map((s) =>
          evidenceFrom(s, dealMap?.get(s.id))
        ),
      };
    }
  }

  // --- Rule (b): wait ---
  const waitSupporting = [...newsUpcoming, ...calendarUpcoming];
  if (directSale) {
    waitSupporting.push({
      id: `sc-direct-${directSale.slug}`,
      title: `${directSale.name} (${directSale.store})`,
      url: `/sales/${directSale.slug}`,
      source: "sales-calendar",
      category: categoryId,
      publishedAt: directSale.expectedStart,
      snippet: directSale.summary,
    });
  }
  if (calendarUpcoming.length > 0 || directSale) {
    const conf = confidenceFor(waitSupporting);
    const days = directSale
      ? daysUntil(new Date(directSale.expectedStart), now)
      : calendarUpcoming[0]
      ? daysUntil(new Date(calendarUpcoming[0].publishedAt), now)
      : 0;
    const daysText = days === 1 ? "" : "s";
    return {
      category: categoryId,
      categoryLabel: label,
      lastUpdated: now.toISOString(),
      verdict: {
        verdict: "wait",
        reason: buildReason(
          "wait",
          waitSupporting,
          `A sale for ${label} is starting in ${days} day${daysText}. Wait a little!`
        ),
        confidence: conf,
        evidence: waitSupporting.map((s) => evidenceFrom(s, dealMap?.get(s.id))),
      },
      evidence: waitSupporting.map((s) =>
        evidenceFrom(s, dealMap?.get(s.id))
      ),
    };
  }

  // --- Rule (c): launch context (modifies reasoning, not verdict) ---
  let launchNote = "";
  if (launchesRecent.length > 0) {
    const product = launchesRecent[0].title.replace(" launch date", "");
    launchNote = ` A new ${product} just came out. Older ones might cost less.`;
  }

  // --- Rule (d): unknown ---
  const urgencyBuyNow =
    userUrgencyDays !== undefined &&
    userUrgencyDays > 0 &&
    !directSale &&
    calendarUpcoming.length === 0;

  if (urgencyBuyNow) {
    const daysText = userUrgencyDays === 1 ? "" : "s";
    return {
      category: categoryId,
      categoryLabel: label,
      lastUpdated: now.toISOString(),
      verdict: {
        verdict: "buy-now",
        reason: `You need it in ${userUrgencyDays} day${daysText}? Then buy now. No sale for ${label} is coming soon.${launchNote}`,
        confidence: "low",
        evidence: [],
      },
      evidence: [],
    };
  }

  return {
    category: categoryId,
    categoryLabel: label,
    lastUpdated: now.toISOString(),
    verdict: {
      verdict: "unknown",
      reason: `We don't know yet for ${label} right now. Check back later!${launchNote}`,
      confidence: "low",
      evidence: [],
    },
    evidence: [],
  };
}

export function allVerdicts(
  results: SourceResult[],
  opts: { now?: Date; userUrgencyDays?: number; dealMap?: Map<string, Deal> } = {}
): LiveVerdict[] {
  return CATEGORIES.map((cat) => liveVerdict(cat.id, results, opts));
}
