import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // `cacheComponents` was removed so that route-segment `revalidate` works
  // (see src/app/page.tsx, src/app/sales/page.tsx, src/app/sales/[slug]/page.tsx).
  // This lets the upcoming/live/past phase buckets refresh hourly without a
  // manual rebuild. The React Compiler stays on. Note: `partialPrefetching`
  // was also removed because it requires `cacheComponents`.
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
