import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import bank from "../lesson-review/content/cosine-assessment.mjs";

const tiers = ["beginner", "intermediate", "advanced", "professional"];
const byId = new Map(bank.questions.map(question => [question.id, question]));

test("every tested concept has two distinct scenario questions at each tier", () => {
  assert.equal(byId.size, bank.questions.length);
  assert.equal(new Set(bank.questions.map(question => question.prompt)).size, bank.questions.length);
  for (const question of bank.questions) {
    assert.ok(question.scenario && question.prompt && question.explanation?.length, question.id);
    assert.ok(tiers.includes(question.difficulty) && bank.concepts[question.concept], question.id);
  }
  for (const [id, concept] of Object.entries(bank.concepts)) {
    assert.ok(concept.title && concept.revision && concept.anchor.startsWith("#"), id);
    for (const tier of tiers) {
      const variants = bank.questions.filter(question => question.concept === id && question.difficulty === tier);
      assert.ok(variants.length >= 2, id + " needs a same-tier retake at " + tier);
    }
  }
  assert.ok(bank.design.prompt && bank.design.criteria.length && bank.design.solution.length);
});

test("scored questions have valid answers and rationales", () => {
  for (const question of bank.questions) {
    if (question.type === "number") {
      assert.ok(Number.isFinite(question.answer) && Number.isFinite(question.tolerance), question.id);
      assert.ok(question.tolerance > 0 && question.inputLabel, question.id);
      continue;
    }

    assert.ok(["single", "multiple", "boolean"].includes(question.type), question.id);
    const ids = question.options.map(option => option.id);
    assert.equal(new Set(ids).size, ids.length, question.id);
    assert.ok(question.options.every(option => option.text && option.rationale), question.id);
    if (question.type === "multiple") {
      assert.ok(Array.isArray(question.answer), question.id);
      assert.ok(question.answer.length > 1 && question.answer.length < ids.length, question.id);
      assert.equal(new Set(question.answer).size, question.answer.length, question.id);
      assert.ok(question.answer.every(id => ids.includes(id)), question.id);
    } else {
      assert.ok(ids.includes(question.answer), question.id);
      if (question.type === "boolean") assert.deepEqual(ids.sort(), ["false", "true"]);
    }
  }
});

function cosine(left, right) {
  const numerator = left.reduce((sum, value, index) => sum + value * right[index], 0);
  return numerator / (Math.hypot(...left) * Math.hypot(...right));
}

test("numeric keys agree with an independent calculation", () => {
  const expected = {
    "calc-map": cosine([3, 4], [0, 5]),
    "calc-tickets-signed": cosine([1, 2, 2], [2, -1, 2]),
    "calc-score-gap": cosine([4, -3], [3, 4]) - cosine([4, -3], [-3, 4]),
    "calc-adapter-distance": 1 - cosine([1, 2, 2], [2, 2, 1]),
    "calc-opposite-signal": cosine([0, -2], [3, 4]),
    "calc-signed-logging": cosine([1, -2, 2], [2, 3, -6]),
    "metrics-distance-cutoff": 1 - 0.82,
    "calc-compression-drift": cosine([1, 0], [24, 7]) - cosine([1, 0], [12, 9]),
    "calc-threshold-headroom": 0.75 - cosine([2, 3, 6], [3, 6, 2]),
    "metrics-squared-or-unsquared": Math.sqrt(2 - 2 * 0.82)
  };
  const numericIds = bank.questions.filter(question => question.type === "number").map(question => question.id);
  assert.deepEqual(numericIds.sort(), Object.keys(expected).sort());
  for (const [id, score] of Object.entries(expected)) {
    assert.ok(Math.abs(byId.get(id).answer - score) < 1e-12, id);
  }
});

test("Python debugging examples produce the behavior described in their feedback", context => {
  const snippets = Object.fromEntries(bank.questions.filter(question => question.code).map(question => [question.id, question.code]));
  const script = [
    "import json, math, sys",
    "snippets = json.load(sys.stdin)",
    "def run(question, function, *inputs):",
    "    scope = {}",
    "    exec(snippets[question], scope)",
    "    return scope[function](*inputs)",
    "assert math.isclose(run('validation-zip-debug', 'score', [1, 0, 9], [1, 0]), 1 / math.sqrt(82))",
    "assert run('validation-absolute-product', 'score', [1, 0], [-1, 0]) == 1",
    "assert run('validation-non-finite', 'can_index', [0.0, 0.0]) is False",
    "assert run('validation-non-finite', 'can_index', [float('nan'), 0.0]) is True",
    "assert run('validation-default-norm', 'score', [1, 2], [0, 0]) == 0",
    "assert run('validation-tiny-vector', 'vector_length', [1e-200, 0.0]) == 0",
    "assert math.hypot(1e-200, 0.0) == 1e-200",
    "assert math.isnan(run('validation-overflowing-dot', 'score', [1e200, 1e200], [1e200, 1e200]))"
  ].join("\n");
  const result = spawnSync("python3", ["-c", script], { encoding: "utf8", input: JSON.stringify(snippets) });
  if (result.error?.code === "ENOENT") {
    context.skip("Python 3 is required to execute the assessment snippets");
    return;
  }
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});
