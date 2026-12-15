import Link from "next/link";
import type { Sale } from "@/types/sale";
import { formatDisplayDate, daysUntil } from "@/lib/sales";

export type LiveSaleBannerProps = {
  sales: Sale[];
};

/**
 * Prominent "Live now" section for the home page.
 * Shows one card per live sale with a pulsing LIVE badge and "ends in X days".
 * Returns null when the sales array is empty.
 */
export default function LiveSaleBanner({ sales }: LiveSaleBannerProps) {
  if (sales.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <h2 className="text-lg font-semibold text-foreground sm:text-xl">
          Live now
        </h2>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
          {sales.length} {sales.length === 1 ? "sale" : "sales"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sales.map((sale) => {
          const end = new Date(sale.expectedEnd);
          const days = daysUntil(end);
          const endsLabel =
            days > 1
              ? `Ends in ${days} days`
              : days === 1
              ? "Ends tomorrow"
              : "Ends today";

          return (
            <Link
              key={sale.slug}
              href={`/sales/${sale.slug}`}
              className="group flex h-full flex-col rounded-xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 transition-all hover:border-emerald-400 hover:shadow-md"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                  Live
                </span>
                <span className="text-xs font-medium text-emerald-700">
                  {endsLabel}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-emerald-700">
                {sale.name}
              </h3>
              <p className="my-2 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                {sale.summary}
              </p>
              <div className="mt-auto flex items-baseline gap-2 border-t border-emerald-100 pt-3">
                <span className="text-sm font-medium text-zinc-600">
                  {sale.store}
                </span>
                <span className="ml-auto text-sm font-medium text-emerald-700">
                  Shop now &rarr;
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}