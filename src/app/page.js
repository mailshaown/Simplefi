import SimpleFiWorkspace from "@/components/SimpleFiWorkspace";

const SOURCES = [
  ["Home price", "$420k median existing-home price (NAR)"],
  ["Mortgage rate", "6.3% 30-yr fixed (Freddie Mac PMMS)"],
  ["Property tax", "0.9% avg. effective rate"],
  ["Auto", "$49k new-vehicle price (KBB), 6.9% APR, 72 mo"],
  ["Credit card", "$6.5k balance, 21.5% APR (Federal Reserve G.19)"],
  ["Insurance", "$2,650 auto, $2,400 home, $180 renters (industry avg.)"],
  ["Rent", "$1,950/mo U.S. asking rent, 1× deposit"],
  ["Groceries & gas", "$891/mo (USDA plan), ~$180/mo (~$4.48/gal)"],
  ["Household", "$7.7k/mo after-tax income, $6.4k/mo essentials (BLS CEX)"],
];

export default function Home() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1560px]">
      <SimpleFiWorkspace />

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
