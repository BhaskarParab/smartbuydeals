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

export default function Loading() {
  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <SkeletonLine className="h-10 w-1/3" />
      <SkeletonTextBlock rows={3} />

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        <span className="animate-pulse rounded bg-zinc-200 h-6 w-1/4" />
      </h2>
      <SkeletonTextBlock rows={3} />

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        <span className="animate-pulse rounded bg-zinc-200 h-6 w-1/4" />
      </h2>
      <SkeletonTextBlock rows={3} />

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        <span className="animate-pulse rounded bg-zinc-200 h-6 w-1/4" />
      </h2>
      <SkeletonTextBlock rows={3} />

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        <span className="animate-pulse rounded bg-zinc-200 h-6 w-1/4" />
      </h2>
      <SkeletonTextBlock rows={3} />

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        <span className="animate-pulse rounded bg-zinc-200 h-6 w-1/4" />
      </h2>
      <SkeletonTextBlock rows={2} />
    </div>
  );
}
