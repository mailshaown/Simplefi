"use client";

import { useState } from "react";
import { FREQUENCIES, GAS_BASELINE, addExpense, removeExpense, summarizeExpenses, toMonthly, updateExpense } from "@/lib/budget";
import { money } from "@/lib/format";
import { Breakdown, Headline, Stats } from "../ui";
import { BudgetCard } from "./kit";

const PALETTE = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)"];

function ExpenseRow({ item, color, onChange, onRemove }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-surface-2/60 p-2.5 shadow-[inset_0_0_0_1px_var(--line)] @md:grid-cols-[minmax(0,1fr)_5.75rem_6.25rem_auto] @md:p-2">
      <span className="flex min-w-0 items-center gap-2 pl-1">
        <span className="size-2 shrink-0 rounded-[3px]" style={{ background: color }} />
        <input
          id={`expense-name-${item.id}`}
          aria-label="Expense name"
          type="text"
          value={item.name}
          maxLength={32}
          onChange={(e) => onChange({ name: e.target.value })}
          className="w-full min-w-0 bg-transparent text-[0.8125rem] font-medium text-ink outline-none focus:underline"
        />
      </span>
      <button
        id={`expense-remove-${item.id}`}
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${item.name}`}
        title="Remove item"
        className="flex size-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-warn-soft hover:text-warn @md:order-last"
      >
        <svg aria-hidden viewBox="0 0 14 14" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
        </svg>
      </button>
      <div className="col-span-2 grid grid-cols-2 gap-2 @md:contents">
        <span className="field-box !h-8 !bg-surface">
          <span className="text-xs text-muted">$</span>
          <input
            id={`expense-amount-${item.id}`}
            aria-label={`${item.name} amount`}
            type="number"
            inputMode="decimal"
            min={0}
            step={1}
            value={item.amount}
            onChange={(e) => onChange({ amount: Math.max(0, Number(e.target.value) || 0) })}
            className="text-right !text-[0.8125rem]"
          />
        </span>
        <span className="field-box relative !h-8 !bg-surface">
          <select
            id={`expense-freq-${item.id}`}
            aria-label={`${item.name} frequency`}
            value={item.frequency}
            onChange={(e) => onChange({ frequency: e.target.value })}
            className="pr-3 !text-[0.75rem]"
          >
            {Object.entries(FREQUENCIES).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-2 size-2.5 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </li>
  );
}

export default function ExpenseLogCard({ values, mode, onModeChange, onUpdate, style }) {
  const [draft, setDraft] = useState({ name: "", amount: "", frequency: "monthly" });
  const summary = summarizeExpenses(values.items);

  const submit = (e) => {
    e.preventDefault();
    const name = draft.name.trim();
    const amount = Number(draft.amount);
    if (!name || !Number.isFinite(amount) || amount <= 0) return;
    onUpdate((curr) => {
      const maxNum = curr.items.reduce((acc, item) => {
        const m = /^custom-(\d+)$/.exec(item.id);
        return m ? Math.max(acc, Number(m[1])) : acc;
      }, 0);
      const item = { id: `custom-${maxNum + 1}`, name, amount, frequency: draft.frequency };
      return { items: addExpense(curr.items, item) };
    });
    setDraft({ name: "", amount: "", frequency: draft.frequency });
  };

  const top = summary.rows.reduce((best, r) => (!best || r.monthly > best.monthly ? r : best), null);
  const segments = summary.rows.map((r, i) => ({
    label: r.frequency === "monthly" ? r.name : `${r.name} (${FREQUENCIES[r.frequency]?.label.toLowerCase()})`,
    value: r.monthly,
    color: PALETTE[i % PALETTE.length],
  }));

  return (
    <BudgetCard
      id="expenses"
      index="06 — Everyday spending"
      title="Daily expense log"
      description="Itemize recurring costs at any frequency and see the monthly total."
      mode={mode}
      onModeChange={onModeChange}
      style={style}
    >
      <Headline
        label="Combined monthly expenses"
        value={money(summary.total)}
        note={`Gas baseline assumes ~${GAS_BASELINE.gallonsPerMonth} gal/mo at $${GAS_BASELINE.pricePerGallon.toFixed(2)}/gal`}
      />

      {segments.length > 0 && <Breakdown format={money} segments={segments} />}

      <div className="my-6 space-y-3 border-t border-line pt-6">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>Line items ({summary.rows.length})</span>
          <span className="num">Monthly equiv.</span>
        </div>

        {summary.rows.length === 0 ? (
          <p className="rounded-xl bg-surface-2 px-4 py-5 text-center text-xs text-muted">
            No items yet — add one below or switch back to <span className="font-medium text-ink-2">US avg</span>.
          </p>
        ) : (
          <ul className="space-y-2">
            {summary.rows.map((item, i) => (
              <ExpenseRow
                key={item.id}
                item={item}
                color={PALETTE[i % PALETTE.length]}
                onChange={(patch) => onUpdate((curr) => ({ items: updateExpense(curr.items, item.id, patch) }))}
                onRemove={() => onUpdate((curr) => ({ items: removeExpense(curr.items, item.id) }))}
              />
            ))}
          </ul>
        )}

        <form onSubmit={submit} className="grid grid-cols-1 gap-2 pt-2 @md:grid-cols-[minmax(0,1fr)_6.25rem_6.75rem_auto]">
          <div className="field-box">
            <input
              id="expense-new-name"
              type="text"
              placeholder="Add item (e.g. Coffee, Childcare)"
              maxLength={32}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 @md:contents">
            <div className="field-box">
              <span className="text-xs text-muted">$</span>
              <input
                id="expense-new-amount"
                aria-label="New expense amount"
                type="number"
                inputMode="decimal"
                placeholder="0"
                min={0}
                step="any"
                value={draft.amount}
                onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                className="text-right"
              />
            </div>
            <div className="field-box relative">
              <select
                id="expense-new-freq"
                aria-label="New expense frequency"
                value={draft.frequency}
                onChange={(e) => setDraft({ ...draft, frequency: e.target.value })}
                className="pr-4 !text-xs"
              >
                {Object.entries(FREQUENCIES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
              <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-2.5 size-3 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
          <button
            id="expense-add"
            type="submit"
            className="inline-flex h-[2.125rem] items-center justify-center gap-1 rounded-[0.625rem] bg-ink px-3.5 text-xs font-medium text-bg transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            + Add
            {draft.amount > 0 && draft.frequency !== "monthly" && (
              <span className="num opacity-75">({money(toMonthly(draft.amount, draft.frequency))}/mo)</span>
            )}
          </button>
        </form>
      </div>

      <Stats
        items={[
          { label: "Annual total", value: money(summary.annual) },
          { label: "Daily pace", value: `${money(summary.total / (365 / 12))}/day` },
          { label: "Largest item", value: top ? top.name : "—" },
        ]}
      />
    </BudgetCard>
  );
}
