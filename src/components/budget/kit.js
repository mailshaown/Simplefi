"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Segmented } from "../ui";

/* ------------------------------------------------------------------ */
/* State: national-average baseline vs. custom inputs                  */
/* ------------------------------------------------------------------ */

/**
 * Holds a card's inputs in two layers: the fixed baseline and the user's
 * custom values. Editing anything while viewing the baseline seeds custom
 * values from the baseline and switches to Custom; toggling back to
 * "US avg" never discards the user's custom values.
 */
export function useBaselineState(baseline) {
  const [mode, setMode] = useState("average");
  const [custom, setCustom] = useState(baseline);
  const values = mode === "average" ? baseline : custom;

  const update = useCallback(
    (patch) => {
      const base = mode === "average" ? baseline : custom;
      setCustom({ ...base, ...(typeof patch === "function" ? patch(base) : patch) });
      setMode("custom");
    },
    [mode, baseline, custom]
  );

  return { mode, setMode, values, update };
}

/* ------------------------------------------------------------------ */
/* Client-only current month (avoids reading Date during prerender)    */
/* ------------------------------------------------------------------ */

const noopSubscribe = () => () => {};
const getMonthKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}`;
};

/** Returns { year, month } on the client and null during server render. */
export function useCurrentMonth() {
  const key = useSyncExternalStore(noopSubscribe, getMonthKey, () => null);
  if (!key) return null;
  const [year, month] = key.split("-").map(Number);
  return { year, month };
}

/* ------------------------------------------------------------------ */
/* Card shell with the US avg / Custom toggle                          */
/* ------------------------------------------------------------------ */

export function BudgetCard({ id, index, title, description, mode, onModeChange, children, style }) {
  return (
    <article id={id} aria-labelledby={`${id}-title`} className="card rise @container flex flex-col p-5 sm:p-7" style={style}>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">{index}</p>
          <h3 id={`${id}-title`} className="mt-1.5 text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink">
            {title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
        </div>
        <div className="w-[9.25rem] shrink-0" title="Switch between 2026 U.S. national averages and your own numbers">
          <Segmented
            id={`${id}-mode`}
            label={`${title} values`}
            size="sm"
            value={mode}
            onChange={onModeChange}
            options={[
              { value: "average", label: "US avg" },
              { value: "custom", label: "Custom" },
            ]}
          />
        </div>
      </header>
      {children}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Small controls                                                      */
/* ------------------------------------------------------------------ */

export function Switch({ id, label, checked, onChange, hint }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-[0.8125rem] font-medium text-ink-2">
          {label}
        </label>
        {hint && <span className="block text-[0.75rem] text-muted">{hint}</span>}
      </span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface focus-visible:outline-none ${
          checked ? "bg-accent" : "bg-line-strong"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-surface shadow-[0_1px_3px_hsl(165_30%_10%/0.25)] transition-transform duration-200 ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </button>
    </div>
  );
}

/** Read-only value shown in place of an input when it's synced from another card. */
export function SyncedValue({ id, label, value, source }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <span className="text-[0.8125rem] font-medium text-ink-2">{label}</span>
      <span
        id={id}
        className="flex h-[2.125rem] w-[8.25rem] shrink-0 items-center justify-end gap-1.5 rounded-[0.625rem] bg-accent-soft px-2.5 text-sm"
        title={`Synced from ${source}`}
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-3 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.5 9.5a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.6.6" />
          <path d="M9.5 6.5a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l.6-.6" />
        </svg>
        <span className="num truncate font-medium text-ink">{value}</span>
      </span>
    </div>
  );
}

export function TextField({ id, label, value, onChange, placeholder, maxLength = 40 }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <label htmlFor={id} className="shrink-0 text-[0.8125rem] font-medium text-ink-2">
        {label}
      </label>
      <div className="field-box w-full max-w-[14rem]">
        <input id={id} type="text" value={value} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} className="text-right" />
      </div>
    </div>
  );
}

export function ProgressBar({ value, label, milestones = [25, 50, 75], tall = false }) {
  const pct = Math.min(Math.max(value, 0), 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`relative w-full overflow-hidden rounded-full bg-surface-2 shadow-[inset_0_0_0_1px_var(--line)] ${tall ? "h-3" : "h-2"}`}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{
          width: `${pct}%`,
          minWidth: pct > 0 ? 6 : 0,
          background: "linear-gradient(90deg, var(--c2), var(--c1))",
        }}
      />
      {milestones.map((m) => (
        <span key={m} aria-hidden className="absolute top-0 h-full w-px bg-surface/70" style={{ left: `${m}%` }} />
      ))}
    </div>
  );
}

/** Label + full-width control (for segmented controls inside a Fields grid). */
export function Labeled({ label, children, wide = false }) {
  return (
    <div className={`min-w-0 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="mb-2 text-[0.8125rem] font-medium text-ink-2">{label}</p>
      {children}
    </div>
  );
}
