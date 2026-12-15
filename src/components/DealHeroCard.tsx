import Link from "next/link";
import type { NewsArticle } from "@/types/news";

function categoryEmoji(product: string): string {
  const p = product.toLowerCase();
  if (/iphone|samsung|pixel|oneplus|phone|mobile/.test(p)) return "📱";
  if (/laptop|macbook|computer|notebook/.test(p)) return "💻";
  if (/tv|television|oled|qled|smart tv/.test(p)) return "📺";
  if (/shoe|sneaker|fashion|footwear|clothing|apparel|myntra|ajio/.test(p)) return "👕";
  if (/fridge|refrigerator|ac|air conditioner|washing|appliance|microwave/.test(p)) return "❄️";
  if (/headphone|earbud|earphone|audio|speaker/.test(p)) return "🎧";
  return "🛍️";
}

function dealBg(discount: number): string {
  if (discount >= 60) return "bg-emerald-100";
  if (discount >= 40) return "bg-amber-100";
  return "bg-zinc-100";
}

function dealBorder(discount: number): string {
  if (discount >= 60) return "border-emerald-200";
  if (discount >= 40) return "border-amber-200";
  return "border-zinc-200";
}

function dealText(discount: number): string {
  if (discount >= 60) return "text-emerald-700";
  if (discount >= 40) return "text-amber-700";
  return "text-zinc-600";
}

export type DealHeroCardProps = {
  article: NewsArticle;
  className?: string;
};

export default function DealHeroCard({
  article,
  className,
}: DealHeroCardProps) {
  const deal = article.deal;
  const discount = deal?.discountPercent ?? 0;
  const product = deal?.product || article.title;
  const store = deal?.store || "Online store";
  const emoji = categoryEmoji(product);

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border ${dealBorder(discount)} bg-gradient-to-br from-white to-zinc-50 p-6 sm:p-8 ${className ?? ""}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-6">
        <div className="shrink-0 w-24 h-24 rounded-2xl flex items-center justify-center text-5xl mb-4 sm:mb-0 ${dealBg(discount)}">
          {emoji}
        </div>
        <div className="flex-1">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold border ${dealBg(discount)} ${dealText(discount)} ${dealBorder(discount)} mb-3 block`}
          >
            {discount > 0 ? `Up to ${discount}% off` : "Deal available"}
          </span>
          <h3 className="text-xl font-bold text-foreground sm:text-2xl leading-snug">
            {product}
          </h3>
          <p className="mt-1 text-sm text-zinc-600">{store}</p>
          {article.snippet && (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-600">
              {article.snippet}
            </p>
          )}
          <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <Link
              href={article.url}
              target="_blank"
              rel="nofollow noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent/90 transition-colors"
            >
              Shop now
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
