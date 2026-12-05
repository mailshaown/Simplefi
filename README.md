# SimpleFi

A minimalist, fully client-side financial planning workspace built with **Next.js** and **Tailwind CSS**.

## Views & Navigation

- **Home Hub** — Scenario pack launcher and live directory of all 10 calculators showing real-time readouts from your current inputs.
- **My Workspace (Custom Dashboard Builder)** — Quick-Load Preset Bar for common financial milestones, `+ Customize Modules` picker (with automatic `Custom Mix` detection), and `Clear All` blank-canvas mode.
- **Focus Mode** — Distraction-free single-calculator deep dive with quick module switching.
- **All Calculators** — Complete 10-card view with the Combined Monthly Snapshot.

Switching presets, toggling modules, or changing views **never** resets numbers you have entered in any calculator.

## Workspace Scenario Presets

1. **Monthly Cash Flow & Essentials** (*Everyday paycheck & spending check-in*)
   - Income vs. Expense Surplus + Dynamic Daily Expense Log + 50/30/20 Budget Planner
2. **Renter & Move-In Ready** (*Apartment hunting & upfront cash planning*)
   - Rent & Move-In Cost + Insurance Estimates (Renters default) + Savings Goal Tracker
3. **Homebuyer Readiness** (*Purchase affordability & down payment prep*)
   - Mortgage Planner + Insurance Estimates (Homeowners default) + Savings Goal Tracker
4. **Debt Payoff & Safety Net** (*Eliminating high-interest debt while building reserves*)
   - Credit Card Payoff + Emergency Fund Target + Income vs. Expense Surplus

## Calculators

| # | Calculator | What it computes |
| --- | --- | --- |
| 01 | **Mortgage Planner** | Monthly PITI, property tax, homeowners insurance, PMI (< 20% down), HOA & total interest |
| 02 | **Auto Loan** | Monthly payment, amount financed (incl. sales tax after trade-in), total interest & cost |
| 03 | **Credit Card Payoff** | Months to debt-free, total interest, comparison vs. minimum payments & 2/3-year targets |
| 04 | **Insurance Estimates** | Directional Auto, Homeowners, Renters & Term-Life premiums vs. U.S. baselines |
| 05 | **Rent & Move-In Cost** | Upfront move-in cash (first month + 0.5×–2× deposit), annual rent & 30%-rule income |
| 06 | **Dynamic Daily Expense Log** | Recurring expense items across daily/weekly/biweekly/monthly/yearly frequencies |
| 07 | **Income vs. Expense Surplus** | Monthly/yearly take-home conversion, Expense Log sync or manual override & net surplus |
| 08 | **50/30/20 Budget Planner** | 50% Needs, 30% Wants & 20% Savings/Debt split (synced or standalone) |
| 09 | **Emergency Fund Target** | 1, 3, 6 or 12-month essential reserve target & months to reach goal |
| 10 | **Savings Goal Tracker** | Progress bar, percentage completed, remaining amount & projected completion month |

## Privacy & Architecture

- Pure JavaScript math in [`src/lib/finance.js`](src/lib/finance.js), [`src/lib/budget.js`](src/lib/budget.js), and [`src/lib/presets.js`](src/lib/presets.js) — zero external APIs, zero third-party finance or routing libraries.

## Getting Started

```bash
npm install
npm run dev     # Start dev server
npm test        # Run all unit tests (node:test)
npm run build   # Production build
```

Estimates are for planning only and are not financial advice or insurance quotes.
