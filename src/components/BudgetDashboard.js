"use client";

import { useMemo, useState } from "react";
import { BUDGET_BASELINES, summarizeExpenses } from "@/lib/budget";
import Budget503020Card from "./budget/Budget503020Card";
import EmergencyFundCard from "./budget/EmergencyFundCard";
import ExpenseLogCard from "./budget/ExpenseLogCard";
import RentCard from "./budget/RentCard";
import SavingsGoalCard from "./budget/SavingsGoalCard";
import SurplusCard from "./budget/SurplusCard";
import { useBaselineState } from "./budget/kit";

const B = BUDGET_BASELINES;

export default function BudgetDashboard() {
  const rent = useBaselineState(B.rent);
  const expenses = useBaselineState(B.expenses);
  const surplus = useBaselineState(B.surplus);
  const budget = useBaselineState(B.budget);
  const emergency = useBaselineState(B.emergency);
  const savings = useBaselineState(B.savings);

  const [syncExpenses, setSyncExpenses] = useState(true);
  const [syncIncome, setSyncIncome] = useState(true);
  const [syncEssentials, setSyncEssentials] = useState(false);

  const loggedExpenses = useMemo(() => summarizeExpenses(expenses.values.items).total, [expenses.values.items]);
  const essentialTotal = rent.values.rent + loggedExpenses;

  const delay = (i) => ({ animationDelay: `${120 + i * 60}ms` });

  return (
    <section aria-labelledby="budgeting-heading" className="mt-14 border-t border-line pt-12">
      <header className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Cash flow, budgeting & savings</p>
          <h2 id="budgeting-heading" className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
            Plan what comes in and where it goes.
          </h2>
        </div>
        <p className="max-w-[44ch] text-xs leading-relaxed text-muted">
          Each card toggles between 2026 U.S. national averages and your own numbers without losing edits.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <RentCard
          values={rent.values}
          mode={rent.mode}
          onModeChange={rent.setMode}
          onUpdate={rent.update}
          style={delay(0)}
        />
        <ExpenseLogCard
          values={expenses.values}
          mode={expenses.mode}
          onModeChange={expenses.setMode}
          onUpdate={expenses.update}
          style={delay(1)}
        />
        <SurplusCard
          values={surplus.values}
          mode={surplus.mode}
          onModeChange={surplus.setMode}
          onUpdate={surplus.update}
          loggedExpenses={loggedExpenses}
          syncExpenses={syncExpenses}
          onSyncExpensesChange={setSyncExpenses}
          style={delay(2)}
        />
        <Budget503020Card
          values={budget.values}
          mode={budget.mode}
          onModeChange={budget.setMode}
          onUpdate={budget.update}
          syncedIncome={surplus.values.incomeMonthly}
          syncIncome={syncIncome}
          onSyncIncomeChange={setSyncIncome}
          style={delay(3)}
        />
        <EmergencyFundCard
          values={emergency.values}
          mode={emergency.mode}
          onModeChange={emergency.setMode}
          onUpdate={emergency.update}
          syncedEssentials={essentialTotal}
          syncEssentials={syncEssentials}
          onSyncEssentialsChange={setSyncEssentials}
          style={delay(4)}
        />
        <SavingsGoalCard
          values={savings.values}
          mode={savings.mode}
          onModeChange={savings.setMode}
          onUpdate={savings.update}
          style={delay(5)}
        />
      </div>
    </section>
  );
}
