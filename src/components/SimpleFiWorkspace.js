"use client";

import { useCallback, useMemo, useState } from "react";
import {
  BUDGET_BASELINES,
  calculate503020,
  calculateEmergencyFund,
  calculateMoveIn,
  calculateSavingsGoal,
  calculateSurplus,
  summarizeExpenses,
} from "@/lib/budget";
import {
  NATIONAL_AVERAGES,
  calculateAutoLoan,
  calculateCreditCard,
  calculateMortgage,
  estimateInsurance,
} from "@/lib/finance";
import { duration, money } from "@/lib/format";
import {
  DEFAULT_PRESET_ID,
  MODULES,
  MODULE_BY_ID,
  WORKSPACE_PRESETS,
  applyPresetToWorkspace,
  detectPresetState,
  toggleWorkspaceModule,
} from "@/lib/presets";
import AutoLoanCard from "./AutoLoanCard";
import CreditCardCard from "./CreditCardCard";
import InsuranceCard from "./InsuranceCard";
import MortgageCard from "./MortgageCard";
import Budget503020Card from "./budget/Budget503020Card";
import EmergencyFundCard from "./budget/EmergencyFundCard";
import ExpenseLogCard from "./budget/ExpenseLogCard";
import RentCard from "./budget/RentCard";
import SavingsGoalCard from "./budget/SavingsGoalCard";
import SurplusCard from "./budget/SurplusCard";
import { useBaselineState } from "./budget/kit";

const D = NATIONAL_AVERAGES;
const B = BUDGET_BASELINES;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const NAV_VIEWS = [
  { id: "hub", label: "Home Hub" },
  { id: "workspace", label: "My Workspace" },
  { id: "focus", label: "Focus Mode" },
  { id: "all", label: "All Calculators" },
];

function Logo() {
  return (
    <svg aria-hidden viewBox="0 0 28 28" className="size-7 shrink-0">
      <rect width="28" height="28" rx="8" fill="var(--ink)" />
      <rect x="7" y="14" width="3.5" height="7" rx="1.2" fill="var(--bg)" opacity="0.55" />
      <rect x="12.25" y="10" width="3.5" height="11" rx="1.2" fill="var(--bg)" opacity="0.8" />
      <rect x="17.5" y="6.5" width="3.5" height="14.5" rx="1.2" fill="var(--accent)" />
    </svg>
  );
}

function CombinedSnapshot({ items, onSelectModule }) {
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
            <span
              key={Math.round(total)}
              className="tick num text-[2.75rem] leading-none font-semibold tracking-[-0.04em] sm:text-[3.25rem]"
            >
              {money(total)}
            </span>
            <span className="text-sm font-medium text-muted">/mo</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            <span className="num font-medium text-ink-2">{money(total * 12)}</span> a year across core debt &amp; protection
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4 lg:min-w-[560px]">
          {items.map((i) => (
            <li key={i.label}>
              <button
                type="button"
                id={`snapshot-${i.target}`}
                onClick={() => onSelectModule(i.target)}
                className="group block w-full rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex items-center gap-2 text-xs text-muted transition-colors group-hover:text-ink">
                  <span className="size-2 rounded-[3px]" style={{ background: i.color }} />
                  {i.label}
                  <svg
                    aria-hidden
                    viewBox="0 0 12 12"
                    className="size-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M3 9 9 3M4.5 3H9v4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="num mt-1 block text-lg font-semibold text-ink">{money(i.value)}</span>
                <span className="num block text-[0.6875rem] text-muted">{((i.value / safeTotal) * 100).toFixed(0)}% of total</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div
        className="mt-6 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-2"
        role="img"
        aria-label="Share of monthly outlay by category"
      >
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

export default function SimpleFiWorkspace() {
  /* ---------------------------------------------------------------- */
  /* Persistent calculator state (shared across Hub, Workspace, Focus) */
  /* ---------------------------------------------------------------- */
  const [mortgage, setMortgage] = useState(D.mortgage);
  const [auto, setAuto] = useState(D.auto);
  const [card, setCard] = useState(D.creditCard);
  const [insurance, setInsurance] = useState(D.insurance);

  const rent = useBaselineState(B.rent);
  const expenses = useBaselineState(B.expenses);
  const surplus = useBaselineState(B.surplus);
  const budget = useBaselineState(B.budget);
  const emergency = useBaselineState(B.emergency);
  const savings = useBaselineState(B.savings);

  const [syncExpenses, setSyncExpenses] = useState(true);
  const [syncIncome, setSyncIncome] = useState(true);
  const [syncEssentials, setSyncEssentials] = useState(false);
  const [surplusPeriod, setSurplusPeriod] = useState("monthly");

  /* ---------------------------------------------------------------- */
  /* Navigation & Custom Dashboard Builder ("My Workspace") state     */
  /* ---------------------------------------------------------------- */
  const initialPreset = WORKSPACE_PRESETS.find((p) => p.id === DEFAULT_PRESET_ID);
  const [view, setView] = useState("workspace");
  const [activeModules, setActiveModules] = useState(() => [...initialPreset.modules]);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [focusedModule, setFocusedModule] = useState("mortgage");

  const presetState = useMemo(() => detectPresetState(activeModules), [activeModules]);

  const handleLoadPreset = useCallback((presetId) => {
    setInsurance((currIns) => {
      const { activeIds, insurance: nextIns } = applyPresetToWorkspace(presetId, currIns);
      setActiveModules(activeIds);
      return nextIns;
    });
    setView("workspace");
  }, []);

  const handleToggleModule = useCallback((moduleId) => {
    setActiveModules((curr) => toggleWorkspaceModule(curr, moduleId));
  }, []);

  const handleClearAll = useCallback(() => {
    setActiveModules([]);
  }, []);

  const openInFocus = useCallback((moduleId) => {
    setFocusedModule(moduleId);
    setView("focus");
  }, []);

  /* ---------------------------------------------------------------- */
  /* Derived live metrics (used by cards + Home Hub live readouts)    */
  /* ---------------------------------------------------------------- */
  const mortgageResult = useMemo(() => calculateMortgage(mortgage), [mortgage]);
  const autoResult = useMemo(() => calculateAutoLoan(auto), [auto]);
  const cardResult = useMemo(() => calculateCreditCard(card), [card]);
  const insuranceResult = useMemo(
    () => estimateInsurance(insurance.type, insurance[insurance.type] ?? D.insurance[insurance.type]),
    [insurance]
  );

  const loggedExpenses = useMemo(() => summarizeExpenses(expenses.values.items).total, [expenses.values.items]);
  const essentialTotal = rent.values.rent + loggedExpenses;

  const rentResult = useMemo(() => calculateMoveIn(rent.values), [rent.values]);
  const surplusResult = useMemo(
    () =>
      calculateSurplus({
        monthlyIncome: surplus.values.incomeMonthly,
        monthlyExpenses: syncExpenses ? loggedExpenses : surplus.values.manualExpenses,
      }),
    [surplus.values, syncExpenses, loggedExpenses]
  );
  const budgetResult = useMemo(
    () => calculate503020(syncIncome ? surplus.values.incomeMonthly : budget.values.income),
    [syncIncome, surplus.values.incomeMonthly, budget.values.income]
  );
  const emergencyResult = useMemo(
    () =>
      calculateEmergencyFund({
        ...emergency.values,
        essentials: syncEssentials ? essentialTotal : emergency.values.essentials,
      }),
    [emergency.values, syncEssentials, essentialTotal]
  );
  const savingsResult = useMemo(() => calculateSavingsGoal(savings.values), [savings.values]);

  const liveReadouts = useMemo(
    () => ({
      mortgage: `${money(mortgageResult.totalMonthly)}/mo`,
      auto: `${money(autoResult.monthlyPayment)}/mo`,
      credit: card.balance <= 0 ? "Paid off" : duration(cardResult.plan.months),
      insurance: `${money(insuranceResult.monthly)}/mo (${insurance.type})`,
      rent: `${money(rentResult.moveIn)} move-in`,
      expenses: `${money(loggedExpenses)}/mo`,
      surplus: `${surplusResult.monthly >= 0 ? "+" : "-"}${money(Math.abs(surplusResult.monthly))}/mo`,
      budget: `${money(budgetResult.needs)} / ${money(budgetResult.wants)} / ${money(budgetResult.savings)}`,
      emergency: `${money(emergencyResult.target)} (${emergency.values.coverageMonths} mo)`,
      savings: `${savingsResult.progress.toFixed(0)}% of ${money(savingsResult.target)}`,
    }),
    [
      mortgageResult.totalMonthly,
      autoResult.monthlyPayment,
      card.balance,
      cardResult.plan.months,
      insuranceResult.monthly,
      insurance.type,
      rentResult.moveIn,
      loggedExpenses,
      surplusResult.monthly,
      budgetResult.needs,
      budgetResult.wants,
      budgetResult.savings,
      emergencyResult.target,
      emergency.values.coverageMonths,
      savingsResult.progress,
      savingsResult.target,
    ]
  );

  const cardMonthly = card.balance > 0 ? Math.min(card.monthlyPayment, card.balance * (1 + card.apr / 1200)) : 0;
  const snapshot = [
    { label: "Mortgage", value: mortgageResult.totalMonthly, color: "var(--c1)", target: "mortgage" },
    { label: "Auto loan", value: autoResult.monthlyPayment, color: "var(--c2)", target: "auto" },
    { label: "Credit card", value: cardMonthly, color: "var(--c3)", target: "credit" },
    { label: "Insurance", value: insuranceResult.monthly, color: "var(--c4)", target: "insurance" },
  ];

  /* ---------------------------------------------------------------- */
  /* Single-source card renderer (identical props across all views)   */
  /* ---------------------------------------------------------------- */
  const renderModuleCard = (id, index = 0) => {
    const style = { animationDelay: `${Math.min(index * 55, 280)}ms` };
    switch (id) {
      case "mortgage":
        return (
          <MortgageCard
            key="mortgage"
            values={mortgage}
            onChange={setMortgage}
            onReset={() => setMortgage(D.mortgage)}
            isDefault={same(mortgage, D.mortgage)}
            result={mortgageResult}
            style={style}
          />
        );
      case "auto":
        return (
          <AutoLoanCard
            key="auto"
            values={auto}
            onChange={setAuto}
            onReset={() => setAuto(D.auto)}
            isDefault={same(auto, D.auto)}
            result={autoResult}
            style={style}
          />
        );
      case "credit":
        return (
          <CreditCardCard
            key="credit"
            values={card}
            onChange={setCard}
            onReset={() => setCard(D.creditCard)}
            isDefault={same(card, D.creditCard)}
            result={cardResult}
            style={style}
          />
        );
      case "insurance":
        return (
          <InsuranceCard
            key="insurance"
            values={insurance}
            onChange={setInsurance}
            onReset={() => setInsurance({ ...D.insurance, type: insurance.type })}
            isDefault={same({ ...insurance, type: "auto" }, D.insurance)}
            result={insuranceResult}
            style={style}
          />
        );
      case "rent":
        return (
          <RentCard
            key="rent"
            values={rent.values}
            mode={rent.mode}
            onModeChange={rent.setMode}
            onUpdate={rent.update}
            style={style}
          />
        );
      case "expenses":
        return (
          <ExpenseLogCard
            key="expenses"
            values={expenses.values}
            mode={expenses.mode}
            onModeChange={expenses.setMode}
            onUpdate={expenses.update}
            style={style}
          />
        );
      case "surplus":
        return (
          <SurplusCard
            key="surplus"
            values={surplus.values}
            mode={surplus.mode}
            onModeChange={surplus.setMode}
            onUpdate={surplus.update}
            loggedExpenses={loggedExpenses}
            syncExpenses={syncExpenses}
            onSyncExpensesChange={setSyncExpenses}
            period={surplusPeriod}
            onPeriodChange={setSurplusPeriod}
            style={style}
          />
        );
      case "budget":
        return (
          <Budget503020Card
            key="budget"
            values={budget.values}
            mode={budget.mode}
            onModeChange={budget.setMode}
            onUpdate={budget.update}
            syncedIncome={surplus.values.incomeMonthly}
            syncIncome={syncIncome}
            onSyncIncomeChange={setSyncIncome}
            style={style}
          />
        );
      case "emergency":
        return (
          <EmergencyFundCard
            key="emergency"
            values={emergency.values}
            mode={emergency.mode}
            onModeChange={emergency.setMode}
            onUpdate={emergency.update}
            syncedEssentials={essentialTotal}
            syncEssentials={syncEssentials}
            onSyncEssentialsChange={setSyncEssentials}
            style={style}
          />
        );
      case "savings":
        return (
          <SavingsGoalCard
            key="savings"
            values={savings.values}
            mode={savings.mode}
            onModeChange={savings.setMode}
            onUpdate={savings.update}
            style={style}
          />
        );
      default:
        return null;
    }
  };

  const focusIndex = Math.max(0, MODULES.findIndex((m) => m.id === focusedModule));
  const prevFocus = MODULES[(focusIndex - 1 + MODULES.length) % MODULES.length];
  const nextFocus = MODULES[(focusIndex + 1) % MODULES.length];

  return (
    <div>
      {/* -------------------------------------------------------------- */}
      {/* Top header & view navigation                                   */}
      {/* -------------------------------------------------------------- */}
      <header className="flex flex-col gap-4 border-b border-line py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            id="home-link"
            onClick={() => setView("hub")}
            className="flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="SimpleFi Home Hub"
          >
            <Logo />
            <span className="text-[1.0625rem] font-semibold tracking-[-0.02em]">SimpleFi</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-[0.6875rem] text-muted sm:hidden">
            <span className="size-1.5 rounded-full bg-accent" />
            100% client-side
          </span>
        </div>

        <nav
          aria-label="Workspace views"
          className="flex items-center gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1 shadow-[inset_0_0_0_1px_var(--line)]"
        >
          {NAV_VIEWS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                type="button"
                onClick={() => setView(item.id)}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-[0.6rem] px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-surface text-ink shadow-[0_1px_2px_hsl(165_20%_10%/0.08),0_0_0_1px_var(--line)]"
                    : "text-muted hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                {item.id === "workspace" && (
                  <span
                    className={`num inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[0.6875rem] leading-none ${
                      active ? "bg-accent text-accent-ink" : "bg-surface text-ink-2"
                    }`}
                  >
                    {activeModules.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <p className="hidden items-center gap-2 text-xs text-muted xl:flex">
          <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="7" width="10" height="7" rx="1.5" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          State persists across views — zero APIs
        </p>
      </header>

      <main className="pt-8 pb-16">
        {/* ============================================================ */}
        {/* VIEW 1: MY WORKSPACE (Custom Dashboard Builder + Presets)    */}
        {/* ============================================================ */}
        {view === "workspace" && (
          <section aria-labelledby="workspace-heading" className="space-y-6">
            <div className="rise flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">My Workspace · Custom Dashboard Builder</p>
                <h1
                  id="workspace-heading"
                  className="mt-1.5 text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-[2.25rem]"
                >
                  Build the view for the decision in front of you.
                </h1>
                <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-ink-2">
                  Load a curated scenario pack in one click or mix and match individual modules. Every number you enter stays intact when switching presets or views.
                </p>
              </div>

              {/* Active preset / Custom Mix indicator badge */}
              <div className="flex shrink-0 items-center gap-2">
                <span
                  id="workspace-active-status"
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium shadow-[inset_0_0_0_1px_var(--line)] ${
                    presetState.kind === "custom"
                      ? "bg-accent-soft text-ink"
                      : presetState.kind === "empty"
                        ? "bg-surface-2 text-muted"
                        : "bg-surface text-ink"
                  }`}
                >
                  <span
                    className={`size-2 rounded-full ${
                      presetState.kind === "empty" ? "bg-line-strong" : "bg-accent"
                    }`}
                  />
                  <span>{presetState.label}</span>
                  <span className="num text-muted">· {activeModules.length}</span>
                </span>
              </div>
            </div>

            {/* Quick-Load Preset Bar alongside + Customize Modules & Clear All */}
            <div className="card p-4 sm:p-5">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                {/* Preset Pills */}
                <div
                  role="group"
                  aria-label="Quick-Load Workspace Presets"
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="eyebrow mr-1">Presets:</span>
                  {WORKSPACE_PRESETS.map((preset) => {
                    const active = presetState.kind === "preset" && presetState.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        id={`preset-${preset.id}`}
                        type="button"
                        aria-pressed={active}
                        title={`${preset.subtitle}`}
                        onClick={() => handleLoadPreset(preset.id)}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all active:scale-[0.98] ${
                          active
                            ? "bg-ink text-bg shadow-[0_4px_14px_-4px_hsl(165_25%_10%/0.35)]"
                            : "bg-surface-2 text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:bg-surface hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--line-strong)]"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            active ? "bg-accent" : "bg-line-strong"
                          }`}
                        />
                        <span>{preset.title}</span>
                      </button>
                    );
                  })}

                  {presetState.kind === "custom" && (
                    <span
                      id="preset-pill-custom-mix"
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3.5 py-1.5 text-xs font-semibold text-ink shadow-[inset_0_0_0_1px_var(--accent)]"
                    >
                      <span className="size-1.5 rounded-full bg-accent" />
                      Custom Mix
                    </span>
                  )}
                </div>

                {/* Actions: + Customize Modules & Clear All */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    id="workspace-customize-btn"
                    type="button"
                    aria-expanded={customizerOpen}
                    onClick={() => setCustomizerOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.98] ${
                      customizerOpen
                        ? "bg-accent text-accent-ink"
                        : "bg-surface text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-surface-2"
                    }`}
                  >
                    <span>
                      {customizerOpen
                        ? "Done Customizing"
                        : presetState.kind === "custom"
                          ? "Custom Mix · + Customize Modules"
                          : "+ Customize Modules"}
                    </span>
                  </button>

                  <button
                    id="workspace-clear-btn"
                    type="button"
                    onClick={handleClearAll}
                    disabled={activeModules.length === 0}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-muted shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-warn-soft hover:text-warn disabled:pointer-events-none disabled:opacity-40"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Active Scenario Subtitle + Active Module Chips */}
              <div className="mt-3.5 flex flex-col gap-2.5 border-t border-line pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted">
                  {presetState.kind === "preset" ? (
                    <>
                      <span className="font-medium text-ink-2">
                        {WORKSPACE_PRESETS.find((p) => p.id === presetState.presetId)?.subtitle}
                      </span>
                      {" — "}
                      {presetState.presetId === "renter" && "Insurance set to Renters default. "}
                      {presetState.presetId === "homebuyer" && "Insurance set to Homeowners default. "}
                      <span>Your entered numbers persist when switching presets.</span>
                    </>
                  ) : presetState.kind === "custom" ? (
                    <span>
                      <strong className="font-medium text-ink-2">Custom Mix</strong> — {activeModules.length}{" "}
                      {activeModules.length === 1 ? "module" : "modules"} active. Pick any preset above to switch scenarios without losing data.
                    </span>
                  ) : (
                    <span>Blank canvas — select a preset pill above or open + Customize Modules.</span>
                  )}
                </p>

                {activeModules.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeModules.map((mId) => {
                      const mod = MODULE_BY_ID[mId];
                      if (!mod) return null;
                      return (
                        <span
                          key={mId}
                          className="inline-flex items-center gap-1 rounded-full bg-surface-2 py-0.5 pr-1 pl-2.5 text-[0.6875rem] text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]"
                        >
                          <button
                            type="button"
                            onClick={() => openInFocus(mId)}
                            title={`Open ${mod.title} in Focus Mode`}
                            className="hover:text-ink hover:underline"
                          >
                            {mod.title}
                          </button>
                          <button
                            id={`remove-chip-${mId}`}
                            type="button"
                            onClick={() => handleToggleModule(mId)}
                            aria-label={`Remove ${mod.title} from workspace`}
                            title="Remove from workspace"
                            className="flex size-4 items-center justify-center rounded-full text-muted transition-colors hover:bg-warn-soft hover:text-warn"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Expandable Module Picker Tray (+ Customize Modules) */}
              {customizerOpen && (
                <div
                  id="workspace-customizer-tray"
                  className="mt-4 border-t border-line pt-4"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-ink-2">
                      Add or remove calculators ({activeModules.length} of {MODULES.length} active)
                    </p>
                    <button
                      id="workspace-select-all-btn"
                      type="button"
                      onClick={() => setActiveModules(MODULES.map((m) => m.id))}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Select all 10 modules
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    {MODULES.map((m) => {
                      const selected = activeModules.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          id={`toggle-module-${m.id}`}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleToggleModule(m.id)}
                          className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-all ${
                            selected
                              ? "bg-accent-soft font-medium text-ink shadow-[inset_0_0_0_1px_var(--accent)]"
                              : "bg-surface-2/60 text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:bg-surface hover:text-ink"
                          }`}
                        >
                          <span className="min-w-0 truncate">
                            <span className="font-mono text-[0.6875rem] text-muted">{m.code}</span>{" "}
                            <span>{m.title}</span>
                          </span>
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded text-[0.6875rem] ${
                              selected ? "bg-accent text-accent-ink" : "bg-surface text-muted shadow-[inset_0_0_0_1px_var(--line)]"
                            }`}
                          >
                            {selected ? "✓" : "+"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Active Workspace Grid OR Blank Canvas Empty State */}
            {activeModules.length === 0 ? (
              <div
                id="workspace-empty-state"
                className="card rise flex flex-col items-center justify-center px-6 py-14 text-center"
              >
                <p className="eyebrow">Blank Canvas</p>
                <h2 className="mt-2 text-lg font-semibold text-ink">Your workspace is clear.</h2>
                <p className="mt-1.5 max-w-[44ch] text-sm text-muted">
                  Pick one of the scenario presets above or choose individual calculators to build your own dashboard. Any numbers you entered earlier are still saved.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    id="empty-open-customizer"
                    type="button"
                    onClick={() => setCustomizerOpen(true)}
                    className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-bg transition-opacity hover:opacity-90"
                  >
                    + Customize Modules
                  </button>
                  <button
                    id="empty-load-default"
                    type="button"
                    onClick={() => handleLoadPreset(DEFAULT_PRESET_ID)}
                    className="rounded-full bg-surface-2 px-4 py-2 text-xs font-medium text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-surface"
                  >
                    Load Monthly Cash Flow Pack
                  </button>
                </div>
              </div>
            ) : (
              <div
                id="workspace-cards-grid"
                className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${
                  activeModules.length === 3 ? "2xl:grid-cols-3" : ""
                }`}
              >
                {activeModules.map((id, idx) => renderModuleCard(id, idx))}
              </div>
            )}
          </section>
        )}

        {/* ============================================================ */}
        {/* VIEW 2: HOME HUB                                             */}
        {/* ============================================================ */}
        {view === "hub" && (
          <section aria-labelledby="hub-heading" className="space-y-10">
            <div className="rise">
              <p className="eyebrow">Home Hub</p>
              <h1
                id="hub-heading"
                className="mt-1.5 max-w-[20ch] text-[2.25rem] leading-[1.06] font-semibold tracking-[-0.035em] text-balance sm:text-5xl"
              >
                Know the number before you sign.
              </h1>
              <p className="mt-3 max-w-[58ch] text-[0.9375rem] leading-relaxed text-ink-2 sm:text-base">
                Launch a curated workspace pack for a life milestone, or open any of the 10 client-side calculators in distraction-free Focus Mode.
              </p>
            </div>

            {/* Scenario Pack Launcher */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Workspace Scenario Packs</h2>
                <button
                  type="button"
                  onClick={() => setView("workspace")}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Open My Workspace →
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
                {WORKSPACE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    id={`hub-preset-${preset.id}`}
                    type="button"
                    onClick={() => handleLoadPreset(preset.id)}
                    className="card flex flex-col justify-between p-5 text-left transition-transform hover:-translate-y-0.5"
                  >
                    <div>
                      <p className="eyebrow">{preset.modules.length} modules</p>
                      <h3 className="mt-1.5 text-[0.9375rem] font-semibold text-ink">{preset.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{preset.subtitle}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent">
                      Load in My Workspace →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* All 10 Modules Directory with live state readouts */}
            {["Loans & Protection", "Cash Flow, Budgeting & Goals"].map((groupName) => (
              <div key={groupName} className="space-y-3">
                <h2 className="text-sm font-semibold text-ink">{groupName}</h2>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  {MODULES.filter((m) => m.group === groupName).map((m) => {
                    const inWorkspace = activeModules.includes(m.id);
                    return (
                      <div key={m.id} className="card flex flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="eyebrow">{m.code}</span>
                            <span className="num rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-ink shadow-[inset_0_0_0_1px_var(--line)]">
                              {liveReadouts[m.id]}
                            </span>
                          </div>
                          <h3 className="mt-2 text-[0.9375rem] font-semibold text-ink">{m.title}</h3>
                          <p className="mt-1 text-xs leading-relaxed text-muted">{m.summary}</p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5">
                          <button
                            id={`hub-focus-${m.id}`}
                            type="button"
                            onClick={() => openInFocus(m.id)}
                            className="text-xs font-semibold text-ink hover:text-accent"
                          >
                            Focus Mode →
                          </button>
                          <button
                            id={`hub-pin-${m.id}`}
                            type="button"
                            onClick={() => handleToggleModule(m.id)}
                            className={`rounded-full px-2.5 py-1 text-[0.6875rem] font-medium transition-colors ${
                              inWorkspace
                                ? "bg-accent-soft text-ink"
                                : "bg-surface-2 text-muted hover:text-ink"
                            }`}
                          >
                            {inWorkspace ? "✓ In Workspace" : "+ Workspace"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ============================================================ */}
        {/* VIEW 3: FOCUS MODE (Single-calculator deep dive)             */}
        {/* ============================================================ */}
        {view === "focus" && (
          <section aria-labelledby="focus-heading" className="mx-auto max-w-[720px] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Focus Mode · {MODULE_BY_ID[focusedModule]?.code} of 10</p>
                <h1 id="focus-heading" className="mt-1 text-xl font-semibold tracking-[-0.02em] text-ink">
                  {MODULE_BY_ID[focusedModule]?.title}
                </h1>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="focus-prev"
                  type="button"
                  onClick={() => setFocusedModule(prevFocus.id)}
                  className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink"
                >
                  ← Prev
                </button>
                <div className="field-box relative !h-8 w-[11.5rem]">
                  <select
                    id="focus-select"
                    aria-label="Choose calculator to focus"
                    value={focusedModule}
                    onChange={(e) => setFocusedModule(e.target.value)}
                    className="pr-5 !text-xs font-medium"
                  >
                    {MODULES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.code} · {m.title}
                      </option>
                    ))}
                  </select>
                  <svg
                    aria-hidden
                    viewBox="0 0 12 12"
                    className="pointer-events-none absolute right-2.5 size-3 text-muted"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path d="M3 4.5 6 7.5 9 4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <button
                  id="focus-next"
                  type="button"
                  onClick={() => setFocusedModule(nextFocus.id)}
                  className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink"
                >
                  Next →
                </button>
              </div>
            </div>

            {renderModuleCard(focusedModule, 0)}

            <div className="flex items-center justify-between text-xs text-muted">
              <button
                type="button"
                onClick={() => setView("hub")}
                className="font-medium text-ink-2 hover:text-ink"
              >
                ← Back to Home Hub
              </button>
              <button
                id="focus-toggle-workspace"
                type="button"
                onClick={() => {
                  if (!activeModules.includes(focusedModule)) {
                    handleToggleModule(focusedModule);
                  }
                  setView("workspace");
                }}
                className="font-medium text-accent hover:underline"
              >
                {activeModules.includes(focusedModule)
                  ? "View in My Workspace →"
                  : "+ Pin & Open in My Workspace →"}
              </button>
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* VIEW 4: ALL CALCULATORS (Complete 10-card overview)          */}
        {/* ============================================================ */}
        {view === "all" && (
          <section aria-labelledby="all-heading" className="space-y-6">
            <div className="rise">
              <p className="eyebrow">Complete Suite · All 10 Calculators</p>
              <h1
                id="all-heading"
                className="mt-1.5 text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[2.25rem]"
              >
                Every obligation, budget and goal in one view.
              </h1>
            </div>

            <CombinedSnapshot items={snapshot} onSelectModule={openInFocus} />

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {["mortgage", "auto", "credit", "insurance"].map((id, i) => renderModuleCard(id, i))}
            </div>

            <div className="mt-14 border-t border-line pt-12">
              <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="eyebrow">Cash flow, budgeting &amp; savings</p>
                  <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
                    Plan what comes in and where it goes.
                  </h2>
                </div>
                <p className="max-w-[44ch] text-xs leading-relaxed text-muted">
                  Each card toggles between 2026 U.S. national averages and your own numbers without losing edits.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {["rent", "expenses", "surplus", "budget", "emergency", "savings"].map((id, i) =>
                  renderModuleCard(id, i)
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
