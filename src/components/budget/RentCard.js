"use client";

import { calculateMoveIn } from "@/lib/budget";
import { money, moneyCompact } from "@/lib/format";
import { Breakdown, Fields, Headline, NumberField, Segmented, Stats } from "../ui";
import { BudgetCard, Labeled } from "./kit";

const MULTIPLIERS = [
  { value: 0.5, label: "0.5×" },
  { value: 1, label: "1×" },
  { value: 1.5, label: "1.5×" },
  { value: 2, label: "2×" },
];

export default function RentCard({ values, mode, onModeChange, onUpdate, style }) {
  const r = calculateMoveIn(values);
  return (
    <BudgetCard
      id="rent"
      index="05 — Renting"
      title="Rent & move-in cost"
      description="Upfront cash to sign the lease and a full year of rent."
      mode={mode}
      onModeChange={onModeChange}
      style={style}
    >
      <Headline
        label="Upfront move-in cash"
        value={money(r.moveIn)}
        suffix=""
        note={`First month (${money(r.firstMonth)}) + ${values.depositMultiplier}× security deposit (${money(r.deposit)})`}
      />

      <Breakdown
        format={money}
        segments={[
          { label: "First month's rent", value: r.firstMonth, color: "var(--c1)" },
          { label: `Security deposit (${values.depositMultiplier}×)`, value: r.deposit, color: "var(--c3)" },
        ]}
      />

      <Fields>
        <NumberField
          id="rent-monthly"
          label="Monthly rent"
          prefix="$"
          value={values.rent}
          onChange={(v) => onUpdate({ rent: v })}
          max={50000}
          sliderMax={6000}
          step={50}
        />
        <Labeled label="Security deposit">
          <Segmented
            id="rent-deposit"
            label="Security deposit multiplier"
            value={values.depositMultiplier}
            onChange={(v) => onUpdate({ depositMultiplier: v })}
            options={MULTIPLIERS}
          />
        </Labeled>
      </Fields>

      <Stats
        items={[
          { label: "Annual rent", value: money(r.annualRent) },
          { label: "Deposit", value: money(r.deposit) },
          { label: "30%-rule pay", value: `${moneyCompact(r.incomeFor30Rule)}/yr` },
        ]}
      />
    </BudgetCard>
  );
}
