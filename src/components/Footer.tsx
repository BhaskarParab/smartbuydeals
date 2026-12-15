import Link from "next/link";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-sm font-semibold text-foreground">
              SmartBuy<span className="text-accent">Deal</span>
            </p>
            <p className="mt-2 max-w-xs text-sm leading-6 text-zinc-500">
              A sale calendar and buying guide for Indian online shopping. We do
              not sell products directly.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Explore
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/sales"
                  className="text-zinc-600 transition-colors hover:text-accent"
                >
                  All Sales
                </Link>
              </li>
              <li>
                <Link
                  href="/news"
                  className="text-zinc-600 transition-colors hover:text-accent"
                >
                  Sale News
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-zinc-600 transition-colors hover:text-accent"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/disclosure"
                  className="text-zinc-600 transition-colors hover:text-accent"
                >
                  Affiliate Disclosure
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Affiliate notice
            </p>
            <p className="mt-3 text-sm leading-6 text-zinc-500">
              SmartBuyDeal may earn an affiliate commission when you purchase
              through links on our site at no extra cost to you.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-200 pt-6 text-xs text-zinc-400">
          <p>
            &copy; {year} SmartBuyDeal. All sale dates are expected and verified
            manually.
          </p>
        </div>
      </div>
    </footer>
  );
}