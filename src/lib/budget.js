/**
 * SimpleFi budgeting & savings engine.
 *
 * Pure functions only: no I/O, no network, no globals, no Date reads.
 * Kept separate from finance.js so the original calculators are untouched.
 */

const num = (value, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(Math.max(n, min), max);
};

const round2 = (n) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* 2026 U.S. national-average baselines                                */
/* ------------------------------------------------------------------ */

export const BUDGET_BASELINES = {
  rent: {
    rent: 1950, // Avg. U.S. asking rent, all unit sizes
    depositMultiplier: 1, // Most common security deposit: one month's rent
  },
  expenses: {
    items: [
      { id: "groceries", name: "Groceries", amount: 891, frequency: "monthly" }, // USDA moderate-cost plan, family avg.
      { id: "gas", name: "Gas / fuel", amount: 180, frequency: "monthly" }, // ≈ 40 gal × $4.48/gal
    ],
  },
  surplus: {
    incomeMonthly: 7700, // Avg. household after-tax income ≈ $92.4k/yr (BLS CEX, projected)
    manualExpenses: 6400, // Avg. household spending ≈ $77k/yr (BLS CEX)
  },
  budget: {
    income: 7700,
  },
  emergency: {
    essentials: 6400,
    coverageMonths: 6,
    saved: 0,
    contribution: 500,
  },
  savings: {
    name: "Home down payment",
    target: 63000, // 15% down on the $420k median home
    saved: 8000, // Typical (median) household savings balance
    contribution: 750,
  },
};

export const GAS_BASELINE = { pricePerGallon: 4.48, gallonsPerMonth: 40 };

/* ------------------------------------------------------------------ */
/* Rent & move-in                                                      */
/* ------------------------------------------------------------------ */

export function calculateMoveIn({ rent, depositMultiplier }) {
  const r = num(rent);
  const deposit = r * num(depositMultiplier, 0, 12);
  return {
    firstMonth: round2(r),
    deposit: round2(deposit),
    moveIn: round2(r + deposit),
    annualRent: round2(r * 12),
    // Gross income needed to keep rent at 30% of income.
    incomeFor30Rule: round2((r * 12) / 0.3),
  };
}

/* ------------------------------------------------------------------ */
/* Expense log                                                         */
/* ------------------------------------------------------------------ */

export const FREQUENCIES = {
  daily: { label: "Daily", perMonth: 365 / 12 },
  weekly: { label: "Weekly", perMonth: 52 / 12 },
  biweekly: { label: "Every 2 wks", perMonth: 26 / 12 },
  monthly: { label: "Monthly", perMonth: 1 },
  yearly: { label: "Yearly", perMonth: 1 / 12 },
};

/** Converts an amount at a given frequency into a monthly amount. */
export function toMonthly(amount, frequency) {
  const f = FREQUENCIES[frequency] ?? FREQUENCIES.monthly;
  return round2(num(amount) * f.perMonth);
}

export function summarizeExpenses(items) {
  const rows = (items ?? []).map((item) => ({ ...item, monthly: toMonthly(item.amount, item.frequency) }));
  const total = round2(rows.reduce((acc, r) => acc + r.monthly, 0));
  return { rows, total, annual: round2(total * 12) };
}

/** Returns a new list with the item appended (does not mutate). */
export function addExpense(items, item) {
  return [...items, item];
}

/** Returns a new list without the item with `id` (does not mutate). */
export function removeExpense(items, id) {
  return items.filter((i) => i.id !== id);
}

/** Returns a new list with `patch` applied to the item with `id`. */
export function updateExpense(items, id, patch) {
  return items.map((i) => (i.id === id ? { ...i, ...patch } : i));
}

/* ------------------------------------------------------------------ */
/* Income vs. expenses                                                 */
/* ------------------------------------------------------------------ */

export function convertIncome(amount, period) {
  const a = num(amount);
  return period === "yearly"
    ? { monthly: round2(a / 12), yearly: round2(a) }
    : { monthly: round2(a), yearly: round2(a * 12) };
}

export function calculateSurplus({ monthlyIncome, monthlyExpenses }) {
  const income = num(monthlyIncome);
  const expenses = num(monthlyExpenses);
  const monthly = income - expenses;
  return {
    income: round2(income),
    expenses: round2(expenses),
    monthly: round2(monthly),
    annual: round2(monthly * 12),
    savingsRate: income > 0 ? round2((monthly / income) * 100) : 0,
    expenseRatio: income > 0 ? round2((expenses / income) * 100) : expenses > 0 ? Infinity : 0,
    status: monthly > 0.005 ? "surplus" : monthly < -0.005 ? "deficit" : "even",
  };
}

/* ------------------------------------------------------------------ */
/* 50/30/20                                                            */
/* ------------------------------------------------------------------ */

export function calculate503020(monthlyIncome) {
  const income = num(monthlyIncome);
  return {
    income: round2(income),
    needs: round2(income * 0.5),
    wants: round2(income * 0.3),
    savings: round2(income * 0.2),
  };
}

/* ------------------------------------------------------------------ */
/* Goals (emergency fund + savings)                                    */
/* ------------------------------------------------------------------ */

/**
 * Months of fixed contributions needed to grow `saved` to `target`.
 * Returns 0 when already reached and Infinity when it never will be.
 */
export function monthsToGoal(target, saved, contribution) {
  const remaining = num(target) - num(saved);
  if (remaining <= 0) return 0;
  const c = num(contribution);
  if (c <= 0) return Infinity;
  return Math.ceil(remaining / c - 1e-9);
}

export function calculateSavingsGoal({ target, saved, contribution }) {
  const t = num(target);
  const s = num(saved);
  const remaining = Math.max(t - s, 0);
  return {
    target: round2(t),
    saved: round2(s),
    remaining: round2(remaining),
    progress: t > 0 ? round2(Math.min((s / t) * 100, 100)) : 0,
    months: monthsToGoal(t, s, contribution),
  };
}

export function calculateEmergencyFund({ essentials, coverageMonths, saved, contribution }) {
  const target = num(essentials) * num(coverageMonths, 0, 120);
  return {
    ...calculateSavingsGoal({ target, saved, contribution }),
    coverageMonths: num(coverageMonths, 0, 120),
    // How many months of essentials the current balance already covers.
    monthsCovered: num(essentials) > 0 ? round2(num(saved) / num(essentials)) : 0,
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Label for the month `add` months after (year, monthIndex), e.g. "Mar 2029".
 * Takes the start month as input so the function stays pure.
 */
export function monthLabel(year, monthIndex, add) {
  if (!Number.isFinite(add)) return "Never";
  const total = year * 12 + monthIndex + add;
  return `${MONTHS[((total % 12) + 12) % 12]} ${Math.floor(total / 12)}`;
}
