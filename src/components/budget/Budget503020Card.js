"use client";

import { calculate503020 } from "@/lib/budget";
import { money, moneyCompact } from "@/lib/format";
import { Breakdown, Fields, Headline, NumberField, Stats } from "../ui";
import { BudgetCard, Switch, SyncedValue } from "./kit";

const BUCKETS = [
  { key: "needs", pct: "50%", title: "Needs", detail: "Housing, groceries, utilities, transport, insurance, minimum debt", color: "var(--c1)" },
  { key: "wants", pct: "30%", title: "Wants", detail: "Dining out, travel, subscriptions, hobbies, shopping", color: "var(--c3)" },
  { key: "savings", pct: "20%", title: "Savings & debt", detail: "Emergency fund, investing, extra debt paydown", color: "var(--c2)" },
];

export default function Budget503020Card({ values, mode, onModeChange, onUpdate, syncedIncome, syncIncome, onSyncIncomeChange, style }) {
  const income = syncIncome ? syncedIncome : values.income;
  const r = calculate503020(income);

  return (
    <BudgetCard
      id="budget"
      index="08 — Allocation"
      title="50/30/20 budget planner"
      description="Split monthly after-tax income across needs, wants and savings."
      mode={mode}
      onModeChange={onModeChange}
      style={style}
    >
      <Headline
        label="Monthly budget across three buckets"
        value={money(r.income)}
        note={`${money(r.needs)} needs · ${money(r.wants)} wants · ${money(r.savings)} savings & debt`}
      />

      <Breakdown
        format={money}
        segments={[
          { label: "50% Needs", value: r.needs, color: "var(--c1)" },
          { label: "30% Wants", value: r.wants, color: "var(--c3)" },
          { label: "20% Savings / debt", value: r.savings, color: "var(--c2)" },
        ]}
      />

      <ul className="mt-4 grid grid-cols-1 gap-2 @lg:grid-cols-3">
        {BUCKETS.map((b) => (
          <li key={b.key} className="rounded-xl bg-surface-2/70 p-3 shadow-[inset_0_0_0_1px_var(--line)]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <span className="size-2 rounded-[3px]" style={{ background: b.color }} />
                {b.title}
              </span>
              <span className="eyebrow">{b.pct}</span>
            </div>
            <p className="num mt-1.5 text-lg font-semibold text-ink">{money(r[b.key])}<span className="text-xs font-normal text-muted">/mo</span></p>
            <p className="mt-1 text-[0.6875rem] leading-snug text-muted">{b.detail}</p>
          </li>
        ))}
      </ul>

      <Fields>
        <div className="sm:col-span-2">
          <Switch
            id="budget-sync"
            label="Sync with Income Calculator"
            hint={syncIncome ? "Uses the take-home pay from card 07" : "Standalone after-tax income"}
            checked={syncIncome}
            onChange={onSyncIncomeChange}
          />
        </div>

        <div className="sm:col-span-2">
          {syncIncome ? (
            <SyncedValue id="budget-income-synced" label="Monthly after-tax income" value={`${money(syncedIncome)}/mo`} source="Income vs. expense surplus" />
          ) : (
            <NumberField
              id="budget-income"
              label="Monthly after-tax income"
              prefix="$"
              value={values.income}
              onChange={(v) => onUpdate({ income: v })}
              max={1000000}
              sliderMax={25000}
              step={100}
            />
          )}
        </div>
      </Fields>

      <Stats
        items={[
          { label: "Needs / yr", value: moneyCompact(r.needs * 12) },
          { label: "Wants / yr", value: moneyCompact(r.wants * 12) },
          { label: "Saved / yr", value: moneyCompact(r.savings * 12), tone: "good" },
        ]}
      />
    </BudgetCard>
  );
}
