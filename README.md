# SmartBuyDeal

Sale calendar and "buy now or wait?" guide for major Indian online shopping sales (smartbuydeal.in).

## Tech stack

- Next.js (App Router), TypeScript, Tailwind CSS
- Statically generated, deployable on Vercel free tier
- No database — all sale data lives in `data/sales.json`
- Mobile-first, light theme, one accent color

## Project structure

```
app/
  data/sales.json          # All sale data (edit this to add/change sales)
  src/
    app/
      layout.tsx           # Root shell + metadata + nav + footer
      page.tsx             # Home (/)
      sitemap.ts           # sitemap.xml
      robots.ts            # robots.txt
      about/page.tsx       # /about
      disclosure/page.tsx  # /disclosure
      sales/page.tsx       # /sales (server page + metadata)
      sales/[slug]/page.tsx # /sales/[slug] (detail + JSON-LD)
    components/
      Navigation.tsx
      Footer.tsx
      Countdown.tsx        # client component, hydration-safe
      SaleCard.tsx
      SaleBadge.tsx
      BuyNowOrWaitWidget.tsx
      SalesPageClient.tsx
    lib/sales.ts           # date/sale utility functions (Asia/Kolkata)
    lib/sales.test.ts      # unit tests
    types/sale.ts          # Sale type
  vitest.config.ts
  tsconfig.json
  package.json
```

## Adding or editing a sale

All sale data lives in `data/sales.json`. It is an array of sale objects:

```json
{
  "slug": "republic-day-sale-2027",
  "name": "Republic Day Sale 2027",
  "store": "Amazon & Flipkart",
  "type": "seasonal",
  "expectedStart": "2027-01-19",
  "expectedEnd": "2027-01-28",
  "status": "expected",
  "lastVerified": "2026-12-14",
  "summary": "....",
  "bestCategories": [{ "category": "Smartphones", "note": "...." }],
  "tips": ["...."],
  "affiliateUrl": "#"
}
```

Fields:
- `slug` — unique URL-friendly identifier (used in `/sales/<slug>`).
- `name` — sale name.
- `store` — retailer(s) running the sale.
- `type` — `"annual"` or `"seasonal"`.
- `expectedStart` / `expectedEnd` — ISO dates (`YYYY-MM-DD`).
- `status` — `"expected"` (default) or `"confirmed"`.
- `lastVerified` — ISO date you last verified the dates.
- `summary` — one- or two-sentence description.
- `bestCategories` — array of `{ category, note }`.
- `tips` — array of short buying tips (qualitative only — do not invent discount percentages).
- `affiliateUrl` — affiliate link (use `"#"` until you have real links).

To add a sale, append a new object to the array. To edit, find the object by `slug` and update its fields. Dates drive the upcoming/live/past computation automatically using Asia/Kolkata time.

## Scripts

```bash
pnpm dev        # dev server
pnpm build      # production build (static export)
pnpm start      # production server
pnpm lint       # ESLint
pnpm test       # vitest unit tests
```

## Deployment

Connect the `app/` folder to Vercel. It is a static Next.js site and works on the free tier. No build command changes are needed — `next build` handles prerendering all sale pages from `data/sales.json`.
