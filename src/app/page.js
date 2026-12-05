import SimpleFiWorkspace from "@/components/SimpleFiWorkspace";

const SOURCES = [
  {name:"Mortgage", value:"$420,000 home price · 6.3% interest · 15% down · 30 years", note:"Rounded planning inputs. NAR reported $416,700 median existing-home price in October 2026. Tax, PMI, HOA and down payment are illustrative assumptions, not verified national averages.", links:[["NAR existing-home sales, October 2026","https://www.nar.realtor/newsroom/existing-home-sales-decreased-5-5-percent-october-nar-report"],["Freddie Mac mortgage rate archive","https://www.freddiemac.com/pmms/archive"]]},
  {name:"Auto loan", value:"$49,000 vehicle · 6.9% APR · 72 months · $6,500 down · 6% sales tax", note:"Illustrative inputs. KBB reported $49,855 average new-vehicle price in July 2026. Actual tax, trade-in and financing terms vary.",links:[["Kelley Blue Book, July 2026 prices","https://www.kbb.com/car-news/average-new-car-price-in-july-hits-2026-high/"],["Federal Reserve G.19 consumer credit","https://www.federalreserve.gov/releases/g19/current/"]]},
  {name:"Credit card payoff",value:"$6,500 balance · 21.5% APR · $250 monthly payment",note:"Illustrative balance and payment; APR benchmark reference only. Issuer minimum-payment rules vary.",links:[["Federal Reserve G.19 credit card rates","https://www.federalreserve.gov/releases/g19/current/"]]},
  {name:"Insurance",value:"$2,650 auto · $2,400 homeowners · $180 renters per year; term-life model",note:"Illustrative premiums and rating factors; not quotes or verified current national averages.",links:[["NAIC insurance research and reports","https://content.naic.org/research_actuarial_dept.htm"]]},
  {name:"Rent & move-in",value:"$1,950 monthly rent · one month security deposit",note:"Rounded planning input. Zillow reported $1,965 typical asking rent in June 2026. Deposit and 30% affordability rule are illustrative.",links:[["Zillow June 2026 rent report","https://www.zillow.com/research/june-2026-rent-report/"]]},
  {name:"Expense log",value:"$891 groceries · $180 fuel per month",note:"Illustrative grocery budget; food costs depend on household size and age. Fuel assumes approximately 40 gallons at $4.48 per gallon, not a live price.",links:[["USDA monthly food cost reports","https://fna-bwbufwdzbabpezgc.z01.azurefd.us/research/cnpp/usda-food-plans/cost-food-monthly-reports"],["EIA fuel price reports","https://www.eia.gov/petroleum/gasdiesel/"]]},
  {name:"Income & cash flow",value:"$7,700 monthly take-home · $6,400 manual expenses",note:"Illustrative household inputs, not verified after-tax income or essential-expense averages. BLS reports overall consumer spending, which is not equivalent to essential expenses.",links:[["BLS Consumer Expenditure Surveys","https://www.bls.gov/cex/"]]},
  {name:"50/30/20 budget",value:"50% needs · 30% wants · 20% savings and debt",note:"Flexible budgeting guideline, not a requirement; income uses the cash-flow input when linked.",links:[["CFPB spending rule worksheet","https://files.consumerfinance.gov/f/201603_cfpb_rules-to-live-by_my-spending-rule-to-live-by.pdf"]]},
  {name:"Emergency fund",value:"$6,400 essentials · six months · $500 monthly contribution · $0 saved",note:"Example scenario, not a universal reserve recommendation. Customize based on essential expenses and circumstances.",links:[["CFPB spending and savings guidance","https://www.consumerfinance.gov/owning-a-home/prepare/assess-your-spending/"]]},
  {name:"Savings goal",value:"$63,000 target · $8,000 saved · $750 monthly contribution",note:"Illustrative scenario. Target equals 15% of the $420,000 default home price; starting savings and contribution are example values.",links:[["CFPB budgeting guidance","https://www.consumerfinance.gov/owning-a-home/prepare/assess-your-spending/"]]},
];

export default function Home() {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1240px] px-4 sm:px-6 lg:px-8 2xl:max-w-[1560px]">
      <div className="flex justify-end pt-2"><a className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4" href="#default-sources"><span aria-hidden="true">ⓘ</span> Default data &amp; sources</a></div>
      <SimpleFiWorkspace />
      <footer className="border-t border-line py-10 text-sm leading-relaxed text-ink-2">
        <section id="default-sources" aria-labelledby="default-sources-heading" tabIndex={-1} className="scroll-mt-4 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4">
          <details className="card border border-line p-5">
            <summary className="min-h-11 cursor-pointer rounded-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-4">
              <h2 id="default-sources-heading" className="inline text-lg">Default data &amp; sources</h2>
            </summary>
            <p className="mt-3">U.S. planning assumptions · References reviewed December 5, 2026. Values are fixed, editable defaults, not live market data. Linked publications provide context and may differ from the prefilled values. Exact original observation dates were not recorded for all defaults.</p>
            <p className="mt-2">Estimates are for planning only and are not financial advice or insurance quotes.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SOURCES.map(({name,value,note,links})=><article key={name} className="rounded-xl border border-line p-4 min-w-0"><h3 className="font-semibold text-ink">{name}</h3><p className="mt-1 font-medium">{value}</p><p className="mt-2 text-muted">{note}</p><ul className="mt-2 space-y-1">{links.map(([label,url])=><li key={url}><a href={url} className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 break-words rounded focus-visible:outline-2 focus-visible:outline-offset-4">{label} <span aria-hidden="true" className="ml-1">↗</span></a></li>)}</ul></article>)}
            </div>
          </details>
        </section>
        <p className="mt-10">© SimpleFi · Zero trackers, zero APIs.</p>
      </footer>
    </div>
  );
}
