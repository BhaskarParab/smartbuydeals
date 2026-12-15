export const metadata = {
  title: "Affiliate Disclosure",
  description: "Affiliate disclosure for SmartBuyDeal - how we earn commission from links on our site.",
};

export default function DisclosurePage() {
  return (
    <div className="mx-auto max-w-full space-y-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Affiliate Disclosure
      </h1>

      <p className="leading-relaxed text-zinc-600">
        SmartBuyDeal participates in affiliate programs. This means that when you
        click on an affiliate link on our site and make a purchase, we may earn a
        commission at no additional cost to you.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        How affiliate links work
      </h2>
      <p className="leading-relaxed text-zinc-600">
        Links marked as affiliate take you to retailer websites such as Amazon,
        Flipkart, Myntra, Ajio, Reliance Digital, Croma, Tata CliQ, and Vijay
        Sales. If you make a qualifying purchase after clicking one of those
        links, the retailer may pay us a small commission. You pay the same price
        whether or not you use our link — the commission comes out of the
        retailer&rsquo;s margin, not your pocket.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        Editorial independence
      </h2>
      <p className="leading-relaxed text-zinc-600">
        The presence of an affiliate link does not influence which sales,
        products, or retailers we feature. Our sale calendar, verdicts, and news
        aggregation are driven by publicly available signals and our own
        editorial judgment, not by affiliate relationships. We do not accept
        payment for placement, and we do not allow retailers to influence our
        content.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        No price guarantees
      </h2>
      <p className="leading-relaxed text-zinc-600">
        All sale dates, summaries, discounts, and tips are provided for
        informational purposes only. We do not guarantee prices, discounts, or
        availability. Retailers may change terms at any time. Always verify the
        final price, discount, and stock status on the retailer&rsquo;s site
        before purchasing.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        Buy now or wait verdicts
      </h2>
      <p className="leading-relaxed text-zinc-600">
        Our buy now or wait verdicts are automated estimates based on live
        signals such as news articles, community deals, and product launches.
        They are not financial advice and should not be treated as a
        recommendation to buy or wait. Use your own judgment and consider your
        budget, urgency, and needs before making a purchase.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        Data and sources
      </h2>
      <p className="leading-relaxed text-zinc-600">
        Sale dates are expected dates compiled from public calendars and retailer
        announcements, verified manually where possible. News headlines and
        snippets are aggregated from public RSS feeds and remain the property of
        their respective publishers. We link to the original source for every
        story.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        Questions
      </h2>
      <p className="leading-relaxed text-zinc-600">
        If you have questions about this disclosure, our affiliate practices, or
        anything else on SmartBuyDeal, contact us through our about page or email
        hello@smartbuydeal.in.
      </p>
    </div>
  );
}
