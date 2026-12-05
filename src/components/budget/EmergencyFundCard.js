"use client";

import { calculateEmergencyFund } from "@/lib/budget";
import { duration, money } from "@/lib/format";
import { Fields, Headline, NumberField, Segmented, Stats } from "../ui";
import { BudgetCard, Labeled, ProgressBar, Switch, SyncedValue } from "./kit";

const TARGETS = [1, 3, 6, 12];

export default function EmergencyFundCard({
  values,
  mode,
  onModeChange,
  onUpdate,
  syncedEssentials,
  syncEssentials,
  onSyncEssentialsChange,
  style,
}) {
  const essentials = syncEssentials ? syncedEssentials : values.essentials;
  const r = calculateEmergencyFund({ ...values, essentials });
  const sliderPos = Math.max(0, TARGETS.indexOf(values.coverageMonths));
  const fill = (sliderPos / (TARGETS.length - 1)) * 100;

  return (
    <BudgetCard
      id="emergency"
      index="09 — Safety net"
      title="Emergency fund target"
      description="Cash reserve for essential expenses and how long it takes to build."
      mode={mode}
      onModeChange={onModeChange}
      style={style}
    >
      <Headline
        label={`Target reserve (${values.coverageMonths} ${values.coverageMonths === 1 ? "month" : "months"})`}
        value={money(r.target)}
        suffix=""
        note={
          r.months === 0
            ? "Target reached with your current savings"
            : Number.isFinite(r.months)
              ? `${duration(r.months)} to reach ${money(r.target)} saving ${money(values.contribution)}/mo`
              : "Set a monthly contribution above $0 to estimate time to goal"
        }
      />

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted">Funded so far</span>
          <span className="num font-medium text-ink">
            {money(r.saved)} of {money(r.target)} ({r.progress.toFixed(0)}%)
          </span>
        </div>
        <ProgressBar value={r.progress} label="Emergency fund progress" />
      </div>

      <Fields>
        <div className="sm:col-span-2">
          <Switch
            id="emergency-sync"
            label="Sync essentials from rent + Expense Log"
            hint={syncEssentials ? `${money(syncedEssentials)}/mo combined` : "Using standalone essentials below"}
            checked={syncEssentials}
            onChange={onSyncEssentialsChange}
          />
        </div>

        <div className="sm:col-span-2">
          {syncEssentials ? (
            <SyncedValue id="emergency-essentials-synced" label="Monthly essentials" value={`${money(syncedEssentials)}/mo`} source="Rent + Expense Log" />
          ) : (
            <NumberField
              id="emergency-essentials"
              label="Monthly essentials"
              prefix="$"
              value={values.essentials}
              onChange={(v) => onUpdate({ essentials: v })}
              max={200000}
              sliderMax={15000}
              step={100}
            />
          )}
        </div>

        <Labeled label={`Coverage target · ${values.coverageMonths} ${values.coverageMonths === 1 ? "month" : "months"}`} wide>
          <Segmented
            id="emergency-months"
            label="Coverage target in months"
            value={values.coverageMonths}
            onChange={(v) => onUpdate({ coverageMonths: v })}
            options={TARGETS.map((m) => ({ value: m, label: `${m} mo` }))}
          />
          <input
            id="emergency-months-slider"
            type="range"
            aria-label="Coverage target slider"
            className="slider mt-2"
            min={0}
            max={TARGETS.length - 1}
            step={1}
            value={sliderPos}
            style={{ "--fill": `${fill}%` }}
            onChange={(e) => onUpdate({ coverageMonths: TARGETS[Number(e.target.value)] })}
          />
        </Labeled>

        <NumberField
          id="emergency-saved"
          label="Already saved"
          prefix="$"
          value={values.saved}
          onChange={(v) => onUpdate({ saved: v })}
          max={5000000}
          sliderMax={Math.max(20000, r.target)}
          step={250}
        />

        <NumberField
          id="emergency-contribution"
          label="Monthly contribution"
          prefix="$"
          value={values.contribution}
          onChange={(v) => onUpdate({ contribution: v })}
          max={200000}
          sliderMax={5000}
          step={25}
        />
      </Fields>

      <Stats
        items={[
          { label: "Time to goal", value: r.months === 0 ? "Reached" : duration(r.months), tone: r.months === 0 ? "good" : !Number.isFinite(r.months) ? "warn" : undefined },
          { label: "Still needed", value: money(r.remaining) },
          { label: "Covered now", value: `${r.monthsCovered.toFixed(1)} mo` },
        ]}
      />
    </BudgetCard>
  );
}
