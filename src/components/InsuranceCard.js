"use client";

import { estimateInsurance, NATIONAL_AVERAGES } from "@/lib/finance";
import { money } from "@/lib/format";
import { CalculatorCard, Fields, Headline, NumberField, Segmented, SelectField, Stats } from "./ui";

const BASELINES = {
  auto: estimateInsurance("auto", NATIONAL_AVERAGES.insurance.auto).annual,
  home: estimateInsurance("home", NATIONAL_AVERAGES.insurance.home).annual,
  renters: estimateInsurance("renters", NATIONAL_AVERAGES.insurance.renters).annual,
  life: estimateInsurance("life", NATIONAL_AVERAGES.insurance.life).annual,
};

const COPY = {
  auto: { label: "Full-coverage auto", baseline: "35-year-old, clean record, good credit" },
  home: { label: "Homeowners", baseline: "$300k dwelling, $1,000 deductible" },
  renters: { label: "Renters", baseline: "$30k personal property, $500 deductible" },
  life: { label: "Term life", baseline: "35-year-old, $500k, 20-year term" },
};

function FactorRow({ label, value }) {
  const magnitude = Math.min(Math.abs(Math.log2(value)) / 2, 1) * 50;
  const up = value > 1.001;
  const down = value < 0.999;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_7rem_3.25rem] items-center gap-3 text-[0.8125rem]">
      <span className="truncate text-ink-2">{label}</span>
      <span className="relative h-1.5 rounded-full bg-surface-2" aria-hidden>
        <span className="absolute top-[-3px] left-1/2 h-3 w-px bg-line-strong" />
        <span
          className="absolute top-0 h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${magnitude}%`,
            left: up ? "50%" : `${50 - magnitude}%`,
            background: up ? "var(--c5)" : "var(--c1)",
          }}
        />
      </span>
      <span className={`num text-right font-medium ${up ? "text-warn" : down ? "text-accent" : "text-ink"}`}>
        ×{value.toFixed(2)}
      </span>
    </li>
  );
}

export default function InsuranceCard({ values, onChange, onReset, isDefault, result, style }) {
  const { type } = values;
  const profile = values[type] ?? NATIONAL_AVERAGES.insurance[type];
  const set = (key) => (v) => onChange({ ...values, [type]: { ...profile, [key]: v } });
  const r = result ?? estimateInsurance(type, profile);
  const baseline = BASELINES[type];
  const diffPct = ((r.annual - baseline) / baseline) * 100;

  return (
    <CalculatorCard
      id="insurance"
      index="04 — Protection"
      title="Insurance estimate"
      description="Directional premium estimates anchored to national averages."
      onReset={onReset}
      isDefault={isDefault}
      style={style}
    >
      <div className="mt-5">
        <Segmented
          id="insurance-type"
          label="Insurance type"
          value={type}
          onChange={(t) => onChange({ ...values, type: t })}
          options={[
            { value: "auto", label: "Auto" },
            { value: "home", label: "Home" },
            { value: "renters", label: "Renters" },
            { value: "life", label: "Life" },
          ]}
        />
      </div>

      <Headline label={`Estimated ${COPY[type].label.toLowerCase()} premium`} value={money(r.monthly)} note={`About ${money(r.annual)} per year`} />

      <div className="mt-5">
        <p className="mb-2.5 text-[0.6875rem] text-muted">Rating factors vs. baseline ({COPY[type].baseline})</p>
        <ul className="space-y-2">
          {r.factors.map((f) => (
            <FactorRow key={f.label} {...f} />
          ))}
        </ul>
      </div>

      <Fields>
        {type === "auto" && (
          <>
            <NumberField id="ins-auto-age" label="Driver age" suffix="yrs" value={profile.age} onChange={set("age")} min={16} max={100} sliderMax={90} />
            <SelectField
              id="ins-auto-record"
              label="Driving record"
              value={profile.record}
              onChange={set("record")}
              options={[
                { value: "clean", label: "Clean" },
                { value: "ticket", label: "Speeding ticket" },
                { value: "accident", label: "At-fault accident" },
                { value: "dui", label: "DUI" },
              ]}
            />
            <SelectField
              id="ins-auto-credit"
              label="Credit tier"
              value={profile.credit}
              onChange={set("credit")}
              options={[
                { value: "excellent", label: "Excellent" },
                { value: "good", label: "Good" },
                { value: "fair", label: "Fair" },
                { value: "poor", label: "Poor" },
              ]}
            />
            <SelectField
              id="ins-auto-coverage"
              label="Coverage"
              value={profile.coverage}
              onChange={set("coverage")}
              options={[
                { value: "minimum", label: "State minimum" },
                { value: "full", label: "Full coverage" },
                { value: "premium", label: "Premium / low ded." },
              ]}
            />
          </>
        )}

        {type === "home" && (
          <>
            <NumberField id="ins-home-dwelling" label="Dwelling coverage" prefix="$" value={profile.dwelling} onChange={set("dwelling")} min={50000} max={10000000} sliderMax={1500000} step={10000} />
            <SelectField
              id="ins-home-deductible"
              label="Deductible"
              value={String(profile.deductible)}
              onChange={(v) => set("deductible")(Number(v))}
              options={[500, 1000, 2500, 5000].map((d) => ({ value: String(d), label: money(d) }))}
            />
            <SelectField
              id="ins-home-risk"
              label="Regional risk"
              value={profile.risk}
              onChange={set("risk")}
              options={[
                { value: "low", label: "Low" },
                { value: "average", label: "Average" },
                { value: "high", label: "High (storm/fire)" },
              ]}
            />
          </>
        )}

        {type === "renters" && (
          <>
            <NumberField id="ins-renters-property" label="Personal property" prefix="$" value={profile.property} onChange={set("property")} min={10000} max={500000} sliderMax={150000} step={5000} />
            <SelectField
              id="ins-renters-deductible"
              label="Deductible"
              value={String(profile.deductible)}
              onChange={(v) => set("deductible")(Number(v))}
              options={[250, 500, 1000, 2500].map((d) => ({ value: String(d), label: money(d) }))}
            />
            <SelectField
              id="ins-renters-liability"
              label="Liability limit"
              value={String(profile.liability)}
              onChange={(v) => set("liability")(Number(v))}
              options={[100000, 300000, 500000].map((l) => ({ value: String(l), label: money(l) }))}
            />
          </>
        )}

        {type === "life" && (
          <>
            <NumberField id="ins-life-age" label="Your age" suffix="yrs" value={profile.age} onChange={set("age")} min={18} max={85} sliderMax={75} />
            <NumberField id="ins-life-coverage" label="Coverage" prefix="$" value={profile.coverage} onChange={set("coverage")} min={50000} max={20000000} sliderMax={3000000} step={50000} />
            <SelectField
              id="ins-life-term"
              label="Term length"
              value={String(profile.term)}
              onChange={(v) => set("term")(Number(v))}
              options={[10, 20, 30].map((t) => ({ value: String(t), label: `${t} years` }))}
            />
            <SelectField
              id="ins-life-health"
              label="Health"
              value={profile.health}
              onChange={set("health")}
              options={[
                { value: "excellent", label: "Excellent" },
                { value: "average", label: "Average" },
                { value: "below", label: "Below average" },
              ]}
            />
            <SelectField
              id="ins-life-smoker"
              label="Tobacco use"
              value={profile.smoker ? "yes" : "no"}
              onChange={(v) => set("smoker")(v === "yes")}
              options={[
                { value: "no", label: "No" },
                { value: "yes", label: "Yes" },
              ]}
            />
          </>
        )}
      </Fields>

      <Stats
        items={[
          { label: "Annual", value: money(r.annual) },
          { label: "U.S. baseline", value: money(baseline) },
          {
            label: "vs. baseline",
            value: `${diffPct > 0 ? "+" : ""}${diffPct.toFixed(0)}%`,
            tone: diffPct > 0.5 ? "warn" : diffPct < -0.5 ? "good" : undefined,
          },
        ]}
      />
    </CalculatorCard>
  );
}
