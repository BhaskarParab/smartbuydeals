"use client";

import { useState, useCallback } from "react";
import type { LiveVerdict, Verdict } from "@/lib/verdict";
import { CATEGORIES } from "@/lib/categories";

type BuyNowOrWaitWidgetProps = {
  verdicts: LiveVerdict[];
};

const VERDICT_STYLE: Record<
  Verdict["verdict"],
  { bg: string; text: string; border: string }
> = {
  "buy-now": { bg: "bg-emerald-50", text: "text-emerald-800", border: "border-emerald-200" },
  wait: { bg: "bg-amber-50", text: "text-amber-800", border: "border-amber-200" },
  unknown: { bg: "bg-zinc-50", text: "text-zinc-600", border: "border-zinc-200" },
};

const CONFIDENCE_STYLE: Record<Verdict["confidence"], string> = {
  high: "text-emerald-600",
  medium: "text-amber-600",
  low: "text-zinc-500",
};

export default function BuyNowOrWaitWidget({ verdicts }: BuyNowOrWaitWidgetProps) {
  const [category, setCategory] = useState<string>(CATEGORIES[0]?.id ?? "");
  const [urgencyDays, setUrgencyDays] = useState<number | "">("");

  const selected = verdicts.find((v) => v.category === category);
  const verdict = selected?.verdict;

  const handleUrgencyChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setUrgencyDays(e.target.value === "" ? "" : Number(e.target.value));
  }, []);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground sm:text-xl">
            Should I buy now or wait?
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Live verdicts computed from Google News, r/dealsindia, Desidime and
            Wikipedia signals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-zinc-500">
            I need it within:
          </label>
          <select
            value={urgencyDays === "" ? "" : String(urgencyDays)}
            onChange={handleUrgencyChange}
            className="rounded border border-zinc-200 bg-white px-2.5 py-1.5 text-sm text-zinc-700 focus:border-accent focus:outline-none"
          >
            <option value="">Any time</option>
            <option value="7">7 days</option>
            <option value="14">14 days</option>
            <option value="30">30 days</option>
          </select>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Category tabs */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 mb-3">
            Pick a category
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const v = verdicts.find((x) => x.category === cat.id);
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  aria-pressed={active}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Verdict panel */}
        <div className="rounded-xl border border-zinc-100 bg-zinc-50/60 p-4 sm:p-5">
          {verdict ? (
            <div className="space-y-3">
              <div className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${VERDICT_STYLE[verdict.verdict].bg} ${VERDICT_STYLE[verdict.verdict].text} ${VERDICT_STYLE[verdict.verdict].border}`}>
                {verdict.verdict.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </div>
              <p className={`text-base font-semibold ${CONFIDENCE_STYLE[verdict.confidence]}`}>
                {verdict.reason}
              </p>
              <p className="text-xs text-zinc-500">
                How sure are we:{" "}
                <span className={`font-medium ${CONFIDENCE_STYLE[verdict.confidence]}`}>
                  {verdict.confidence}
                </span>
              </p>
              {verdict.evidence.length > 0 ? (
                <div className="mt-2 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Based on:
                  </p>
                  {verdict.evidence.map((e, i) => (
                    <a
                      key={i}
                      href={e.url}
                      target="_blank"
                      rel="nofollow noopener noreferrer"
                      className="text-xs text-accent hover:underline block"
                    >
                      {e.title} — {e.source}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  No news found yet for this one.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-zinc-500">
              No verdict available for {category}.
            </p>
          )}
        </div>
      </div>

      {selected && (
        <div className="mt-4 pt-4 border-t border-zinc-100 text-xs text-zinc-500">
          Last updated:
          <time dateTime={selected.lastUpdated}>
            {new Date(selected.lastUpdated).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </time>
          .
        </div>
      )}

      <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <p className="text-xs text-zinc-500 leading-relaxed">
          Signals from Google News, r/dealsindia, Desidime and Wikipedia.
          Verdicts are automated estimates, not financial advice. Sale dates
          are expected and verified manually.
        </p>
      </div>
    </section>
  );
}
