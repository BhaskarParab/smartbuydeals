"use client";

import { useState } from "react";
import type { Sale } from "@/types/sale";
import SaleCard from "@/components/SaleCard";

type Phase = "upcoming" | "live" | "past";

const TABS: { key: Phase; label: string }[] = [
  { key: "upcoming", label: "Upcoming" },
  { key: "live", label: "Live now" },
  { key: "past", label: "Past" },
];

type SalesPageClientProps = {
  upcoming: Sale[];
  live: Sale[];
  past: Sale[];
};

export default function SalesPageClient({
  upcoming,
  live,
  past,
}: SalesPageClientProps) {
  const [phase, setPhase] = useState<Phase>("upcoming");

  const byPhase: Record<Phase, Sale[]> = { upcoming, live, past };
  const activeSales = byPhase[phase];
  const counts: Record<Phase, number> = {
    upcoming: upcoming.length,
    live: live.length,
    past: past.length,
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          All Sales
        </h1>
        <p className="mt-2 text-zinc-600">
          Track upcoming, live, and past sales across Indian online stores.
        </p>
      </div>

      {/* Tabs (horizontally scrollable on small screens) */}
      <div className="overflow-x-auto">
        <div
          role="tablist"
          aria-label="Sale phase"
          className="inline-flex min-w-full gap-1 border-b border-zinc-200 sm:gap-2"
        >
          {TABS.map((tab) => {
            const active = phase === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setPhase(tab.key)}
                className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors sm:px-4 ${
                  active
                    ? "border-accent text-accent"
                    : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700"
                }`}
              >
                {tab.label}
                <span
                  className={`ml-1.5 inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                    active
                      ? "bg-accent/10 text-accent"
                      : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeSales.length > 0 ? (
          activeSales.map((sale) => <SaleCard key={sale.slug} sale={sale} />)
        ) : (
          <div className="col-span-full py-12 text-center">
            <p className="text-zinc-500">
              {phase === "upcoming"
                ? "No upcoming sales scheduled."
                : phase === "live"
                ? "No sales are live right now."
                : "No past sales yet."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
