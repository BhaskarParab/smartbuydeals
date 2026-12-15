import { describe, expect, it } from "vitest";
import type { Sale } from "@/types/sale";
import {
  getSalePhase,
  isUpcoming,
  isLive,
  isPast,
  daysUntil,
  getSalesByPhase,
  sortByStartDate,
  findSaleBySlug,
  getBuyNowOrWaitAdvice,
  formatDisplayDate,
} from "@/lib/sales";

const now = new Date("2026-12-15T10:00:00Z");

const upcomingSale: Sale = {
  slug: "future-sale",
  name: "Future Sale",
  store: "Store A",
  type: "seasonal",
  expectedStart: "2027-01-10",
  expectedEnd: "2027-01-20",
  status: "expected",
  lastVerified: "2026-12-01",
  summary: "A future sale.",
  bestCategories: [{ category: "Smartphones", note: "note" }],
  tips: ["tip"],
  affiliateUrl: "#",
};

const liveSale: Sale = {
  slug: "live-sale",
  name: "Live Sale",
  store: "Store B",
  type: "annual",
  expectedStart: "2026-12-10",
  expectedEnd: "2026-12-20",
  status: "confirmed",
  lastVerified: "2026-12-01",
  summary: "A live sale.",
  bestCategories: [{ category: "Laptops", note: "note" }],
  tips: ["tip"],
  affiliateUrl: "#",
};

const pastSale: Sale = {
  slug: "past-sale",
  name: "Past Sale",
  store: "Store C",
  type: "seasonal",
  expectedStart: "2026-11-01",
  expectedEnd: "2026-11-05",
  status: "expected",
  lastVerified: "2026-12-01",
  summary: "A past sale.",
  bestCategories: [{ category: "TVs", note: "note" }],
  tips: ["tip"],
  affiliateUrl: "#",
};

describe("sale phase", () => {
  it("returns upcoming for a future sale", () => {
    expect(getSalePhase(upcomingSale, now)).toBe("upcoming");
    expect(isUpcoming(upcomingSale, now)).toBe(true);
    expect(isLive(upcomingSale, now)).toBe(false);
    expect(isPast(upcomingSale, now)).toBe(false);
  });

  it("returns live for a sale spanning now", () => {
    expect(getSalePhase(liveSale, now)).toBe("live");
    expect(isLive(liveSale, now)).toBe(true);
  });

  it("returns past for an ended sale", () => {
    expect(getSalePhase(pastSale, now)).toBe("past");
    expect(isPast(pastSale, now)).toBe(true);
  });
});

describe("daysUntil", () => {
  it("computes days to a future date", () => {
    const d = daysUntil(new Date("2026-12-20T00:00:00Z"), now);
    expect(d).toBeGreaterThanOrEqual(4);
    expect(d).toBeLessThanOrEqual(6);
  });

  it("returns 0 or negative for a past date", () => {
    expect(daysUntil(new Date("2026-12-10T00:00:00Z"), now)).toBeLessThanOrEqual(0);
  });
});

describe("getSalesByPhase", () => {
  it("groups sales correctly", () => {
    const sales = [upcomingSale, liveSale, pastSale];
    const grouped = getSalesByPhase(sales, now);
    expect(grouped.upcoming).toHaveLength(1);
    expect(grouped.live).toHaveLength(1);
    expect(grouped.past).toHaveLength(1);
  });
});

describe("sortByStartDate", () => {
  it("sorts ascending by start date", () => {
    const sales = [upcomingSale, pastSale, liveSale];
    const sorted = sortByStartDate(sales);
    expect(sorted[0].slug).toBe("past-sale");
    expect(sorted[1].slug).toBe("live-sale");
    expect(sorted[2].slug).toBe("future-sale");
  });
});

describe("findSaleBySlug", () => {
  it("finds a sale by slug", () => {
    expect(findSaleBySlug([upcomingSale], "future-sale")).toBe(upcomingSale);
    expect(findSaleBySlug([upcomingSale], "missing")).toBeUndefined();
  });
});

describe("getBuyNowOrWaitAdvice", () => {
  it("returns buy now when a relevant sale is live", () => {
    const sales = [liveSale];
    const advice = getBuyNowOrWaitAdvice("laptops", sales, now);
    expect(advice.verdict).toContain("Buy now:");
    expect(advice.verdict).toContain("Live Sale");
    expect(advice.sale?.slug).toBe("live-sale");
  });

  it("returns wait when a relevant sale starts within 30 days", () => {
    const sales = [upcomingSale];
    const advice = getBuyNowOrWaitAdvice("smartphones", sales, now);
    expect(advice.verdict).toContain("Wait:");
    expect(advice.days).toBeGreaterThan(0);
    expect(advice.days).toBeLessThanOrEqual(30);
  });

  it("returns buy now otherwise", () => {
    const sales = [pastSale];
    const advice = getBuyNowOrWaitAdvice("tvs", sales, now);
    expect(advice.verdict).toContain("Buy now if you need it.");
  });

  it("handles unknown category gracefully", () => {
    const sales = [upcomingSale];
    const advice = getBuyNowOrWaitAdvice("groceries", sales, now);
    expect(advice.verdict).toBeDefined();
  });
});

describe("formatDisplayDate", () => {
  it("formats a date", () => {
    const out = formatDisplayDate(new Date("2027-01-10T00:00:00Z"));
    expect(typeof out).toBe("string");
    expect(out.length).toBeGreaterThan(0);
  });
});
