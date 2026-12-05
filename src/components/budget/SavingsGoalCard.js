"use client";

import { calculateSavingsGoal, monthLabel } from "@/lib/budget";
import { duration, money } from "@/lib/format";
import { Fields, Headline, NumberField, Stats } from "../ui";
import { BudgetCard, ProgressBar, TextField, useCurrentMonth } from "./kit";

export default function SavingsGoalCard({ values, mode, onModeChange, onUpdate, style }) {
  const r = calculateSavingsGoal(values);
  const now = useCurrentMonth();

  const targetDate =
    r.months === 0
      ? "Reached"
      : !Number.isFinite(r.months)
        ? "Never"
        : now
          ? monthLabel(now.year, now.month, r.months)
          : `In ${duration(r.months)}`;

  return (
    <BudgetCard
      id="savings"
      index="10 — Goals"
      title="Savings goal tracker"
      description="Track progress toward a target and when your contributions reach 100%."
      mode={mode}
      onModeChange={onModeChange}
      style={style}
    >
      <Headline
        label={values.name.trim() || "Untitled goal"}
        value={`${r.progress.toFixed(r.progress > 0 && r.progress < 10 ? 1 : 0)}%`}
        suffix="saved"
        tone={!Number.isFinite(r.months) && r.remaining > 0 ? "warn" : "default"}
        note={
          r.months === 0
            ? `${money(r.saved)} saved — you've hit your ${money(r.target)} goal`
            : Number.isFinite(r.months)
              ? `${money(r.remaining)} to go · ${duration(r.months)} (${targetDate}) at ${money(values.contribution)}/mo`
              : `${money(r.remaining)} to go · set a monthly contribution above $0`
        }
      />

      <div className="mt-5">
        <ProgressBar value={r.progress} label={`${values.name || "Savings goal"} progress`} tall />
        <div className="mt-2 flex items-center justify-between text-xs text-muted">
          <span className="num">
            Saved <strong className="font-medium text-ink">{money(r.saved)}</strong>
          </span>
          <span className="num">
            Target <strong className="font-medium text-ink">{money(r.target)}</strong>
          </span>
        </div>
      </div>

      <Fields>
        <div className="sm:col-span-2">
          <TextField
            id="savings-name"
            label="Goal name"
            value={values.name}
            placeholder="e.g. Vacation, Down payment"
            onChange={(v) => onUpdate({ name: v })}
          />
        </div>

        <NumberField
          id="savings-target"
          label="Target amount"
          prefix="$"
          value={values.target}
          onChange={(v) => onUpdate({ target: v })}
          max={10000000}
          sliderMax={250000}
          step={500}
        />

        <NumberField
          id="savings-saved"
          label="Currently saved"
          prefix="$"
          value={values.saved}
          onChange={(v) => onUpdate({ saved: v })}
          max={10000000}
          sliderMax={Math.max(50000, values.target)}
          step={250}
        />

        <div className="sm:col-span-2">
          <NumberField
            id="savings-contribution"
            label="Monthly contribution"
            prefix="$"
            value={values.contribution}
            onChange={(v) => onUpdate({ contribution: v })}
            max={500000}
            sliderMax={5000}
            step={25}
          />
        </div>
      </Fields>

      <Stats
        items={[
          { label: "Remaining", value: money(r.remaining) },
          { label: "Months left", value: r.months === 0 ? "0 mo" : duration(r.months) },
          { label: "Target date", value: targetDate, tone: r.months === 0 ? "good" : !Number.isFinite(r.months) ? "warn" : undefined },
        ]}
      />
    </BudgetCard>
  );
}
