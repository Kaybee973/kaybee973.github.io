import assert from "node:assert/strict";
import { test } from "node:test";
import { phase01 } from "../curriculum/content/phase-01.mjs";
import { roadmap } from "../curriculum/content/roadmap.mjs";
import { phase01Bank as bank, phase01Scopes as scopes } from "../curriculum/content/phase-01-assessment.mjs";
import { conceptEvidence, gradeAssessment, hasAnswer, questionCount, score, selectQuestions, statusFor } from "../curriculum/assessment.mjs";

const [framing, , , models] = scopes;
const phase = scopes.at(-1);
const metadata = (scope, number = 1, kind = "full") => ({
  id: `attempt-${number}`, submittedAt: number, scope: scope.id, kind, bankVersion: bank.version
});
const grade = (questions, data, changes = {}) => gradeAssessment(questions,
  Object.fromEntries(questions.map((question) => [question.id, changes[question.id] ?? question.answer])), data);

test("published lesson, concept and variant IDs resolve to unique content and revision sections", () => {
  assert.equal(roadmap.length, 17);
  assert.equal(roadmap[0].title, phase01.title);
  assert.deepEqual(scopes.map((scope) => scope.id), [...phase01.lessons.map((lesson) => lesson.id), phase01.id]);
  const seen = new Set();
  const types = new Set();
  const prompts = new Set();
  for (const question of bank.questions) {
    assert.equal(seen.has(question.id), false, question.id);
    seen.add(question.id);
    assert.ok(!prompts.has(question.prompt + (question.code ?? "")), question.id);
    prompts.add(question.prompt + (question.code ?? ""));
    types.add(question.type);
    const { topic, anchor } = question.revision;
    const lesson = phase01.lessons.find((entry) => entry.id === topic);
    assert.ok(lesson && lesson.html.includes(`id="${anchor}"`), question.id);
    assert.equal(question.topic, topic);
    assert.equal(bank.concepts[question.concept].topic, topic);
    assert.ok(["beginner", "intermediate", "advanced", "professional"].includes(question.difficulty));
    assert.ok(question.explanation);
    assert.ok(hasAnswer(question, question.answer), question.id);
    if (question.type !== "number") {
      assert.equal(new Set(question.options.map(({ id }) => id)).size, question.options.length);
      assert.ok(question.options.every(({ rationale }) => rationale.trim()));
    }
  }
  assert.deepEqual([...types].sort(), ["boolean", "multiple", "number", "single"]);
  assert.ok(bank.questions.some((question) => question.scenarioType === "debugging"));
  assert.ok(bank.questions.some((question) => question.scenarioType === "design"));
});

test("two complete rounds and one targeted phase reassessment have fresh application questions", () => {
  assert.deepEqual(scopes.map(questionCount), [14, 10, 10, 10, 14, 30]);
  const attempts = [];
  const used = new Set();
  for (const scope of [...scopes, ...scopes]) {
    const { questions, unavailable } = selectQuestions(bank, scope, attempts, "full");
    assert.equal(questions.length, questionCount(scope));
    assert.equal(unavailable.length, 0);
    assert.ok(questions.filter(({ applied }) => applied).length >= questions.length * 0.8);
    for (const { id } of questions) {
      assert.ok(!used.has(id), id);
      used.add(id);
    }
    attempts.push(grade(questions, metadata(scope, attempts.length + 1)));
  }
  const final = attempts.at(-1);
  const missed = { ...final, items: final.items.map((item) => ({ ...item, correct: false })) };
  const history = [...attempts.slice(0, -1), missed];
  const retry = selectQuestions(bank, phase, history, "revision");
  assert.equal(retry.questions.length, 30);
  assert.deepEqual(retry.unavailable, []);
  assert.ok(retry.questions.every(({ id }) => !used.has(id)));
  const exhausted = selectQuestions(bank, framing, history.concat(grade(retry.questions, metadata(phase, 13, "revision"))), "full");
  assert.equal(exhausted.questions.length, 0);
  assert.ok(exhausted.unavailable.includes("ai-families"));
});

test("mixed responses keep misses visible and a fresh reassessment can restore mastery", () => {
  const questions = selectQuestions(bank, models, [], "full").questions;
  const first = questions.find(({ type }) => type === "number");
  const initial = grade(questions, metadata(models), { [first.id]: -100 });
  assert.deepEqual(score(initial), { correct: 9, total: 10, percentage: 90 });
  assert.equal(conceptEvidence([initial]).get(first.concept).correct, false);
  assert.equal(statusFor(models, { completed: true }, [initial]), "Needs revision");
  const retry = selectQuestions(bank, models, [initial], "revision").questions;
  assert.equal(retry.length, 1);
  assert.equal(retry[0].concept, first.concept);
  assert.ok(questions.every(({ id }) => id !== retry[0].id));
  const corrected = grade(retry, metadata(models, 2, "revision"));
  assert.equal(conceptEvidence([initial, corrected]).get(first.concept).improved, true);
  assert.equal(statusFor(models, { completed: true }, [initial, corrected]), "Mastered");
  assert.equal(statusFor(models, { started: true }, [initial, corrected]), "Assessment attempted");
  assert.equal(statusFor(models, { completed: true }, []), "Lesson completed");
  assert.equal(statusFor(models, { started: true }, []), "In progress");
  assert.equal(statusFor(models, {}, []), "Not started");
  assert.equal(initial.items.find(({ questionId }) => questionId === first.id).response, -100);
});

test("targeted reassessment favours an unseen item on the specific revision section", () => {
  const responsible = scopes.find((entry) => entry.id === "ai-evaluation-and-oversight");
  const missed = bank.questions.find((question) => question.id === "ai01-hallucination-evidence-new-product");
  const original = grade([missed], metadata(responsible), { [missed.id]: missed.options.find(({ id }) => id !== missed.answer).id });
  const { questions } = selectQuestions(bank, responsible, [original], "revision");
  assert.equal(questions.length, 1);
  assert.equal(questions[0].concept, missed.concept);
  assert.equal(questions[0].revision.anchor, "model-uncertainty");
  assert.notEqual(questions[0].id, missed.id);
});

test("scoring validates numeric tolerance, zero and exact multiple answers", () => {
  const numeric = { ...bank.questions.find(({ type }) => type === "number"), answer: 0, tolerance: 0.01 };
  const multiple = bank.questions.find(({ type }) => type === "multiple");
  assert.equal(score(grade([numeric], metadata(models), { [numeric.id]: -0.01 })).correct, 1);
  assert.equal(score(grade([numeric], metadata(models), { [numeric.id]: 0.010001 })).correct, 0);
  assert.equal(score(grade([numeric], metadata(models))).correct, 1);
  assert.equal(hasAnswer(numeric, NaN), false);
  assert.equal(hasAnswer(numeric, "0"), false);
  assert.equal(hasAnswer(multiple, []), false);
  assert.throws(() => gradeAssessment([multiple], {}, metadata(framing)), TypeError);
  assert.equal(score(grade([multiple], metadata(framing), { [multiple.id]: [...multiple.answer].reverse() })).correct, 1);
  assert.equal(score(grade([multiple], metadata(framing), { [multiple.id]: [multiple.answer[0]] })).correct, 0);
  const item = grade([multiple], metadata(framing)).items[0];
  assert.ok(item.options.every(({ rationale }) => rationale));
  assert.ok(item.explanation[0]);
});

test("computed question keys agree with independently checked results", () => {
  const expected = {
    "threshold-arithmetic-cutoff-08": 2, "threshold-arithmetic-cutoff-06": 4,
    "threshold-arithmetic-cutoff-09": 2, "threshold-arithmetic-cutoff-07": 4,
    "threshold-arithmetic-cutoff-05": 2, "threshold-arithmetic-cutoff-04": 5,
    "error-accounting-evening": 0, "error-accounting-weekend": 4, "error-accounting-early": 8,
    "error-accounting-launch": 5, "error-accounting-holiday": 5, "error-accounting-daytime": 6,
    "review-budget-slots": 5, "review-budget-shared": 3, "monitoring-slices-denominator": 20,
    "evaluation-code-summation": 50
  };
  for (const [id, expectedAnswer] of Object.entries(expected)) {
    assert.equal(bank.questions.find((question) => question.id === "ai01-" + id)?.answer, expectedAnswer, id);
  }
});

test("extended numeric variants agree with independent calculations from their rendered prompts", () => {
  const family = (prefix) => bank.questions.filter(({ id }) => id.startsWith(`ai01-${prefix}`));
  for (const { id, prompt, answer } of family("threshold-arithmetic-audit-")) {
    const [cutoff, ...scores] = prompt.match(/0\.\d{2}/g);
    const eligible = scores.length - scores.filter((score) => score < cutoff).length;
    assert.equal(answer, eligible, id);
  }
  for (const { id, prompt, answer } of family("error-accounting-shift-replay-")) {
    const [actual, flagged, caught] = prompt.match(/\d+/g).map(Number);
    assert.equal(answer, (prompt.includes("urgent tickets did it miss") ? actual : flagged) - caught, id);
  }
  for (const { id, prompt, answer } of family("evaluation-code-denominator-")) {
    const [caught, falseAlarms, missed] = prompt.match(/\d+/g).map(Number);
    assert.equal(answer, caught + (prompt.includes("actually urgent") ? missed : falseAlarms), id);
  }
});
