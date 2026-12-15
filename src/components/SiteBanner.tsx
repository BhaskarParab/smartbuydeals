import Link from "next/link";

export type SiteBannerProps = {
  liveCount: number;
};

/**
 * Slim, site-wide banner shown above the navigation whenever one or more
 * sales are currently live. Renders null when liveCount === 0.
 */
export default function SiteBanner({ liveCount }: SiteBannerProps) {
  if (liveCount === 0) return null;

  return (
    <div className="bg-emerald-600 text-white">
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
        <Link
          href="/sales"
          className="flex items-center justify-center gap-2 text-center text-sm font-medium"
        >
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
          </span>
          <span>
            {liveCount} {liveCount === 1 ? "sale is" : "sales are"} live now
          </span>
          <span className="hidden underline underline-offset-2 sm:inline">
            View deals &rarr;
          </span>
        </Link>
      </div>
    </div>
  );
}