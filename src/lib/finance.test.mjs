import { test } from "node:test";
import assert from "node:assert/strict";
import {
  amortizedPayment,
  calculateAutoLoan,
  calculateCreditCard,
  calculateMortgage,
  estimateInsurance,
  NATIONAL_AVERAGES,
  simulateCardPayoff,
} from "./finance.js";

const near = (a, b, tol = 0.5) => assert.ok(Math.abs(a - b) <= tol, `${a} ≉ ${b}`);

test("amortizedPayment matches known values", () => {
  near(amortizedPayment(300000, 6, 360), 1798.65, 0.01);
  near(amortizedPayment(12000, 0, 12), 1000, 0.001);
  assert.equal(amortizedPayment(0, 5, 60), 0);
});

test("mortgage with national defaults", () => {
  const r = calculateMortgage(NATIONAL_AVERAGES.mortgage);
  assert.equal(r.loanAmount, 357000);
  assert.ok(r.needsPmi);
  near(r.principalAndInterest, amortizedPayment(357000, 6.3, 360), 0.01);
  near(r.monthlyTax, 315, 0.01);
  near(r.monthlyInsurance, 200, 0.01);
  near(r.monthlyPmi, 148.75, 0.01);
});

test("no PMI at 20% down", () => {
  const r = calculateMortgage({ ...NATIONAL_AVERAGES.mortgage, downPaymentPct: 20 });
  assert.equal(r.monthlyPmi, 0);
});

test("auto loan includes sales tax after trade-in", () => {
  const r = calculateAutoLoan({ vehiclePrice: 30000, downPayment: 5000, tradeIn: 5000, rate: 0, termMonths: 60, salesTaxRate: 10 });
  assert.equal(r.salesTax, 2500);
  assert.equal(r.amountFinanced, 22500);
  assert.equal(r.monthlyPayment, 375);
  assert.equal(r.totalInterest, 0);
});

test("credit card payoff and never-pays-off detection", () => {
  const r = simulateCardPayoff({ balance: 1000, apr: 0, monthlyPayment: 100 });
  assert.equal(r.months, 10);
  const never = simulateCardPayoff({ balance: 10000, apr: 24, monthlyPayment: 150 });
  assert.equal(never.paysOff, false);
  const cmp = calculateCreditCard(NATIONAL_AVERAGES.creditCard);
  assert.ok(cmp.plan.paysOff && cmp.minimum.paysOff);
  assert.ok(cmp.interestSaved > 0);
});

test("insurance baselines line up with national averages", () => {
  near(estimateInsurance("auto", NATIONAL_AVERAGES.insurance.auto).annual, 2650, 0.01);
  near(estimateInsurance("home", NATIONAL_AVERAGES.insurance.home).annual, 2400, 0.01);
  const life = estimateInsurance("life", NATIONAL_AVERAGES.insurance.life);
  near(life.monthly, 28.33, 0.01);
  const smoker = estimateInsurance("life", { ...NATIONAL_AVERAGES.insurance.life, smoker: true });
  assert.ok(smoker.annual > life.annual * 2);
});
