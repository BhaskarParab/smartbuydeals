import { describe, expect, it } from "vitest";
import type { Signal, SourceResult } from "@/lib/signals/types";
import { liveVerdict, allVerdicts } from "@/lib/verdict";

const NOW = new Date("2026-12-15T10:00:00Z");

function signal(opts: {
  id: string;
  title: string;
  url: string;
  source: Signal["source"];
  category: string;
  publishedAt: string;
  snippet?: string;
  score?: number;
}): Signal {
  return {
    id: opts.id,
    title: opts.title,
    url: opts.url,
    source: opts.source,
    category: opts.category,
    publishedAt: opts.publishedAt,
    snippet: opts.snippet,
    score: opts.score,
  };
}

function result(source: Signal["source"], signals: Signal[]): SourceResult {
  return { source, ok: true, signals };
}

function recentDays(daysAgo: number): string {
  return new Date(NOW.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

function futureDays(daysAhead: number): string {
  return new Date(NOW.getTime() + daysAhead * 24 * 60 * 60 * 1000).toISOString();
}

describe("liveVerdict", () => {
  it("returns buy-now when recent news has live-sale phrases", () => {
    const results: SourceResult[] = [
      result("google-news", [
        signal({
          id: "1",
          title: "Amazon sale live now on smartphones",
          url: "https://example.com/a",
          source: "google-news",
          category: "smartphones",
          publishedAt: recentDays(1),
          snippet: "Sale kicks off today across India",
        }),
      ]),
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    expect(v.verdict.verdict).toBe("buy-now");
    expect(v.verdict.evidence.length).toBeGreaterThan(0);
  });

  it("returns buy-now when >=3 reddit deals with decent score", () => {
    const results: SourceResult[] = [
      result("reddit", [
        signal({
          id: "r1",
          title: "Great smartphone deal on Flipkart",
          url: "https://reddit.com/r1",
          source: "reddit",
          category: "smartphones",
          publishedAt: recentDays(1),
          score: 50,
        }),
        signal({
          id: "r2",
          title: "iPhone discount deal",
          url: "https://reddit.com/r2",
          source: "reddit",
          category: "smartphones",
          publishedAt: recentDays(1),
          score: 30,
        }),
        signal({
          id: "r3",
          title: "Samsung Galaxy deal",
          url: "https://reddit.com/r3",
          source: "reddit",
          category: "smartphones",
          publishedAt: recentDays(1),
          score: 20,
        }),
      ]),
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    expect(v.verdict.verdict).toBe("buy-now");
  });

  it("returns wait when a sale starts within the wait window", () => {
    const results: SourceResult[] = [
      result("sales-calendar", [
        signal({
          id: "sc1",
          title: "Republic Day Sale — Smartphones",
          url: "/sales/republic-day-sale-2027",
          source: "sales-calendar",
          category: "smartphones",
          publishedAt: futureDays(10), // within 30-day window
        }),
      ]),
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    expect(v.verdict.verdict).toBe("wait");
    expect(v.verdict.evidence.length).toBeGreaterThan(0);
  });

  it("returns unknown when no signals exist", () => {
    const results: SourceResult[] = [
      result("google-news", []),
      result("reddit", []),
      result("sales-calendar", []),
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    expect(v.verdict.verdict).toBe("unknown");
    expect(v.verdict.reason).toContain("We don't know yet");
    expect(v.verdict.evidence.length).toBe(0);
  });

  it("returns buy-now when urgency flag set and no sale within window", () => {
    const results: SourceResult[] = [
      result("google-news", []),
      result("reddit", []),
      result("sales-calendar", []),
    ];

    const v = liveVerdict("smartphones", results, {
      now: NOW,
      userUrgencyDays: 7,
    });
    expect(v.verdict.verdict).toBe("buy-now");
    expect(v.verdict.confidence).toBe("low");
  });

  it("includes confidence level", () => {
    const results: SourceResult[] = [
      result("google-news", [
        signal({
          id: "1",
          title: "Smartphone sale live now",
          url: "https://example.com/a",
          source: "google-news",
          category: "smartphones",
          publishedAt: recentDays(1),
        }),
        signal({
          id: "2",
          title: "Mobile phone deals live",
          url: "https://example.com/b",
          source: "google-news",
          category: "smartphones",
          publishedAt: recentDays(2),
        }),
      ]),
      result("reddit", [
        signal({
          id: "r1",
          title: "Phone deal",
          url: "https://reddit.com/r1",
          source: "reddit",
          category: "smartphones",
          publishedAt: recentDays(1),
          score: 50,
        }),
      ]),
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    // Two source types (google-news + reddit) => high confidence
    expect(["medium", "high"]).toContain(v.verdict.confidence);
  });

  it("includes evidence links with source attribution", () => {
    const results: SourceResult[] = [
      result("google-news", [
        signal({
          id: "1",
          title: "Amazon sale live now",
          url: "https://example.com/sale",
          source: "google-news",
          category: "smartphones",
          publishedAt: recentDays(1),
        }),
      ]),
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    expect(v.verdict.verdict).toBe("buy-now");
    expect(v.verdict.evidence[0].url).toBe("https://example.com/sale");
    expect(v.verdict.evidence[0].source).toBe("google-news");
    expect(v.verdict.evidence[0].title).toBe("Amazon sale live now");
  });

  it("handles failed sources gracefully (allSettled)", () => {
    const results: SourceResult[] = [
      { source: "google-news", ok: false, signals: [], error: "403" },
      { source: "reddit", ok: true, signals: [] },
      { source: "sales-calendar", ok: true, signals: [] },
    ];

    const v = liveVerdict("smartphones", results, { now: NOW });
    expect(v.verdict.verdict).toBe("unknown");
  });

  it("allVerdicts returns a verdict for every category", () => {
    const results: SourceResult[] = [
      result("google-news", []),
      result("reddit", []),
      result("sales-calendar", []),
    ];

    const vs = allVerdicts(results, { now: NOW });
    expect(vs.length).toBeGreaterThan(0);
    for (const v of vs) {
      expect(["buy-now", "wait", "unknown"]).toContain(
        v.verdict.verdict
      );
      expect(["low", "medium", "high"]).toContain(v.verdict.confidence);
    }
  });
});
