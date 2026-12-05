import { test } from "node:test";
import assert from "node:assert/strict";
import { NATIONAL_AVERAGES, estimateInsurance } from "./finance.js";
import {
  MODULES,
  WORKSPACE_PRESETS,
  applyPresetToWorkspace,
  detectPresetState,
  toggleWorkspaceModule,
} from "./presets.js";

test("all four logical workspace presets map to valid modules", () => {
  assert.equal(MODULES.length, 10);
  assert.equal(WORKSPACE_PRESETS.length, 4);

  const ids = Object.fromEntries(WORKSPACE_PRESETS.map((p) => [p.id, p]));
  assert.deepEqual(ids.cashflow.modules, ["surplus", "expenses", "budget"]);
  assert.deepEqual(ids.renter.modules, ["rent", "insurance", "savings"]);
  assert.equal(ids.renter.insuranceType, "renters");
  assert.deepEqual(ids.homebuyer.modules, ["mortgage", "insurance", "savings"]);
  assert.equal(ids.homebuyer.insuranceType, "home");
  assert.deepEqual(ids.debt.modules, ["credit", "emergency", "surplus"]);
});

test("detectPresetState distinguishes presets, Custom Mix, and Blank Canvas", () => {
  assert.deepEqual(detectPresetState([]), {
    kind: "empty",
    presetId: null,
    label: "Blank Canvas",
  });

  assert.deepEqual(detectPresetState(["surplus", "expenses", "budget"]), {
    kind: "preset",
    presetId: "cashflow",
    label: "Monthly Cash Flow & Essentials",
  });

  // Adding or removing a module switches label to Custom Mix
  const withExtra = toggleWorkspaceModule(["surplus", "expenses", "budget"], "auto");
  assert.deepEqual(detectPresetState(withExtra), {
    kind: "custom",
    presetId: null,
    label: "Custom Mix",
  });

  const withRemoved = toggleWorkspaceModule(["surplus", "expenses", "budget"], "budget");
  assert.deepEqual(detectPresetState(withRemoved), {
    kind: "custom",
    presetId: null,
    label: "Custom Mix",
  });
});

test("applyPresetToWorkspace switches insurance tab without wiping entered values", () => {
  const editedInsurance = {
    ...NATIONAL_AVERAGES.insurance,
    type: "auto",
    renters: { property: 75000, deductible: 1000, liability: 300000 },
    home: { dwelling: 620000, deductible: 2500, risk: "high" },
  };

  const renterApplied = applyPresetToWorkspace("renter", editedInsurance);
  assert.deepEqual(renterApplied.activeIds, ["rent", "insurance", "savings"]);
  assert.equal(renterApplied.insurance.type, "renters");
  assert.equal(renterApplied.insurance.renters.property, 75000);
  assert.equal(renterApplied.insurance.home.dwelling, 620000);

  const buyerApplied = applyPresetToWorkspace("homebuyer", renterApplied.insurance);
  assert.deepEqual(buyerApplied.activeIds, ["mortgage", "insurance", "savings"]);
  assert.equal(buyerApplied.insurance.type, "home");
  assert.equal(buyerApplied.insurance.renters.property, 75000);
  assert.equal(buyerApplied.insurance.home.dwelling, 620000);

  // Renters estimator produces expected baseline ($180/yr, $15/mo)
  const baseRenters = estimateInsurance("renters", NATIONAL_AVERAGES.insurance.renters);
  assert.equal(baseRenters.annual, 180);
  assert.equal(baseRenters.monthly, 15);
});
