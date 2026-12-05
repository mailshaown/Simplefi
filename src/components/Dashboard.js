"use client";

import { useMemo, useState } from "react";
import {
  NATIONAL_AVERAGES,
  calculateAutoLoan,
  calculateCreditCard,
  calculateMortgage,
  estimateInsurance,
} from "@/lib/finance";
import { money } from "@/lib/format";
import AutoLoanCard from "./AutoLoanCard";
import CreditCardCard from "./CreditCardCard";
import InsuranceCard from "./InsuranceCard";
import MortgageCard from "./MortgageCard";

const D = NATIONAL_AVERAGES;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function Snapshot({ items }) {
  const total = items.reduce((acc, i) => acc + i.value, 0);
  const safeTotal = total || 1;
  return (
    <section aria-labelledby="snapshot-title" className="card rise p-5 sm:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Combined snapshot</p>
          <h2 id="snapshot-title" className="sr-only">
            Combined monthly outlay
          </h2>
          <p className="mt-2 flex items-baseline gap-2">
            <span key={Math.round(total)} className="tick num text-[2.75rem] leading-none font-semibold tracking-[-0.04em] sm:text-[3.25rem]">
              {money(total)}
            </span>
            <span className="text-sm font-medium text-muted">/mo</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            <span className="num font-medium text-ink-2">{money(total * 12)}</span> a year across all four obligations
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 lg:min-w-[560px]">
          {items.map((i) => (
            <li key={i.label}>
              <a
                href={`#${i.target}`}
                id={`snapshot-${i.target}`}
                className="group block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex items-center gap-2 text-xs text-muted transition-colors group-hover:text-ink">
                  <span className="size-2 rounded-[3px]" style={{ background: i.color }} />
                  {i.label}
                  <svg aria-hidden viewBox="0 0 12 12" className="size-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 9 9 3M4.5 3H9v4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="num mt-1 block text-lg font-semibold text-ink">{money(i.value)}</span>
                <span className="num block text-[0.6875rem] text-muted">{((i.value / safeTotal) * 100).toFixed(0)}% of total</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-2" role="img" aria-label="Share of monthly outlay by category">
        {items
          .filter((i) => i.value > 0)
          .map((i) => (
            <div
              key={i.label}
              className="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-500 ease-out"
              style={{ width: `${(i.value / safeTotal) * 100}%`, minWidth: 4, background: i.color }}
            />
          ))}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [mortgage, setMortgage] = useState(D.mortgage);
  const [auto, setAuto] = useState(D.auto);
  const [card, setCard] = useState(D.creditCard);
  const [insurance, setInsurance] = useState(D.insurance);

  const mortgageResult = useMemo(() => calculateMortgage(mortgage), [mortgage]);
  const autoResult = useMemo(() => calculateAutoLoan(auto), [auto]);
  const cardResult = useMemo(() => calculateCreditCard(card), [card]);
  const insuranceResult = useMemo(
    () => estimateInsurance(insurance.type, insurance[insurance.type]),
    [insurance]
  );

  const cardMonthly = card.balance > 0 ? Math.min(card.monthlyPayment, card.balance * (1 + card.apr / 1200)) : 0;

  const snapshot = [
    { label: "Mortgage", value: mortgageResult.totalMonthly, color: "var(--c1)", target: "mortgage" },
    { label: "Auto loan", value: autoResult.monthlyPayment, color: "var(--c2)", target: "auto" },
    { label: "Credit card", value: cardMonthly, color: "var(--c3)", target: "credit" },
    { label: "Insurance", value: insuranceResult.monthly, color: "var(--c4)", target: "insurance" },
  ];

  const delay = (i) => ({ animationDelay: `${80 + i * 70}ms` });

  return (
    <div className="space-y-5">
      <Snapshot items={snapshot} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <MortgageCard
          values={mortgage}
          onChange={setMortgage}
          onReset={() => setMortgage(D.mortgage)}
          isDefault={same(mortgage, D.mortgage)}
          result={mortgageResult}
          style={delay(0)}
        />
        <AutoLoanCard
          values={auto}
          onChange={setAuto}
          onReset={() => setAuto(D.auto)}
          isDefault={same(auto, D.auto)}
          result={autoResult}
          style={delay(1)}
        />
        <CreditCardCard
          values={card}
          onChange={setCard}
          onReset={() => setCard(D.creditCard)}
          isDefault={same(card, D.creditCard)}
          result={cardResult}
          style={delay(2)}
        />
        <InsuranceCard
          values={insurance}
          onChange={setInsurance}
          onReset={() => setInsurance({ ...D.insurance, type: insurance.type })}
          isDefault={same({ ...insurance, type: "auto" }, D.insurance)}
          result={insuranceResult}
          style={delay(3)}
        />
      </div>
    </div>
  );
}
