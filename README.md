# SimpleFi

A minimalist, fully client-side financial dashboard built with **Next.js** and **Tailwind CSS**.

## Calculators

### Major obligations (`src/components/Dashboard.js`)

| Calculator | What it computes |
| --- | --- |
| **Mortgage** | Full monthly PITI: principal & interest, property tax, homeowners insurance, PMI (under 20% down) and HOA |
| **Auto loan** | Monthly payment, amount financed (incl. sales tax after trade-in), total interest and lifetime cost |
| **Credit card paydown** | Months to debt-free at a fixed payment, total interest, comparison vs. issuer minimum payments, payment needed to clear in 2 or 3 years |
| **Insurance estimate** | Directional auto, home and term-life premiums using multiplicative rating factors anchored to national averages |

### Cash flow, budgeting & savings (`src/components/BudgetDashboard.js`)

Every card in this section includes a **US avg / Custom** toggle that switches between 2026 U.S. national baselines and your custom inputs without discarding edits.

| Calculator | What it computes |
| --- | --- |
| **Rent & move-in cost** | Upfront move-in cash (first month + 0.5×–2× security deposit), annual rent and 30%-rule income |
| **Daily expense log** | Dynamic recurring expense list (daily/weekly/biweekly/monthly/yearly → monthly equivalent), seeded with groceries and gas baselines |
| **Income vs. expense surplus** | Monthly/yearly take-home conversion, auto-sync with the Expense Log (or manual override), net monthly & annual surplus/deficit |
| **50/30/20 budget planner** | Needs (50%), Wants (30%) and Savings/Debt (20%) allocations, synced with the Income Calculator or standalone |
| **Emergency fund target** | 1, 3, 6 or 12-month target reserve (standalone or synced from rent + Expense Log) and months to reach goal |
| **Savings goal tracker** | Progress bar, percentage saved, remaining balance and target completion date |

## Privacy and architecture

- All math lives in [`src/lib/finance.js`](src/lib/finance.js) and [`src/lib/budget.js`](src/lib/budget.js) as pure JavaScript functions: no network calls, no external APIs, no third-party finance libraries.
- Defaults live in `NATIONAL_AVERAGES` and `BUDGET_BASELINES`.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # unit tests for both calculation engines (node:test)
npm run build   # production build
```

Estimates are for planning only. They are not financial advice or insurance quotes.
