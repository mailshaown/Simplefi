/**
 * SimpleFi module registry & Workspace Preset Packs.
 *
 * Pure JavaScript helpers only — zero external dependencies, zero I/O.
 * Switching presets or toggling modules updates active IDs (and optional
 * insurance tab focus) without touching any user-entered calculator values.
 */

export const MODULES = [
  {
    id: "mortgage",
    code: "01",
    group: "Loans & Protection",
    title: "Mortgage Planner",
    summary: "Full monthly PITI, PMI, HOA & lifetime interest.",
  },
  {
    id: "auto",
    code: "02",
    group: "Loans & Protection",
    title: "Auto Loan",
    summary: "Monthly payment, sales tax after trade-in & total cost.",
  },
  {
    id: "credit",
    code: "03",
    group: "Loans & Protection",
    title: "Credit Card Payoff",
    summary: "Months to debt-free vs. issuer minimum payments.",
  },
  {
    id: "insurance",
    code: "04",
    group: "Loans & Protection",
    title: "Insurance Estimates",
    summary: "Auto, homeowners, renters & term-life baselines.",
  },
  {
    id: "rent",
    code: "05",
    group: "Cash Flow, Budgeting & Goals",
    title: "Rent & Move-In Cost",
    summary: "Upfront cash for first month + deposit & annual rent.",
  },
  {
    id: "expenses",
    code: "06",
    group: "Cash Flow, Budgeting & Goals",
    title: "Dynamic Daily Expense Log",
    summary: "Itemize recurring spending across any frequency.",
  },
  {
    id: "surplus",
    code: "07",
    group: "Cash Flow, Budgeting & Goals",
    title: "Income vs. Expense Surplus",
    summary: "Monthly/yearly take-home vs. expenses & net cash flow.",
  },
  {
    id: "budget",
    code: "08",
    group: "Cash Flow, Budgeting & Goals",
    title: "50/30/20 Budget Planner",
    summary: "Needs, wants & savings split from after-tax pay.",
  },
  {
    id: "emergency",
    code: "09",
    group: "Cash Flow, Budgeting & Goals",
    title: "Emergency Fund Target",
    summary: "1–12 month essential reserve & timeline to build it.",
  },
  {
    id: "savings",
    code: "10",
    group: "Cash Flow, Budgeting & Goals",
    title: "Savings Goal Tracker",
    summary: "Progress bar, % saved & projected target date.",
  },
];

export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]));

export const WORKSPACE_PRESETS = [
  {
    id: "cashflow",
    title: "Monthly Cash Flow & Essentials",
    subtitle: "Everyday paycheck & spending check-in",
    modules: ["surplus", "expenses", "budget"],
    insuranceType: null,
  },
  {
    id: "renter",
    title: "Renter & Move-In Ready",
    subtitle: "Apartment hunting & upfront cash planning",
    modules: ["rent", "insurance", "savings"],
    insuranceType: "renters",
  },
  {
    id: "homebuyer",
    title: "Homebuyer Readiness",
    subtitle: "Purchase affordability & down payment prep",
    modules: ["mortgage", "insurance", "savings"],
    insuranceType: "home",
  },
  {
    id: "debt",
    title: "Debt Payoff & Safety Net",
    subtitle: "Eliminating high-interest debt while building reserves",
    modules: ["credit", "emergency", "surplus"],
    insuranceType: null,
  },
];

export const DEFAULT_PRESET_ID = "cashflow";

/** True when two module ID arrays contain the exact same unique module IDs. */
export function sameModuleSet(a = [], b = []) {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  if (setB.size !== a.length) return false;
  return a.every((id) => setB.has(id));
}

/**
 * Classifies the current workspace selection:
 * - "empty"  when Clear All was clicked or all modules were unchecked
 * - "preset" when activeIds matches one of the four preset packs
 * - "custom" ("Custom Mix") when modules were added/removed individually
 */
export function detectPresetState(activeIds = []) {
  if (!activeIds || activeIds.length === 0) {
    return { kind: "empty", presetId: null, label: "Blank Canvas" };
  }
  const match = WORKSPACE_PRESETS.find((p) => sameModuleSet(activeIds, p.modules));
  if (match) {
    return { kind: "preset", presetId: match.id, label: match.title };
  }
  return { kind: "custom", presetId: null, label: "Custom Mix" };
}

/**
 * Applies a preset pack cleanly: returns the preset's module IDs and an
 * updated insurance state that focuses the requested insurance tab ("renters"
 * or "home") without resetting or mutating any user-entered profile numbers.
 */
export function applyPresetToWorkspace(presetId, currentInsurance) {
  const preset = WORKSPACE_PRESETS.find((p) => p.id === presetId);
  if (!preset) {
    return { activeIds: [], insurance: currentInsurance };
  }
  const nextInsurance =
    preset.insuranceType && currentInsurance
      ? { ...currentInsurance, type: preset.insuranceType }
      : currentInsurance;
  return {
    activeIds: [...preset.modules],
    insurance: nextInsurance,
  };
}

/** Adds or removes a single module ID without mutating the input array. */
export function toggleWorkspaceModule(activeIds = [], moduleId) {
  if (!MODULE_BY_ID[moduleId]) return [...activeIds];
  if (activeIds.includes(moduleId)) {
    return activeIds.filter((id) => id !== moduleId);
  }
  return [...activeIds, moduleId];
}
