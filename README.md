# SimpleFi

A minimalist, fully client-side financial dashboard built with **Next.js** and **Tailwind CSS**.

Four side-by-side calculators, each preloaded with U.S. national averages:

| Calculator | What it computes |
| --- | --- |
| **Mortgage** | Full monthly PITI: principal & interest, property tax, homeowners insurance, PMI (under 20% down) and HOA |
| **Auto loan** | Monthly payment, amount financed (incl. sales tax after trade-in), total interest and lifetime cost |
| **Credit card paydown** | Months to debt-free at a fixed payment, total interest, comparison vs. issuer minimum payments, payment needed to clear in 2 or 3 years |
| **Insurance estimate** | Directional auto, home and term-life premiums using multiplicative rating factors anchored to national averages |

A combined snapshot at the top sums the monthly cost of all four.

## Privacy and architecture

- All math lives in [`src/lib/finance.js`](src/lib/finance.js) as pure JavaScript functions: no network calls, no external APIs, no trackers.
- Defaults are in `NATIONAL_AVERAGES` in the same file, so you can update them in one place.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests for the calculation engine (node:test)
npm run build   # production build
```

## Default baselines

| Input | Default |
| --- | --- |
| Home price | $420,000 (median existing-home price) |
| Down payment | 15% |
| Mortgage rate | 6.3%, 30-year fixed |
| Property tax | 0.9% effective |
| Home insurance | $2,400/yr |
| Vehicle price | $49,000, $6,500 down, 6.9% APR, 72 months, 6% sales tax |
| Credit card | $6,500 balance, 21.5% APR, $250/mo |
| Auto insurance | $2,650/yr full coverage |
| Term life | 35-year-old, $500k, 20-year term |

Estimates are for planning only. They are not financial advice or insurance quotes.
