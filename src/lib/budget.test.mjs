import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addExpense,
  BUDGET_BASELINES,
  calculate503020,
  calculateEmergencyFund,
  calculateMoveIn,
  calculateSavingsGoal,
  calculateSurplus,
  convertIncome,
  monthLabel,
  monthsToGoal,
  removeExpense,
  summarizeExpenses,
  toMonthly,
  updateExpense,
} from "./budget.js";

test("rent & move-in defaults and multipliers", () => {
  const base = calculateMoveIn(BUDGET_BASELINES.rent);
  assert.equal(base.moveIn, 3900);
  assert.equal(base.annualRent, 23400);
  assert.equal(calculateMoveIn({ rent: 2000, depositMultiplier: 1.5 }).moveIn, 5000);
});

test("expense log frequencies and non-mutating edits", () => {
  const init = BUDGET_BASELINES.expenses.items;
  const s = summarizeExpenses(init);
  assert.equal(s.total, 1071);
  assert.equal(s.annual, 12852);

  assert.equal(toMonthly(120, "yearly"), 10);
  assert.equal(Math.round(toMonthly(100, "weekly")), 433);

  const added = addExpense(init, { id: "coffee", name: "Coffee", amount: 5, frequency: "daily" });
  assert.equal(init.length, 2);
  assert.equal(added.length, 3);
  const edited = updateExpense(added, "coffee", { amount: 6 });
  assert.equal(added[2].amount, 5);
  assert.equal(edited[2].amount, 6);
  const removed = removeExpense(edited, "coffee");
  assert.equal(removed.length, 2);
});

test("income conversion and surplus/deficit", () => {
  assert.deepEqual(convertIncome(96000, "yearly"), { monthly: 8000, yearly: 96000 });
  assert.deepEqual(convertIncome(5000, "monthly"), { monthly: 5000, yearly: 60000 });

  const pos = calculateSurplus({ monthlyIncome: 8000, monthlyExpenses: 6000 });
  assert.equal(pos.monthly, 2000);
  assert.equal(pos.annual, 24000);
  assert.equal(pos.savingsRate, 25);
  assert.equal(pos.status, "surplus");

  const neg = calculateSurplus({ monthlyIncome: 4000, monthlyExpenses: 4500 });
  assert.equal(neg.monthly, -500);
  assert.equal(neg.status, "deficit");
});

test("50/30/20 split sums to income", () => {
  const r = calculate503020(6000);
  assert.deepEqual(r, { income: 6000, needs: 3000, wants: 1800, savings: 1200 });
});

test("emergency fund and savings goals", () => {
  assert.equal(monthsToGoal(1000, 1000, 100), 0);
  assert.equal(monthsToGoal(1000, 0, 0), Infinity);
  assert.equal(monthsToGoal(1000, 250, 250), 3);

  const ef = calculateEmergencyFund(BUDGET_BASELINES.emergency);
  assert.equal(ef.target, 38400);
  assert.equal(ef.months, 77);

  const sg = calculateSavingsGoal({ target: 10000, saved: 2500, contribution: 500 });
  assert.equal(sg.progress, 25);
  assert.equal(sg.remaining, 7500);
  assert.equal(sg.months, 15);

  assert.equal(monthLabel(2026, 11, 1), "Jan 2027");
  assert.equal(monthLabel(2026, 11, Infinity), "Never");
});
