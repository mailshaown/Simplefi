import Link from "next/link";
import BudgetDashboard from "@/components/BudgetDashboard";
import Dashboard from "@/components/Dashboard";

const SOURCES = [
  ["Home price", "$420k median existing-home price (NAR)"],
  ["Mortgage rate", "6.3% 30-yr fixed (Freddie Mac PMMS)"],
  ["Property tax", "0.9% avg. effective rate"],
  ["Auto", "$49k new-vehicle price (KBB), 6.9% APR, 72 mo"],
  ["Credit card", "$6.5k balance, 21.5% APR (Federal Reserve G.19)"],
  ["Insurance", "$2,650 auto, $2,400 home (industry averages)"],
  ["Rent", "$1,950/mo U.S. asking rent, 1× deposit"],
  ["Groceries & gas", "$891/mo (USDA plan), ~$180/mo (~$4.48/gal)"],
  ["Household", "$7.7k/mo after-tax income, $6.4k/mo essentials (BLS CEX)"],
];

function Logo() {
  return (
    <svg aria-hidden viewBox="0 0 28 28" className="size-7">
      <rect width="28" height="28" rx="8" fill="var(--ink)" />
      <rect x="7" y="14" width="3.5" height="7" rx="1.2" fill="var(--bg)" opacity="0.55" />
      <rect x="12.25" y="10" width="3.5" height="11" rx="1.2" fill="var(--bg)" opacity="0.8" />
      <rect x="17.5" y="6.5" width="3.5" height="14.5" rx="1.2" fill="var(--accent)" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8">
      <header className="flex items-center justify-between py-6">
        <Link href="/" id="home-link" className="flex items-center gap-2.5" aria-label="SimpleFi home">
          <Logo />
          <span className="text-[1.0625rem] font-semibold tracking-[-0.02em]">SimpleFi</span>
        </Link>
        <p className="hidden items-center gap-2 text-xs text-muted sm:flex">
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="7" width="10" height="7" rx="1.5" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          Runs entirely in your browser — nothing is sent anywhere
        </p>
      </header>

      <main className="pb-16">
        <section className="rise pt-6 pb-10 sm:pt-10 sm:pb-12">
          <h1 className="max-w-[18ch] text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-5xl">
            Know the number before you sign.
          </h1>
          <p className="mt-4 max-w-[56ch] text-[0.9375rem] leading-relaxed text-pretty text-ink-2 sm:text-base">
            Mortgage, auto, credit card and insurance math in one place. Every calculator starts from
            U.S. national averages — adjust anything and results update instantly.
          </p>
        </section>

        <Dashboard />
        <BudgetDashboard />
      </main>

      <footer className="border-t border-line py-10 text-xs leading-relaxed text-muted">
        <div className="grid gap-8 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="font-medium text-ink-2">About the defaults</p>
            <p className="mt-2 max-w-[42ch]">
              Baselines reflect recent U.S. national averages and are rounded. Estimates are for
              planning only and are not financial advice or a quote.
            </p>
          </div>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
            {SOURCES.map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-24 shrink-0 text-ink-2">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-10">© SimpleFi · Zero trackers, zero APIs.</p>
      </footer>
    </div>
  );
}
