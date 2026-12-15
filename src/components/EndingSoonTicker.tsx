import Link from "next/link";
import type { Sale } from "@/types/sale";
import { daysUntil } from "@/lib/sales";

export type EndingSoonTickerProps = {
  sales: Sale[];
  className?: string;
};

export default function EndingSoonTicker({
  sales,
  className,
}: EndingSoonTickerProps) {
  const now = new Date();
  const endingSoon = sales.filter((s) => {
    const d = daysUntil(new Date(s.expectedEnd), now);
    return d >= 0 && d <= 2;
  });

  if (endingSoon.length === 0) return null;

  return (
    <section className={`mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:p-5 ${className ?? ""}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
        </span>
        <h3 className="text-sm font-semibold text-amber-800">
          Ending soon — shop before it&apos;s gone
        </h3>
      </div>
      <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
        {endingSoon.map((sale) => {
          const d = daysUntil(new Date(sale.expectedEnd), now);
          return (
            <Link
              key={sale.slug}
              href={`/sales/${sale.slug}`}
              className="flex-shrink-0 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-amber-700 hover:bg-amber-100 transition-colors"
            >
              <div className="font-bold text-amber-800">{sale.name}</div>
              <div className="mt-0.5 text-[10px] text-amber-600">
                {d <= 1 ? "Ends today" : `Ends in ${d} day${d === 1 ? "" : "s"}`}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
