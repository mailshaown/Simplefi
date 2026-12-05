"use client";

import { useId, useState } from "react";

/* ------------------------------------------------------------------ */
/* Card shell                                                          */
/* ------------------------------------------------------------------ */

export function CalculatorCard({ id, index, title, description, onReset, isDefault, children, style }) {
  return (
    <article
      id={id}
      aria-labelledby={`${id}-title`}
      className="card rise @container flex flex-col p-5 sm:p-7"
      style={style}
    >
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">{index}</p>
          <h2 id={`${id}-title`} className="mt-1.5 text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
        </div>
        <ResetButton id={`${id}-reset`} onClick={onReset} disabled={isDefault} />
      </header>
      {children}
    </article>
  );
}

function ResetButton({ id, onClick, disabled }) {
  return (
    <button
      id={id}
      type="button"
      onClick={onClick}
      disabled={disabled}
      title="Reset to national averages"
      className="group inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] transition-all hover:bg-surface-2 hover:text-ink active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        className="size-3.5 transition-transform duration-500 group-hover:-rotate-180"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9" />
        <path d="M2.5 2.5v2.6h2.6" />
      </svg>
      <span>{disabled ? "US averages" : "Reset"}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Headline result                                                     */
/* ------------------------------------------------------------------ */

export function Headline({ label, value, suffix = "/mo", tone = "default", note }) {
  return (
    <div className="mt-6">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span
          key={value}
          className={`tick num text-[2.5rem] leading-none font-semibold tracking-[-0.035em] sm:text-[2.75rem] ${
            tone === "warn" ? "text-warn" : "text-ink"
          }`}
        >
          {value}
        </span>
        {suffix && <span className="text-sm font-medium text-muted">{suffix}</span>}
      </p>
      {note && <p className="mt-2 text-xs leading-relaxed text-muted">{note}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stacked breakdown bar + legend                                      */
/* ------------------------------------------------------------------ */

export function Breakdown({ segments, format }) {
  const visible = segments.filter((s) => s.value > 0);
  const total = visible.reduce((acc, s) => acc + s.value, 0) || 1;
  return (
    <div className="mt-5">
      <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-surface-2" role="img" aria-label="Payment breakdown">
        {visible.map((s) => (
          <div
            key={s.label}
            className="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-500 ease-out"
            style={{ width: `${(s.value / total) * 100}%`, minWidth: 4, background: s.color }}
          />
        ))}
      </div>
      <ul className="mt-3.5 grid grid-cols-1 gap-x-6 gap-y-2 @sm:grid-cols-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between gap-2 text-[0.8125rem]">
            <span className="flex min-w-0 items-center gap-2 text-ink-2">
              <span className="size-2 shrink-0 rounded-[3px]" style={{ background: s.color }} />
              <span className="truncate">{s.label}</span>
            </span>
            <span className="num font-medium text-ink">{format(s.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stats footer                                                        */
/* ------------------------------------------------------------------ */

export function Stats({ items }) {
  return (
    <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-line pt-5">
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="truncate text-[0.6875rem] font-medium tracking-wide text-muted uppercase">{item.label}</dt>
          <dd className={`num mt-1 truncate text-[0.9375rem] font-semibold ${item.tone === "good" ? "text-accent" : item.tone === "warn" ? "text-warn" : "text-ink"}`}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

export function Fields({ children }) {
  return <div className="my-6 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-line pt-6 sm:grid-cols-2">{children}</div>;
}

/**
 * Number input paired with a range slider. Keeps a local text buffer so
 * users can clear the field and type freely without it snapping to 0.
 */
export function NumberField({ id, label, value, onChange, min = 0, max, step = 1, sliderMax, prefix, suffix, hint }) {
  const [text, setText] = useState(String(value));
  const [prev, setPrev] = useState(value);

  // Sync when the value changes from outside (slider, reset).
  if (value !== prev) {
    setPrev(value);
    if (Number(text) !== value) setText(String(value));
  }

  const commit = (raw) => {
    setText(raw);
    if (raw === "" || raw === "-") return;
    const n = Number(raw);
    if (Number.isFinite(n)) {
      const bounded = Math.max(min, max != null ? Math.min(n, max) : n);
      setPrev(bounded);
      onChange(bounded);
    }
  };

  const top = sliderMax ?? max ?? 100;
  const fill = Math.min(100, Math.max(0, ((value - min) / (top - min)) * 100));

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-[0.8125rem] font-medium text-ink-2">
          {label}
        </label>
        <div className="field-box w-[8.25rem] shrink-0">
          {prefix && <span className="text-sm text-muted">{prefix}</span>}
          <input
            id={id}
            type="number"
            inputMode="decimal"
            value={text}
            min={min}
            max={max}
            step={step}
            onChange={(e) => commit(e.target.value)}
            onBlur={() => setText(String(value))}
            className="text-right"
          />
          {suffix && <span className="text-sm text-muted">{suffix}</span>}
        </div>
      </div>
      <input
        id={`${id}-slider`}
        type="range"
        aria-label={`${label} slider`}
        className="slider mt-2"
        min={min}
        max={top}
        step={step}
        value={Math.min(value, top)}
        style={{ "--fill": `${fill}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {hint && <p className="mt-0.5 text-[0.75rem] text-muted">{hint}</p>}
    </div>
  );
}

export function SelectField({ id, label, value, onChange, options }) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3">
      <label htmlFor={id} className="text-[0.8125rem] font-medium text-ink-2">
        {label}
      </label>
      <div className="field-box relative w-[8.25rem] shrink-0">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="pr-4">
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-2.5 size-3 text-muted" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export function Segmented({ id, label, value, onChange, options, size = "md" }) {
  const groupId = useId();
  return (
    <div
      id={id}
      role="radiogroup"
      aria-label={label}
      className={`relative inline-flex w-full rounded-xl bg-surface-2 p-1 shadow-[inset_0_0_0_1px_var(--line)] ${size === "sm" ? "text-xs" : "text-[0.8125rem]"}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            id={`${id}-${o.value}`}
            type="button"
            role="radio"
            aria-checked={active}
            name={groupId}
            onClick={() => onChange(o.value)}
            className={`flex-1 rounded-[0.6rem] px-2.5 py-1.5 font-medium transition-all duration-200 ${
              active
                ? "bg-surface text-ink shadow-[0_1px_2px_hsl(165_20%_10%/0.08),0_0_0_1px_var(--line)]"
                : "text-muted hover:text-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
