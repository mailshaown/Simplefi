/**
 * SimpleFi calculation engine.
 *
 * Every function in this module is pure: no I/O, no network, no globals.
 * All math runs client-side. Rates are expressed as percentages (e.g. 6.5
 * means 6.5%) to match how people type them into a form.
 */

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const clampNumber = (value, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(Math.max(n, min), max);
};

const round2 = (n) => Math.round(n * 100) / 100;

/**
 * Standard amortized payment.
 * @param {number} principal  Amount borrowed.
 * @param {number} annualRatePct  Annual interest rate in percent.
 * @param {number} months  Number of monthly payments.
 * @returns {number} Monthly payment (principal + interest).
 */
export function amortizedPayment(principal, annualRatePct, months) {
  const p = clampNumber(principal);
  const n = Math.round(clampNumber(months, 0));
  if (p === 0 || n === 0) return 0;
  const r = clampNumber(annualRatePct) / 100 / 12;
  if (r === 0) return p / n;
  return (p * r) / (1 - Math.pow(1 + r, -n));
}

/** Adds `months` to a date and returns a new Date. */
export function addMonths(date, months) {
  const d = new Date(date.getTime());
  d.setMonth(d.getMonth() + months);
  return d;
}

/* ------------------------------------------------------------------ */
/* National-average defaults (United States, late 2025 / 2026)         */
/* ------------------------------------------------------------------ */

export const NATIONAL_AVERAGES = {
  mortgage: {
    homePrice: 420000, // Median existing-home sale price (NAR)
    downPaymentPct: 15, // Typical down payment share for all buyers
    rate: 6.3, // 30-year fixed average (Freddie Mac PMMS)
    termYears: 30,
    propertyTaxRate: 0.9, // Avg. effective property tax rate
    homeInsurance: 2400, // Avg. annual homeowners premium
    hoaMonthly: 0,
    pmiRate: 0.5, // Annual PMI as % of loan when < 20% down
  },
  auto: {
    vehiclePrice: 49000, // Avg. new-vehicle transaction price (KBB)
    downPayment: 6500, // Avg. new-vehicle down payment
    tradeIn: 0,
    rate: 6.9, // Avg. new-vehicle loan APR
    termMonths: 72,
    salesTaxRate: 6.0, // Approx. avg. combined state + local sales tax
  },
  creditCard: {
    balance: 6500, // Avg. balance per cardholder carrying debt
    apr: 21.5, // Avg. APR on accounts assessed interest (Fed G.19)
    monthlyPayment: 250,
  },
  insurance: {
    type: "auto",
    auto: { age: 35, record: "clean", credit: "good", coverage: "full" },
    home: { dwelling: 300000, deductible: 1000, risk: "average" },
    renters: { property: 30000, deductible: 500, liability: 100000 },
    life: { age: 35, coverage: 500000, term: 20, smoker: false, health: "average" },
  },
};

/* ------------------------------------------------------------------ */
/* Mortgage                                                            */
/* ------------------------------------------------------------------ */

/**
 * Full monthly housing cost (PITI + PMI + HOA).
 */
export function calculateMortgage(input) {
  const homePrice = clampNumber(input.homePrice);
  const downPct = clampNumber(input.downPaymentPct, 0, 100);
  const termYears = clampNumber(input.termYears, 1, 50);
  const months = Math.round(termYears * 12);

  const downPayment = homePrice * (downPct / 100);
  const loanAmount = Math.max(homePrice - downPayment, 0);

  const principalAndInterest = amortizedPayment(loanAmount, input.rate, months);
  const monthlyTax = (homePrice * clampNumber(input.propertyTaxRate)) / 100 / 12;
  const monthlyInsurance = clampNumber(input.homeInsurance) / 12;
  const needsPmi = downPct < 20 && loanAmount > 0;
  const monthlyPmi = needsPmi ? (loanAmount * clampNumber(input.pmiRate)) / 100 / 12 : 0;
  const hoa = clampNumber(input.hoaMonthly);

  const totalMonthly = principalAndInterest + monthlyTax + monthlyInsurance + monthlyPmi + hoa;
  const totalInterest = Math.max(principalAndInterest * months - loanAmount, 0);

  return {
    downPayment: round2(downPayment),
    loanAmount: round2(loanAmount),
    principalAndInterest: round2(principalAndInterest),
    monthlyTax: round2(monthlyTax),
    monthlyInsurance: round2(monthlyInsurance),
    monthlyPmi: round2(monthlyPmi),
    hoa: round2(hoa),
    totalMonthly: round2(totalMonthly),
    totalInterest: round2(totalInterest),
    totalOfPayments: round2(principalAndInterest * months),
    loanToValue: homePrice > 0 ? round2((loanAmount / homePrice) * 100) : 0,
    needsPmi,
    months,
  };
}

/* ------------------------------------------------------------------ */
/* Auto loan                                                           */
/* ------------------------------------------------------------------ */

export function calculateAutoLoan(input) {
  const price = clampNumber(input.vehiclePrice);
  const down = clampNumber(input.downPayment);
  const tradeIn = clampNumber(input.tradeIn);
  const months = Math.round(clampNumber(input.termMonths, 1, 120));

  // Most states tax the price after trade-in credit.
  const taxableAmount = Math.max(price - tradeIn, 0);
  const salesTax = (taxableAmount * clampNumber(input.salesTaxRate)) / 100;
  const amountFinanced = Math.max(price + salesTax - down - tradeIn, 0);

  const monthlyPayment = amortizedPayment(amountFinanced, input.rate, months);
  const totalOfPayments = monthlyPayment * months;
  const totalInterest = Math.max(totalOfPayments - amountFinanced, 0);

  return {
    salesTax: round2(salesTax),
    amountFinanced: round2(amountFinanced),
    monthlyPayment: round2(monthlyPayment),
    totalInterest: round2(totalInterest),
    totalOfPayments: round2(totalOfPayments),
    totalCost: round2(totalOfPayments + down + tradeIn),
    months,
  };
}

/* ------------------------------------------------------------------ */
/* Credit card paydown                                                 */
/* ------------------------------------------------------------------ */

const MAX_SIMULATION_MONTHS = 600; // 50 years — beyond this we call it "never".

/**
 * Typical issuer minimum: interest + 1% of balance, floor of $25.
 */
export function minimumPayment(balance, apr) {
  const interest = (balance * apr) / 100 / 12;
  return Math.min(balance + interest, Math.max(25, interest + balance * 0.01));
}

/**
 * Month-by-month simulation of paying down a revolving balance.
 * @param {object} input
 * @param {number} input.balance
 * @param {number} input.apr
 * @param {number|"minimum"} input.monthlyPayment Fixed amount, or "minimum".
 */
export function simulateCardPayoff({ balance, apr, monthlyPayment }) {
  let remaining = clampNumber(balance);
  const rate = clampNumber(apr) / 100 / 12;
  const useMinimum = monthlyPayment === "minimum";
  const fixed = useMinimum ? 0 : clampNumber(monthlyPayment);

  const schedule = [remaining];
  let totalInterest = 0;
  let totalPaid = 0;
  let months = 0;

  while (remaining > 0.005 && months < MAX_SIMULATION_MONTHS) {
    const interest = remaining * rate;
    const due = remaining + interest;
    const payment = Math.min(useMinimum ? minimumPayment(remaining, apr) : fixed, due);

    // Payment doesn't cover interest: the balance would never shrink.
    if (payment <= interest) {
      return {
        paysOff: false,
        months: Infinity,
        totalInterest: Infinity,
        totalPaid: Infinity,
        schedule,
        firstMonthInterest: round2(clampNumber(balance) * rate),
      };
    }

    remaining = due - payment;
    totalInterest += interest;
    totalPaid += payment;
    months += 1;
    schedule.push(Math.max(remaining, 0));
  }

  const paysOff = remaining <= 0.005;
  return {
    paysOff,
    months: paysOff ? months : Infinity,
    totalInterest: paysOff ? round2(totalInterest) : Infinity,
    totalPaid: paysOff ? round2(totalPaid) : Infinity,
    schedule,
    firstMonthInterest: round2(clampNumber(balance) * rate),
  };
}

/** Fixed payment required to clear a balance in `months` months. */
export function paymentToPayoffIn(balance, apr, months) {
  return round2(amortizedPayment(balance, apr, months));
}

export function calculateCreditCard(input) {
  const plan = simulateCardPayoff(input);
  const minimum = simulateCardPayoff({ ...input, monthlyPayment: "minimum" });
  const interestSaved =
    plan.paysOff && minimum.paysOff ? round2(minimum.totalInterest - plan.totalInterest) : null;

  return {
    plan,
    minimum,
    interestSaved,
    monthsSaved: plan.paysOff && minimum.paysOff ? minimum.months - plan.months : null,
    startingMinimum: round2(minimumPayment(clampNumber(input.balance), clampNumber(input.apr))),
    payoffIn24: paymentToPayoffIn(input.balance, input.apr, 24),
    payoffIn36: paymentToPayoffIn(input.balance, input.apr, 36),
  };
}

/* ------------------------------------------------------------------ */
/* Insurance estimates                                                 */
/* ------------------------------------------------------------------ */

/*
 * Simple multiplicative rating models anchored to national averages.
 * They are directional estimates — real quotes depend on many more
 * variables (ZIP code, vehicle, claims history, underwriting, etc.).
 */

export const INSURANCE_OPTIONS = {
  auto: {
    base: 2650, // Avg. annual full-coverage premium, 35-year-old, clean record
    record: { clean: 1, ticket: 1.25, accident: 1.45, dui: 1.9 },
    credit: { excellent: 0.85, good: 1, fair: 1.2, poor: 1.75 },
    coverage: { minimum: 0.31, full: 1, premium: 1.22 },
  },
  home: {
    base: 2400, // Avg. annual premium for $300k dwelling coverage
    baseDwelling: 300000,
    deductible: { 500: 1.08, 1000: 1, 2500: 0.88, 5000: 0.78 },
    risk: { low: 0.75, average: 1, high: 1.6 },
  },
  renters: {
    base: 180, // Avg. annual HO-4 renters premium (~$15/mo for $30k personal property)
    baseProperty: 30000,
    deductible: { 250: 1.1, 500: 1, 1000: 0.88, 2500: 0.78 },
    liability: { 100000: 1, 300000: 1.12, 500000: 1.22 },
  },
  life: {
    ratePer1000: 0.56, // Annual cost per $1k, 35-year-old non-smoker, 20-yr term
    policyFee: 60,
    term: { 10: 0.72, 20: 1, 30: 1.65 },
    health: { excellent: 0.85, average: 1, below: 1.5 },
    smoker: 2.8,
  },
};

/** Driver-age multiplier for auto premiums (U-shaped curve). */
export function autoAgeFactor(age) {
  const a = clampNumber(age, 16, 100);
  if (a < 20) return 2.6;
  if (a < 25) return 1.55;
  if (a < 30) return 1.12;
  if (a < 55) return 1;
  if (a < 65) return 0.94;
  if (a < 75) return 1.02;
  return 1.18;
}

/** Term-life premiums rise roughly 8–9% per year of age. */
export function lifeAgeFactor(age) {
  const a = clampNumber(age, 18, 85);
  return Math.exp(0.085 * (a - 35));
}

function finalize(annual, factors) {
  return {
    annual: round2(annual),
    monthly: round2(annual / 12),
    factors: factors.map((f) => ({ ...f, value: round2(f.value) })),
  };
}

export function estimateAutoInsurance(input) {
  const o = INSURANCE_OPTIONS.auto;
  const factors = [
    { label: "Driver age", value: autoAgeFactor(input.age) },
    { label: "Driving record", value: o.record[input.record] ?? 1 },
    { label: "Credit tier", value: o.credit[input.credit] ?? 1 },
    { label: "Coverage level", value: o.coverage[input.coverage] ?? 1 },
  ];
  const annual = factors.reduce((acc, f) => acc * f.value, o.base);
  return finalize(annual, factors);
}

export function estimateHomeInsurance(input) {
  const o = INSURANCE_OPTIONS.home;
  const dwelling = clampNumber(input.dwelling, 25000);
  const factors = [
    // Premiums scale sub-linearly with coverage amount.
    { label: "Dwelling coverage", value: Math.pow(dwelling / o.baseDwelling, 0.85) },
    { label: "Deductible", value: o.deductible[input.deductible] ?? 1 },
    { label: "Regional risk", value: o.risk[input.risk] ?? 1 },
  ];
  const annual = factors.reduce((acc, f) => acc * f.value, o.base);
  return finalize(annual, factors);
}

export function estimateRentersInsurance(input) {
  const o = INSURANCE_OPTIONS.renters;
  const property = clampNumber(input.property, 10000);
  const factors = [
    { label: "Personal property", value: Math.pow(property / o.baseProperty, 0.75) },
    { label: "Deductible", value: o.deductible[input.deductible] ?? 1 },
    { label: "Liability limit", value: o.liability[input.liability] ?? 1 },
  ];
  const annual = factors.reduce((acc, f) => acc * f.value, o.base);
  return finalize(annual, factors);
}

export function estimateLifeInsurance(input) {
  const o = INSURANCE_OPTIONS.life;
  const coverage = clampNumber(input.coverage, 10000);
  const factors = [
    { label: "Age", value: lifeAgeFactor(input.age) },
    { label: "Term length", value: o.term[input.term] ?? 1 },
    { label: "Health class", value: o.health[input.health] ?? 1 },
    { label: "Tobacco use", value: input.smoker ? o.smoker : 1 },
  ];
  const multiplier = factors.reduce((acc, f) => acc * f.value, 1);
  const annual = (coverage / 1000) * o.ratePer1000 * multiplier + o.policyFee;
  return finalize(annual, factors);
}

export function estimateInsurance(type, input) {
  switch (type) {
    case "home":
      return estimateHomeInsurance(input);
    case "renters":
      return estimateRentersInsurance(input);
    case "life":
      return estimateLifeInsurance(input);
    case "auto":
    default:
      return estimateAutoInsurance(input);
  }
}
