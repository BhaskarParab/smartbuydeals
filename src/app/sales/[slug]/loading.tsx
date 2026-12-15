import Link from "next/link";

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
    <div className="space-y-8">
      <LinkSkeleton />
      <div>
        <SkeletonLine className="h-10 w-1/3" />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SkeletonLine className="h-7 w-16 rounded-full" />
          <SkeletonLine className="h-7 w-20 rounded-full" />
          <SkeletonLine className="h-6 w-1/3" />
        </div>
        <SkeletonTextBlock rows={3} />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: "{}" }}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-2">
          <SkeletonLine className="h-5 w-1/4 mb-4" />
          <dl className="mt-4 grid gap-3 text-sm">
            {[1, 2, 3].map((i) => (
              <div key={i} className="grid grid-cols-3 gap-2 border-b border-zinc-100 pb-3">
                <SkeletonLine className="h-4 w-1/3" />
                <SkeletonLine className="h-4 col-span-2" />
              </div>
            ))}
          </dl>

          {false && null}
          <div className="mt-6">
            <SkeletonLine className="h-4 w-1/3 mb-3" />
            <div className="rounded-full border border-zinc-200 bg-zinc-200 h-16 w-16 animate-pulse" />
          </div>
          <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <SkeletonLine className="h-5 w-1/2" />
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-20">
            <SkeletonLine className="h-5 w-1/4 mb-4" />
            <ul className="mt-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <li key={i} className="border-b border-zinc-100 pb-3 last:border-b-0 last:pb-0">
                  <SkeletonLine className="h-4 w-1/2" />
                  <SkeletonLine className="h-3 w-2/3 mt-0.5" />
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <SkeletonLine className="h-5 w-1/4 mb-4" />
            <ul className="mt-4 space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <li key={i} className="flex gap-2">
                  <SkeletonLine className="mt-1 h-3 w-3 rounded-full" />
                  <SkeletonLine className="h-3 w-full" />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SkeletonLine className="h-10 w-1/2 bg-accent" />
            <SkeletonLine className="mt-2 h-3 w-1/3" />
          </div>
        </aside>
      </div>
    </div>
  );
}

function LinkSkeleton() {
  return (
    <Link
      href="/sales"
      className="inline-flex items-center gap-1 text-sm font-medium text-zinc-500 transition-colors hover:text-accent"
    >
      &larr; All sales
    </Link>
  );
}
