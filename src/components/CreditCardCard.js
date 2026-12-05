"use client";

import { useId } from "react";
import { calculateCreditCard } from "@/lib/finance";
import { duration, money, moneyCompact } from "@/lib/format";
import { CalculatorCard, Fields, Headline, NumberField, Stats } from "./ui";

const W = 600;
const H = 150;

function toPath(schedule, xMax, yMax) {
  if (schedule.length < 2 || yMax <= 0) return "";
  const stride = Math.max(1, Math.floor(schedule.length / 180));
  const pts = [];
  for (let i = 0; i < schedule.length; i += stride) pts.push([i, schedule[i]]);
  const last = schedule.length - 1;
  if (pts[pts.length - 1][0] !== last) pts.push([last, schedule[last]]);
  return pts
    .map(([x, y], i) => `${i ? "L" : "M"}${((x / xMax) * W).toFixed(2)},${(H - (y / yMax) * (H - 6)).toFixed(2)}`)
    .join(" ");
}

function PayoffChart({ plan, minimum, balance }) {
  const gid = useId();
  const xMax = Math.max(plan.schedule.length - 1, minimum.schedule.length - 1, 1);
  const planPath = toPath(plan.schedule, xMax, balance);
  const minPath = toPath(minimum.schedule, xMax, balance);
  const planEndX = ((plan.schedule.length - 1) / xMax) * W;

  return (
    <figure className="mt-5">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-[120px] w-full overflow-visible" role="img" aria-label="Balance over time: your plan versus minimum payments">
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--c1)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--c1)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((t) => (
            <line key={t} x1="0" x2={W} y1={H * t} y2={H * t} stroke="var(--line)" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1="0" x2={W} y1={H} y2={H} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
          {minPath && (
            <path d={minPath} fill="none" stroke="var(--c5)" strokeWidth="1.75" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />
          )}
          {plan.paysOff && planPath && (
            <>
              <path d={`${planPath} L${planEndX},${H} L0,${H} Z`} fill={`url(#${gid})`} />
              <path d={planPath} fill="none" stroke="var(--c1)" strokeWidth="2.25" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </>
          )}
          {!plan.paysOff && (
            <line x1="0" x2={W} y1="6" y2="6" stroke="var(--warn)" strokeWidth="2.25" vectorEffect="non-scaling-stroke" />
          )}
        </svg>
      </div>
      <figcaption className="mt-2 flex items-center justify-between text-[0.6875rem] text-muted">
        <span className="num">Today · {moneyCompact(balance)}</span>
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded bg-c1" /> Your plan
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-3 border-t-2 border-dashed border-c5" /> Minimum only
          </span>
        </span>
        <span className="num">{duration(xMax)}</span>
      </figcaption>
    </figure>
  );
}

export default function CreditCardCard({ values, onChange, onReset, isDefault, result, style }) {
  const set = (key) => (v) => onChange({ ...values, [key]: v });
  const r = result ?? calculateCreditCard(values);
  const { plan } = r;
  const quick = [
    { label: "Debt-free in 2 yr", amount: r.payoffIn24 },
    { label: "Debt-free in 3 yr", amount: r.payoffIn36 },
  ];

  return (
    <CalculatorCard
      id="credit"
      index="03 — Debt"
      title="Credit card paydown"
      description="How long a fixed monthly payment takes to clear your balance."
      onReset={onReset}
      isDefault={isDefault}
      style={style}
    >
      <Headline
        label="Time to debt-free"
        value={values.balance <= 0 ? "Done" : duration(plan.months)}
        suffix=""
        tone={plan.paysOff ? "default" : "warn"}
        note={
          plan.paysOff
            ? `Paying ${money(values.monthlyPayment)}/mo at ${values.apr}% APR — ${money(plan.totalInterest)} in total interest`
            : `${money(values.monthlyPayment)}/mo doesn't cover the ${money(plan.firstMonthInterest)} of monthly interest. Increase your payment.`
        }
      />

      <PayoffChart plan={plan} minimum={r.minimum} balance={values.balance} />

      <Fields>
        <NumberField id="credit-balance" label="Card balance" prefix="$" value={values.balance} onChange={set("balance")} max={500000} sliderMax={30000} step={100} />
        <NumberField id="credit-apr" label="APR" suffix="%" value={values.apr} onChange={set("apr")} max={40} sliderMax={36} step={0.1} />
        <NumberField
          id="credit-payment"
          label="Monthly payment"
          prefix="$"
          value={values.monthlyPayment}
          onChange={set("monthlyPayment")}
          max={500000}
          sliderMax={Math.max(1000, Math.ceil(values.balance / 6 / 50) * 50)}
          step={5}
          hint={`Issuer minimum starts near ${money(r.startingMinimum)}`}
        />
        <div className="min-w-0">
          <p className="mb-2 text-[0.8125rem] font-medium text-ink-2">Quick targets</p>
          <div className="flex gap-2">
            {quick.map((q) => (
              <button
                key={q.label}
                id={`credit-target-${q.label.match(/\d/)[0]}yr`}
                type="button"
                onClick={() => set("monthlyPayment")(Math.ceil(q.amount))}
                className="flex-1 rounded-xl bg-surface-2 px-2.5 py-1.5 text-left shadow-[inset_0_0_0_1px_var(--line)] transition-all hover:shadow-[inset_0_0_0_1px_var(--line-strong)] active:scale-[0.98]"
              >
                <span className="block text-[0.6875rem] text-muted">{q.label}</span>
                <span className="num block text-[0.8125rem] font-semibold text-ink">{money(Math.ceil(q.amount))}/mo</span>
              </button>
            ))}
          </div>
        </div>
      </Fields>

      <Stats
        items={[
          { label: "Total interest", value: money(plan.totalInterest), tone: plan.paysOff ? undefined : "warn" },
          { label: "Saved vs. min.", value: r.interestSaved != null && r.interestSaved > 0 ? money(r.interestSaved) : "—", tone: "good" },
          { label: "Min. pay takes", value: duration(r.minimum.months) },
        ]}
      />
    </CalculatorCard>
  );
}
