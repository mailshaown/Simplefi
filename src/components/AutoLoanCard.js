"use client";

import { calculateAutoLoan } from "@/lib/finance";
import { money, moneyCents, moneyCompact } from "@/lib/format";
import { Breakdown, CalculatorCard, Fields, Headline, NumberField, Segmented, Stats } from "./ui";

export default function AutoLoanCard({ values, onChange, onReset, isDefault, result, style }) {
  const set = (key) => (v) => onChange({ ...values, [key]: v });
  const r = result ?? calculateAutoLoan(values);
  const principal = Math.max(r.amountFinanced, 0);
  const upfront = values.downPayment + values.tradeIn;

  return (
    <CalculatorCard
      id="auto"
      index="02 — Transportation"
      title="Auto loan"
      description="Monthly payment and lifetime cost, incl. tax and trade-in."
      onReset={onReset}
      isDefault={isDefault}
      style={style}
    >
      <Headline
        label="Estimated monthly payment"
        value={money(r.monthlyPayment)}
        note={`${moneyCents(r.monthlyPayment)} for ${r.months} months on ${money(r.amountFinanced)} financed`}
      />

      <Breakdown
        format={moneyCompact}
        segments={[
          { label: "Principal financed", value: principal, color: "var(--c1)" },
          { label: "Interest", value: r.totalInterest, color: "var(--c3)" },
          { label: "Down + trade-in", value: upfront, color: "var(--c2)" },
          { label: "Sales tax (incl.)", value: r.salesTax, color: "var(--c4)" },
        ]}
      />

      <Fields>
        <NumberField id="auto-price" label="Vehicle price" prefix="$" value={values.vehiclePrice} onChange={set("vehiclePrice")} max={1000000} sliderMax={120000} step={500} />
        <NumberField id="auto-down" label="Down payment" prefix="$" value={values.downPayment} onChange={set("downPayment")} max={1000000} sliderMax={40000} step={250} />
        <NumberField id="auto-trade" label="Trade-in value" prefix="$" value={values.tradeIn} onChange={set("tradeIn")} max={1000000} sliderMax={40000} step={250} />
        <NumberField id="auto-rate" label="APR" suffix="%" value={values.rate} onChange={set("rate")} max={36} sliderMax={20} step={0.05} />
        <div className="min-w-0 sm:col-span-2">
          <p className="mb-2 text-[0.8125rem] font-medium text-ink-2">Loan term</p>
          <Segmented
            id="auto-term"
            label="Loan term"
            value={values.termMonths}
            onChange={set("termMonths")}
            options={[36, 48, 60, 72, 84].map((m) => ({ value: m, label: `${m} mo` }))}
          />
        </div>
        <NumberField id="auto-tax" label="Sales tax" suffix="%" value={values.salesTaxRate} onChange={set("salesTaxRate")} max={15} sliderMax={12} step={0.05} />
      </Fields>

      <Stats
        items={[
          { label: "Financed", value: money(r.amountFinanced) },
          { label: "Total interest", value: money(r.totalInterest) },
          { label: "Total cost", value: moneyCompact(r.totalCost) },
        ]}
      />
    </CalculatorCard>
  );
}
