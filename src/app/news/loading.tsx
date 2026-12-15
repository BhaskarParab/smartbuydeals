export const revalidate = 3600;

function SkeletonLine({ className = "h-3 w-full" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-zinc-200 ${className}`} aria-hidden="true" />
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

export default function Loading() {
  return (
    <div className="space-y-8">
      <div>
        <SkeletonLine className="h-10 w-1/3" />
        <SkeletonTextBlock rows={2} />
      </div>

      {/* Source attribution */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <SkeletonLine className="h-4 w-1/4" />
        <div className="mt-2 flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonLine key={i} className="h-7 w-20" />
          ))}
        </div>
      </div>

      {false && null}

      <div className="space-y-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <SkeletonNewsItem key={i} />
        ))}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-xs leading-relaxed text-zinc-500">
        <SkeletonTextBlock rows={3} />
      </div>
    </div>
  );
}
