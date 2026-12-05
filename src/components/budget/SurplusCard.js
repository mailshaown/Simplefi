"use client";

import { useState } from "react";
import { calculateSurplus, convertIncome } from "@/lib/budget";
import { money, moneyCompact } from "@/lib/format";
import { Breakdown, Fields, Headline, NumberField, Segmented, Stats } from "../ui";
import { BudgetCard, Labeled, Switch, SyncedValue } from "./kit";

const signed = (n) => `${n < -0.5 ? "-" : n > 0.5 ? "+" : ""}${money(Math.abs(n))}`;

export default function SurplusCard({
  values,
  mode,
  onModeChange,
  onUpdate,
  loggedExpenses,
  syncExpenses,
  onSyncExpensesChange,
  period: controlledPeriod,
  onPeriodChange,
  style,
}) {
  const [localPeriod, setLocalPeriod] = useState("monthly");
  const period = controlledPeriod ?? localPeriod;
  const setPeriod = onPeriodChange ?? setLocalPeriod;

  const monthlyIncome = values.incomeMonthly;
  const displayedIncome = period === "yearly" ? Math.round(monthlyIncome * 12) : Math.round(monthlyIncome);
  const monthlyExpenses = syncExpenses ? loggedExpenses : values.manualExpenses;

  const r = calculateSurplus({ monthlyIncome, monthlyExpenses });

  const setIncome = (raw) => {
    const { monthly } = convertIncome(raw, period);
    onUpdate({ incomeMonthly: monthly });
  };

  return (
    <BudgetCard
      id="surplus"
      index="07 — Cash flow"
      title="Income vs. expense surplus"
      description="Net money left over after expenses each month and year."
      mode={mode}
      onModeChange={onModeChange}
      style={style}
    >
      <Headline
        label={r.status === "deficit" ? "Monthly deficit" : "Monthly surplus"}
        value={signed(r.monthly)}
        tone={r.status === "deficit" ? "warn" : "default"}
        note={`${money(r.income)}/mo take-home minus ${money(r.expenses)}/mo expenses`}
      />

      {r.status === "deficit" ? (
        <Breakdown
          format={money}
          segments={[
            { label: "Covered by income", value: r.income, color: "var(--c4)" },
            { label: "Shortfall", value: Math.abs(r.monthly), color: "var(--c5)" },
          ]}
        />
      ) : (
        <Breakdown
          format={money}
          segments={[
            { label: "Expenses", value: r.expenses, color: "var(--c3)" },
            { label: "Leftover surplus", value: Math.max(r.monthly, 0), color: "var(--c1)" },
          ]}
        />
      )}

      <Fields>
        <Labeled label="Enter take-home pay as">
          <Segmented
            id="surplus-period"
            label="Income period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly" },
            ]}
          />
        </Labeled>

        <NumberField
          id="surplus-income"
          label={period === "yearly" ? "Yearly take-home" : "Monthly take-home"}
          prefix="$"
          value={displayedIncome}
          onChange={setIncome}
          max={period === "yearly" ? 12000000 : 1000000}
          sliderMax={period === "yearly" ? 300000 : 25000}
          step={period === "yearly" ? 1000 : 100}
          hint={
            period === "yearly"
              ? `= ${money(monthlyIncome)}/mo`
              : `= ${moneyCompact(monthlyIncome * 12)}/yr`
          }
        />

        <div className="sm:col-span-2">
          <Switch
            id="surplus-sync"
            label="Pull expenses from Expense Log"
            hint={syncExpenses ? "Updates automatically as you edit the log" : "Using manual override below"}
            checked={syncExpenses}
            onChange={onSyncExpensesChange}
          />
        </div>

        {syncExpenses ? (
          <div className="sm:col-span-2">
            <SyncedValue id="surplus-expenses-synced" label="Monthly expenses" value={`${money(loggedExpenses)}/mo`} source="Daily expense log" />
          </div>
        ) : (
          <div className="sm:col-span-2">
            <NumberField
              id="surplus-expenses"
              label="Monthly expenses"
              prefix="$"
              value={values.manualExpenses}
              onChange={(v) => onUpdate({ manualExpenses: v })}
              max={1000000}
              sliderMax={20000}
              step={50}
            />
          </div>
        )}
      </Fields>

      <Stats
        items={[
          { label: "Annual net", value: signed(r.annual), tone: r.status === "deficit" ? "warn" : "good" },
          { label: "Savings rate", value: `${r.savingsRate.toFixed(0)}%`, tone: r.savingsRate >= 20 ? "good" : r.savingsRate < 0 ? "warn" : undefined },
          { label: "Spent share", value: Number.isFinite(r.expenseRatio) ? `${r.expenseRatio.toFixed(0)}%` : "—" },
        ]}
      />
    </BudgetCard>
  );
}
