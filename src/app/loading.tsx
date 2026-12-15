export const revalidate = 3600;

function SkeletonLine({ className = "h-3 w-full" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-zinc-200 ${className}`} aria-hidden="true" />
  );
}

function SkeletonTextBlock({ rows = 3, width = "full" }: { rows?: number; width?: string }) {
  const w = width === "full" ? "w-full" : `w-${width}`;
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonLine key={i} className={`h-3 ${w} ${i === rows - 1 ? "w-3/4" : ""}`} />
      ))}
    </div>
  );
}

function SkeletonSaleCard() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="space-y-3">
        <SkeletonLine className="h-8 w-1/2" />
        <SkeletonTextBlock rows={2} />
        <div className="grid grid-cols-2 gap-2">
          <SkeletonLine className="h-3 w-1/3" />
          <SkeletonLine className="h-3 w-1/3" />
        </div>
      </div>
    </div>
  );
}

function SkeletonNewsItem() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="space-y-3">
        <SkeletonLine className="h-5 w-3/4" />
        <SkeletonTextBlock rows={2} />
        <div className="grid grid-cols-2 gap-2">
          <SkeletonLine className="h-3 w-1/3" />
          <SkeletonLine className="h-3 w-1/3" />
        </div>
      </div>
    </div>
  );
}

function SkeletonTipCard() {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="w-8 h-8 rounded-full bg-zinc-200 animate-pulse mb-3" />
      <SkeletonLine className="h-4 w-1/2 mb-1" />
      <SkeletonLine className="h-3 w-full mt-2" />
    </div>
  );
}

function SkeletonAdviceCard() {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-zinc-200 p-2 animate-pulse" />
          <div>
            <SkeletonLine className="h-5 w-1/3" />
            <SkeletonLine className="h-3 w-1/4 mt-2" />
          </div>
        </div>
        <div className="rounded-full bg-zinc-200 p-2 animate-pulse" />
      </div>
      <div className="mt-4">
        <SkeletonLine className="h-4 w-1/2" />
        <SkeletonLine className="h-3 w-3/4 mt-2" />
        <SkeletonLine className="h-3 w-full mt-2" />
      </div>
    </article>
  );
}

export default function Loading() {
  return (
    <div className="space-y-10 sm:space-y-14">
      {/* Live sales banner skeleton */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
        <div className="space-y-3">
          <SkeletonLine className="h-4 w-1/3" />
          <SkeletonTextBlock rows={2} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <SkeletonSaleCard key={i} />
            ))}
          </div>
        </div>
      </div>

      {/* Hero skeleton */}
      <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-zinc-50 p-6 sm:p-8 md:p-12">
        <div className="text-center md:text-left">
          <SkeletonLine className="inline-block h-6 w-24 rounded-full" />
          <SkeletonLine className="h-10 w-1/3 mt-4" />
          <SkeletonTextBlock rows={2} width="1/2" />
          <div className="mt-8 border-t border-zinc-200 pt-8">
            <SkeletonLine className="h-4 w-1/3" />
            <div className="mt-4 flex flex-col items-center gap-6 text-center md:flex-row md:items-start md:justify-between md:text-left">
              <div className="flex-1">
                <SkeletonLine className="h-8 w-1/2" />
                <SkeletonTextBlock rows={2} />
              </div>
              <div className="w-full md:w-auto">
                <div className="rounded-full border border-zinc-200 bg-zinc-200 h-16 w-16 animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming sales skeleton */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <SkeletonLine className="h-5 w-1/3" />
          <SkeletonLine className="h-5 w-20" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonSaleCard key={i} />
          ))}
        </div>
      </section>

      {/* Recent sale news skeleton */}
      <section>
        <div className="mb-4 flex items-baseline justify-between gap-2">
          <SkeletonLine className="h-5 w-1/3" />
          <SkeletonLine className="h-5 w-20" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonNewsItem key={i} />
          ))}
        </div>
      </section>

      {/* Smart shopping tips skeleton */}
      <section className="bg-zinc-50 rounded-2xl border border-zinc-200 p-6 sm:p-8">
        <div className="mb-6 flex items-baseline justify-between gap-2">
          <SkeletonLine className="h-5 w-1/3" />
          <SkeletonLine className="h-5 w-20" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonTipCard key={i} />
          ))}
        </div>
      </section>

      {/* Best time to buy skeleton */}
      <section>
        <div className="mb-6 flex items-baseline justify-between gap-2">
          <SkeletonLine className="h-5 w-1/3" />
          <SkeletonLine className="h-5 w-20" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonTipCard key={i} />
          ))}
        </div>
      </section>

      {/* Buy now or wait widget skeleton */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <SkeletonLine className="h-5 w-1/3" />
            <SkeletonLine className="h-3 w-1/2 mt-2" />
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonAdviceCard key={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
