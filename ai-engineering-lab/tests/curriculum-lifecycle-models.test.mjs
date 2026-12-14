import assert from "node:assert/strict";
import { test } from "node:test";
import { phase01Bank as bank } from "../curriculum/content/phase-01-assessment.mjs";

const numericKeys = {
  "data-preparation-median": 4,
  "data-preparation-replay-coverage": 23,
  "generalisation-wide-gap": 25,
  "linear-parameters-single-checks": 9,
  "linear-parameters-new-intake": 17,
  "linear-parameters-fixed-overhead": 6,
  "linear-parameters-less-busy": 7,
  "linear-parameters-fractional-minutes": 3.5,
  "linear-parameters-busy-shift": 7,
  "linear-parameters-short-check": 4,
  "linear-parameters-late-shift": 11,
  "learning-update-residual-balance": 2,
  "learning-update-residual-no-cancel": 2.5,
  "learning-update-residual-order": 2.25,
  "learning-update-residual-no-mistakes": 0,
  "learning-update-step-rise": 3.375,
  "learning-update-step-fall": 5.75,
  "learning-update-step-bias": 1.5,
  "learning-update-step-negative": -0.75,
  "learning-update-step-single-hit": 5.75,
  "learning-update-step-exact": 13,
  "learning-update-step-small": 2.5625,
  "learning-update-step-mixed": 4,
  "learning-update-step-lower-weight": -2
};

test("lifecycle and model calculations have independently verified exact keys and worked feedback", () => {
  const concepts = new Set(["data-preparation", "generalisation", "linear-parameters", "learning-update"]);
  const items = bank.questions.filter((item) => concepts.has(item.concept) && item.type === "number");
  assert.equal(items.length, Object.keys(numericKeys).length);
  for (const item of items) {
    const key = item.id.replace(/^ai01-/, "");
    assert.equal(item.answer, numericKeys[key], item.id);
    assert.equal(item.tolerance, 0, item.id);
    assert.ok(item.hint && item.explanation);
  }
});
