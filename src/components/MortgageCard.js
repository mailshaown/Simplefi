"use client";

import { calculateMortgage } from "@/lib/finance";
import { money, moneyCents, moneyCompact } from "@/lib/format";
import { Breakdown, CalculatorCard, Fields, Headline, NumberField, Segmented, Stats } from "./ui";

export default function MortgageCard({ values, onChange, onReset, isDefault, result, style }) {
  const set = (key) => (v) => onChange({ ...values, [key]: v });
  const r = result ?? calculateMortgage(values);

  return (
    <CalculatorCard
      id="mortgage"
      index="01 — Housing"
      title="Mortgage payment"
      description="Full monthly cost including taxes, insurance, PMI and HOA."
      onReset={onReset}
      isDefault={isDefault}
      style={style}
    >
      <Headline
        label="Estimated monthly payment"
        value={money(r.totalMonthly)}
        note={`${moneyCents(r.principalAndInterest)} principal & interest on a ${moneyCompact(r.loanAmount)} loan`}
      />

      <Breakdown
        format={money}
        segments={[
          { label: "Principal & interest", value: r.principalAndInterest, color: "var(--c1)" },
          { label: "Property tax", value: r.monthlyTax, color: "var(--c3)" },
          { label: "Home insurance", value: r.monthlyInsurance, color: "var(--c4)" },
          { label: "PMI", value: r.monthlyPmi, color: "var(--c5)" },
          { label: "HOA", value: r.hoa, color: "var(--c2)" },
        ]}
      />

      <Fields>
        <NumberField id="mortgage-price" label="Home price" prefix="$" value={values.homePrice} onChange={set("homePrice")} max={10000000} sliderMax={1500000} step={5000} />
        <NumberField
          id="mortgage-down"
          label="Down payment"
          suffix="%"
          value={values.downPaymentPct}
          onChange={set("downPaymentPct")}
          max={100}
          sliderMax={50}
          step={0.5}
          hint={`${money(r.downPayment)} upfront`}
        />
        <NumberField id="mortgage-rate" label="Interest rate" suffix="%" value={values.rate} onChange={set("rate")} max={20} sliderMax={12} step={0.05} />
        <div className="min-w-0">
          <p className="mb-2 text-[0.8125rem] font-medium text-ink-2">Loan term</p>
          <Segmented
            id="mortgage-term"
            label="Loan term"
            value={values.termYears}
            onChange={set("termYears")}
            options={[
              { value: 10, label: "10 yr" },
              { value: 15, label: "15 yr" },
              { value: 20, label: "20 yr" },
              { value: 30, label: "30 yr" },
            ]}
          />
        </div>
        <NumberField id="mortgage-tax" label="Property tax" suffix="%/yr" value={values.propertyTaxRate} onChange={set("propertyTaxRate")} max={5} sliderMax={3} step={0.05} />
        <NumberField id="mortgage-insurance" label="Insurance" prefix="$" suffix="/yr" value={values.homeInsurance} onChange={set("homeInsurance")} max={50000} sliderMax={8000} step={50} />
        <NumberField id="mortgage-hoa" label="HOA dues" prefix="$" suffix="/mo" value={values.hoaMonthly} onChange={set("hoaMonthly")} max={5000} sliderMax={1000} step={10} />
        <NumberField
          id="mortgage-pmi"
          label="PMI rate"
          suffix="%/yr"
          value={values.pmiRate}
          onChange={set("pmiRate")}
          max={3}
          sliderMax={2}
          step={0.05}
          hint={r.needsPmi ? "Applies — under 20% down" : "Not required at 20%+ down"}
        />
      </Fields>

      <Stats
        items={[
          { label: "Loan amount", value: money(r.loanAmount) },
          { label: "Total interest", value: moneyCompact(r.totalInterest) },
          { label: "Loan-to-value", value: `${r.loanToValue.toFixed(0)}%`, tone: r.loanToValue > 80 ? "warn" : "good" },
        ]}
      />
    </CalculatorCard>
  );
}
