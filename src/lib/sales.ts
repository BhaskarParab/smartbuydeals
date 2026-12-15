import type { Sale } from "@/types/sale";

const KOLKATA_TZ = "Asia/Kolkata";

export function getNowInKolkata(): Date {
  return new Date();
}

export function toKolkataDateParts(date: Date): { year: number; month: number; day: number } {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: KOLKATA_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function startOfDayInKolkata(date: Date): Date {
  const { year, month, day } = toKolkataDateParts(date);
  return new Date(year, month - 1, day);
}

export function isSameDayInKolkata(a: Date, b: Date): boolean {
  const pa = toKolkataDateParts(a);
  const pb = toKolkataDateParts(b);
  return pa.year === pb.year && pa.month === pb.month && pa.day === pb.day;
}

export type SalePhase = "upcoming" | "live" | "past";

export function getSalePhase(sale: Sale, now: Date = getNowInKolkata()): SalePhase {
  const start = new Date(sale.expectedStart);
  const end = new Date(sale.expectedEnd);
  const today = startOfDayInKolkata(now);
  const startDay = startOfDayInKolkata(start);
  const endDay = startOfDayInKolkata(end);

  if (today < startDay) return "upcoming";
  if (today > endDay) return "past";
  return "live";
}

export function isUpcoming(sale: Sale, now?: Date): boolean {
  return getSalePhase(sale, now) === "upcoming";
}

export function isLive(sale: Sale, now?: Date): boolean {
  return getSalePhase(sale, now) === "live";
}

export function isPast(sale: Sale, now?: Date): boolean {
  return getSalePhase(sale, now) === "past";
}

export function daysBetween(a: Date, b: Date): number {
  const aDay = startOfDayInKolkata(a);
  const bDay = startOfDayInKolkata(b);
  const diffMs = bDay.getTime() - aDay.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function daysUntil(date: Date, now: Date = getNowInKolkata()): number {
  return daysBetween(now, date);
}

export function isWithinDays(
  date: Date | string,
  days: number,
  now: Date = getNowInKolkata()
): boolean {
  const target = new Date(date).getTime();
  const diffDays = (target - now.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= days;
}

export function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: KOLKATA_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: KOLKATA_TZ,
    day: "numeric",
    month: "short",
  }).format(date);
}

export function getSalesByPhase(sales: Sale[], now: Date = getNowInKolkata()) {
  return {
    upcoming: sales.filter((s) => isUpcoming(s, now)),
    live: sales.filter((s) => isLive(s, now)),
    past: sales.filter((s) => isPast(s, now)),
  };
}

export function sortByStartDate(sales: Sale[]): Sale[] {
  return [...sales].sort((a, b) => new Date(a.expectedStart).getTime() - new Date(b.expectedStart).getTime());
}

export function findSaleBySlug(sales: Sale[], slug: string): Sale | undefined {
  return sales.find((s) => s.slug === slug);
}

export type CategoryAdvice = {
  category: string;
  verdict: string;
  reasoning: string;
  sale?: Sale;
  days?: number;
  link?: string;
};

const RELEVANT_CATEGORY_ALIASES: Record<string, string[]> = {
  smartphones: ["smartphones", "mobile", "phones"],
  laptops: ["laptops", "electronics", "computers"],
  tvs: ["tvs", "televisions", "electronics", "large appliances"],
  fashion: ["fashion", "winter wear", "apparel", "footwear", "accessories"],
  appliances: ["appliances", "large appliances", "kitchen", "home"],
  groceries: ["groceries", "supermarket", "food"],
};

function categoryMatches(sale: Sale, category: string): boolean {
  const key = category.toLowerCase();
  const aliases = RELEVANT_CATEGORY_ALIASES[key] ?? [key];
  return sale.bestCategories.some((bc) =>
    aliases.some((alias) => bc.category.toLowerCase().includes(alias))
  );
}

export function getBuyNowOrWaitAdvice(
  category: string,
  sales: Sale[],
  now: Date = getNowInKolkata()
): CategoryAdvice {
  const relevant = sales.filter((s) => categoryMatches(s, category));
  const sorted = sortByStartDate(relevant);

  const liveSale = sorted.find((s) => isLive(s, now));
  if (liveSale) {
    return {
      category,
      verdict: `Buy now: ${liveSale.name} is live.`,
      reasoning: `${liveSale.name} (${liveSale.store}) is running from ${formatShortDate(new Date(liveSale.expectedStart))} to ${formatShortDate(new Date(liveSale.expectedEnd))}.`,
      sale: liveSale,
      link: `/sales/${liveSale.slug}`,
    };
  }

  const upcoming = sorted.filter((s) => isUpcoming(s, now));
  const nextSale = upcoming[0];
  if (nextSale) {
    const start = new Date(nextSale.expectedStart);
    const days = daysUntil(start, now);
    if (days <= 30) {
      return {
        category,
        verdict: `Wait: ${nextSale.name} starts in ${days} day${days === 1 ? "" : "s"}.`,
        reasoning: `${nextSale.name} (${nextSale.store}) begins on ${formatDisplayDate(start)}. It covers ${category}.`,
        sale: nextSale,
        days,
        link: `/sales/${nextSale.slug}`,
      };
    }
  }

  const allUpcoming = sortByStartDate(sales).filter((s) => isUpcoming(s, now));
  const nextAny = allUpcoming[0];
  if (nextAny) {
    const start = new Date(nextAny.expectedStart);
    const days = daysUntil(start, now);
    return {
      category,
      verdict: `Buy now if you need it. Next relevant sale is in ${days} day${days === 1 ? "" : "s"}.`,
      reasoning: `No ${category}-focused sale is imminent. The next sale overall is ${nextAny.name} on ${formatDisplayDate(start)}.`,
      sale: nextAny,
      days,
      link: `/sales/${nextAny.slug}`,
    };
  }

  return {
    category,
    verdict: "Buy now if you need it. No upcoming sales found.",
    reasoning: "There are no scheduled sales in the calendar right now.",
  };
}
