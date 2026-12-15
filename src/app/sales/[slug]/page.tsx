import { Metadata } from "next";
import sales from "@/data/sales.json";
import type { Sale } from "@/types/sale";
import {
  findSaleBySlug,
  getSalePhase,
  formatDisplayDate,
} from "@/lib/sales";
import Countdown from "@/components/Countdown";
import SaleBadge from "@/components/SaleBadge";
import Link from "next/link";

export const revalidate = 3600;

export function generateStaticParams() {
  return (sales as Sale[]).map((sale) => ({
    slug: sale.slug,
  }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const sale = findSaleBySlug(sales as Sale[], params.slug);
  if (!sale) {
    return { title: "Sale not found" };
  }
  return {
    title: sale.name,
    description: sale.summary,
    openGraph: {
      title: `${sale.name} - SmartBuyDeal`,
      description: sale.summary,
      type: "website",
      url: `https://smartbuydeal.in/sales/${sale.slug}`,
    },
  };
}

export default function SaleDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const sale = findSaleBySlug(sales as Sale[], params.slug);
  if (!sale) {
    return (
      <div className="py-12 text-center">
        <h1 className="text-2xl font-bold text-foreground">Sale not found</h1>
        <Link
          href="/sales"
          className="mt-4 inline-block text-sm font-medium text-accent hover:underline"
        >
          &larr; Back to all sales
        </Link>
      </div>
    );
  }

  const start = new Date(sale.expectedStart);
  const end = new Date(sale.expectedEnd);
  const phase = getSalePhase(sale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: sale.name,
    startDate: sale.expectedStart,
    endDate: sale.expectedEnd,
    eventStatus:
      phase === "live"
        ? "https://schema.org/EventScheduled"
        : phase === "past"
        ? "https://schema.org/EventCancelled"
        : "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: sale.store,
    },
    description: sale.summary,
    url: `https://smartbuydeal.in/sales/${sale.slug}`,
  };

  const phaseStyle = {
    live: "text-emerald-700 bg-emerald-50 border-emerald-200",
    past: "text-zinc-500 bg-zinc-50 border-zinc-200",
    upcoming: "text-amber-700 bg-amber-50 border-amber-200",
  }[phase];

  return (
    <div className="space-y-8">
      <Link
        href="/sales"
        className="inline-flex items-center gap-1 text-sm font-medium text-zinc-500 transition-colors hover:text-accent"
      >
        &larr; All sales
      </Link>

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {sale.name}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SaleBadge status={sale.status} />
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${phaseStyle}`}
          >
            {phase.charAt(0).toUpperCase() + phase.slice(1)}
          </span>
          <span className="text-xs font-medium text-zinc-500">
            Verified {formatDisplayDate(new Date(sale.lastVerified))}
          </span>
        </div>
        <p className="mt-4 text-base leading-relaxed text-zinc-600 sm:text-lg">
          {sale.summary}
        </p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-2">
          <h2 className="text-lg font-semibold text-foreground">Dates</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            <div className="grid grid-cols-3 gap-2 border-b border-zinc-100 pb-3">
              <dt className="text-zinc-500">Starts</dt>
              <dd className="col-span-2 font-medium text-zinc-900">
                {formatDisplayDate(start)}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-2 border-b border-zinc-100 pb-3">
              <dt className="text-zinc-500">Ends</dt>
              <dd className="col-span-2 font-medium text-zinc-900">
                {formatDisplayDate(end)}
              </dd>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <dt className="text-zinc-500">Store</dt>
              <dd className="col-span-2 font-medium text-zinc-900">
                {sale.store}
              </dd>
            </div>
          </dl>

          {phase === "upcoming" && (
            <div className="mt-6">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Countdown to start
              </h3>
              <Countdown endDate={sale.expectedStart} />
            </div>
          )}
          {phase === "live" && (
            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-800">
                This sale is live now. Ends {formatDisplayDate(end)}.
              </p>
            </div>
          )}
          {phase === "past" && (
            <div className="mt-6 rounded-lg border border-zinc-200 bg-zinc-50 p-4">
              <p className="text-sm font-medium text-zinc-700">
                This sale has ended.
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-20">
            <h2 className="text-lg font-semibold text-foreground">
              Best categories
            </h2>
            <ul className="mt-4 space-y-3">
              {sale.bestCategories.map((cat) => (
                <li
                  key={cat.category}
                  className="border-b border-zinc-100 pb-3 last:border-b-0 last:pb-0"
                >
                  <p className="text-sm font-medium text-foreground">
                    {cat.category}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">{cat.note}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-foreground">Tips</h2>
            <ul className="mt-4 space-y-2 text-sm text-zinc-600">
              {sale.tips.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span className="mt-1 text-accent" aria-hidden="true">
                    &bull;
                  </span>
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <a
              href={sale.affiliateUrl}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="block w-full rounded-xl bg-accent px-4 py-3 text-center font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Go to sale
            </a>
            <p className="mt-2 text-center text-xs text-zinc-400">
              Affiliate link
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
