import Link from "next/link";
import type { Sale } from "@/types/sale";
import { formatDisplayDate } from "@/lib/sales";
import SaleBadge from "./SaleBadge";

export type SaleCardProps = {
  sale: Sale;
  showPhase?: boolean;
};

export default function SaleCard({ sale, showPhase = true }: SaleCardProps) {
  const start = new Date(sale.expectedStart);
  const end = new Date(sale.expectedEnd);
  return (
    <Link
      href={`/sales/${sale.slug}`}
      className="group flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-accent/50 hover:shadow-md"
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SaleBadge status={sale.status} />
        {showPhase && (
          <span className="text-xs font-medium text-zinc-500">
            {formatDisplayDate(start)} to {formatDisplayDate(end)}
          </span>
        )}
      </div>
      <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-accent">
        {sale.name}
      </h3>
      <p className="my-2 text-sm leading-relaxed text-zinc-600">
        {sale.summary}
      </p>
      <div className="mt-auto flex items-baseline gap-2 border-t border-zinc-100 pt-3">
        <span className="text-sm font-medium text-zinc-600">{sale.store}</span>
        <span className="ml-auto text-sm font-medium text-accent">
          View sale &rarr;
        </span>
      </div>
    </Link>
  );
}
