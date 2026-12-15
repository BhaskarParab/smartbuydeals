export const revalidate = 3600;

function SkeletonLine({ className = "h-3 w-full" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-zinc-200 ${className}`} aria-hidden="true" />
  );
}

function SkeletonSaleCard() {
  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <SkeletonLine className="h-5 w-12 rounded-full" />
        <SkeletonLine className="h-5 w-1/3" />
      </div>
      <SkeletonLine className="h-6 w-1/2 mb-2" />
      <SkeletonTextBlock rows={2} />
      <div className="mt-auto flex items-baseline gap-2 border-t border-zinc-100 pt-3">
        <SkeletonLine className="h-5 w-1/4" />
        <SkeletonLine className="h-5 w-1/4" />
      </div>
    </div>
  );
}

function SkeletonTextBlock({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonLine key={i} className={`h-3 ${i === rows - 1 ? "w-3/4" : "w-full"}`} />
      ))}
    </div>
  );
}

export default function Loading() {
  return (
    <div className="space-y-8">
      <div>
        <SkeletonLine className="h-10 w-1/3" />
        <SkeletonTextBlock rows={2} />
      </div>

      <div className="overflow-x-auto">
        <div className="inline-flex min-w-full gap-1 border-b border-zinc-200 sm:gap-2">
          {[1, 2, 3].map((i) => (
            <SkeletonLine key={i} className="h-10 w-24 border-b-2" />
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonSaleCard key={i} />
        ))}
      </div>
    </div>
  );
}
