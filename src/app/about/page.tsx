export const metadata = {
  title: "About",
  description: "About SmartBuyDeal - India's sale calendar and buy now or wait shopping guide.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-full space-y-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        About SmartBuyDeal
      </h1>
      <p className="leading-relaxed text-zinc-600">
        SmartBuyDeal is a sale calendar and buying guide for major Indian online
        shopping sales. We help you decide whether to buy now or wait for the next
        big sale.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">
        Our story
      </h2>
      <p className="leading-relaxed text-zinc-600">
        We built SmartBuyDeal because sale season in India is overwhelming.
        Between Republic Day, Amazon Great Indian Festival, Flipkart Big Billion
        Days, Myntra End of Reason Sale, and dozens more, it&rsquo;s hard to know
        which sale matters for what you want to buy — and whether you should buy
        today or hold out for a better deal.
      </p>
      <p className="leading-relaxed text-zinc-600">
        Our calendar tracks upcoming, live, and past sale dates across Amazon,
        Flipkart, Myntra, Ajio, Reliance Digital, Croma, Tata CliQ, Vijay Sales,
        and more — all in Asia/Kolkata time.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">What we do</h2>
      <ul className="space-y-3 leading-relaxed text-zinc-600 list-disc pl-6">
        <li>
          Show upcoming, live, and past sale dates with expected start and end
          dates.
        </li>
        <li>
          Highlight the best categories and shopping tips for each sale.
        </li>
        <li>
          Offer a buy now or wait verdict by product category (smartphones,
          laptops, TVs, appliances, fashion, headphones and more).
        </li>
        <li>
          Aggregate sale news from Indian business publications so you stay on
          top of the latest deals.
        </li>
        <li>
          Link directly to sales so you can shop at the retailer of your choice.
        </li>
      </ul>

      <h2 className="mt-8 text-xl font-semibold text-foreground">Buy now or wait</h2>
      <p className="leading-relaxed text-zinc-600">
        Our buy now or wait engine reads live signals — news, community deals,
        and product launches — and gives a verdict for each category. When a
        sale is live, we say buy now. When a sale is coming soon within your
        wait window, we say wait. When there&rsquo;s no reliable signal, we say
        unknown. Each verdict links to the evidence behind it so you can judge
        for yourself.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">How we work</h2>
      <p className="leading-relaxed text-zinc-600">
        All sale dates are expected dates and are verified manually. We do not
        sell products ourselves and do not set prices. Prices, discounts, and
        availability are determined by the retailers — always verify details on
        the retailer&rsquo;s site before purchasing.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-foreground">Contact</h2>
      <p className="leading-relaxed text-zinc-600">
        Have feedback, a correction, or a request to remove a source? Reach us
        through our contact page or email hello@smartbuydeal.in.
      </p>
    </div>
  );
}
