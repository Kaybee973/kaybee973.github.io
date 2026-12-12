import assert from "node:assert/strict";
import { test } from "node:test";
import bank from "../lesson-review/content/cosine-assessment.mjs";
import {
  checkAnswer, conceptResults, gradeAssessment, learningStatus, score, selectQuestions, tiers
} from "../lesson-review/assessment.mjs";
import { createProgress, progressPrefix } from "../lesson-review/progress.mjs";

const conceptIds = Object.keys(bank.concepts);

function grade(questions, index, tier, { missed = [], kind = "full" } = {}) {
  const answers = Object.fromEntries(questions.filter((question) => !missed.includes(question.concept))
    .map((question) => [question.id, question.answer]));
  return gradeAssessment(questions, answers, {
    id: String(index), submittedAt: index, tier, kind
  });
}

function fakeStorage(entries = []) {
  const data = new Map(entries);
  return {
    get length() { return data.size; },
    key(index) { return Array.from(data.keys())[index] ?? null; },
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) { data.set(key, value); }
  };
}

test("fresh full assessments cover all concepts and stop when the bank is exhausted", () => {
  const used = new Set();
  const history = [];
  for (const tier of tiers) {
    for (let round = 0; round < 2; round += 1) {
      const questions = selectQuestions(bank, history, tier);
      assert.deepEqual(questions.map((item) => item.concept), conceptIds);
      assert.ok(questions.every((item) => item.difficulty === tier && !used.has(item.id)));
      for (const item of questions) used.add(item.id);
      history.push(grade(questions, history.length + 1, tier));
    }
    assert.deepEqual(selectQuestions(bank, history, tier), []);
  }
  assert.equal(used.size, bank.questions.length);
});

test("targeted revision uses only fresh items for weak concepts and tracks improvement", () => {
  const tier = "beginner";
  const missed = [conceptIds[2], conceptIds[4]];
  const questions = selectQuestions(bank, [], tier);
  const attempt = grade(questions, 1, tier, { missed });
  assert.deepEqual(score(attempt), { correct: 4, total: 6, percentage: 67 });

  const revision = selectQuestions(bank, [attempt], tier, "revision");
  assert.deepEqual(revision.map((item) => item.concept), missed);
  assert.ok(revision.every((item) => !questions.some((first) => first.id === item.id)));
  const second = grade(revision, 2, tier, { kind: "revision", missed: [missed[1]] });
  assert.deepEqual(conceptResults([second, attempt]).get(missed[0]), { correct: true, improved: true });
  const followUp = selectQuestions(bank, [attempt, second], tier, "revision");
  assert.equal(followUp.length, 1);
  assert.equal(followUp[0].concept, missed[1]);
  assert.equal(followUp[0].difficulty, "intermediate");
});

test("numeric answers include zero, exact tolerance boundaries, and negative results", () => {
  const numeric = { type: "number", answer: -0.5, tolerance: 0.001 };
  assert.equal(checkAnswer(numeric, -0.501), true);
  assert.equal(checkAnswer(numeric, -0.4989), false);
  assert.equal(checkAnswer(numeric, NaN), false);
  assert.equal(checkAnswer({ ...numeric, answer: 0 }, 0), true);
  assert.equal(checkAnswer({ ...numeric, answer: 0 }, null), false);
  assert.equal(checkAnswer(numeric, "-0.5"), false);
});

test("multiple-answer grading requires the full set and a boolean false is a valid response", () => {
  const multi = { type: "multiple", answer: ["a", "b"] };
  assert.equal(checkAnswer(multi, ["b", "a"]), true);
  assert.equal(checkAnswer(multi, ["b"]), false);
  assert.equal(checkAnswer(multi, ["b", "a", "c"]), false);
  assert.equal(checkAnswer(multi, ["a", "a"]), false);
  assert.equal(checkAnswer({ type: "boolean", answer: "false" }, "false"), true);
});

test("lesson completion, an assessment attempt and mastery are separate outcomes", () => {
  const state = { started: false, completed: false, attempts: [] };
  const status = () => learningStatus(state, conceptIds);
  assert.equal(status(), "Not started");
  state.started = true;
  assert.equal(status(), "In progress");
  state.completed = true;
  assert.equal(status(), "Lesson completed");

  const beginner = selectQuestions(bank, [], "beginner");
  state.attempts.push(grade(beginner, 1, "beginner"));
  assert.equal(status(), "Assessment attempted");
  const intermediate = selectQuestions(bank, state.attempts, "intermediate");
  state.attempts.push(grade(intermediate.slice(1), 2, "intermediate"));
  assert.equal(status(), "Assessment attempted");
  state.attempts.push(grade(intermediate, 3, "intermediate"));
  assert.equal(status(), "Mastered");

  const advanced = selectQuestions(bank, state.attempts, "advanced");
  state.attempts.push(grade(advanced, 4, "advanced", { missed: [conceptIds[0]] }));
  assert.equal(status(), "Needs revision");
});

test("progress persists across visits and tabs while preserving the original course record", () => {
  const legacy = "ai-engineering-lab-progress-v1";
  const legacyData = '{"lessons":{"rag-indexing":{"lab":true,"best":75}},"lastExam":{"score":83}}';
  const storage = fakeStorage([
    [legacy, legacyData],
    [progressPrefix + "attempt:malformed", "broken JSON"],
    [progressPrefix + "attempt:wrong-shape", '{"items":[{}]}']
  ]);
  const first = createProgress(storage);
  const second = createProgress(storage);
  assert.equal(second.read().completed, false);
  first.start();
  first.complete();
  assert.equal(second.read().started, true);
  assert.equal(second.read().completed, true);

  const beginner = selectQuestions(bank, [], "beginner");
  first.record(grade(beginner, 1, "beginner", { missed: [conceptIds[0]] }));
  const revision = selectQuestions(bank, second.read().attempts, "beginner", "revision");
  second.record(grade(revision, 2, "beginner", { kind: "revision" }));
  assert.deepEqual(first.read().attempts.map((attempt) => attempt.id), ["1", "2"]);
  assert.equal(createProgress(storage).read().attempts[0].items[0].learnerAnswer, "Unanswered");
  second.complete(false);
  assert.equal(first.read().completed, false);
  assert.equal(storage.getItem(legacy), legacyData);
});

test("a failed storage write still keeps progress in memory", () => {
  const storage = fakeStorage();
  storage.setItem = () => { throw new Error("Storage unavailable"); };
  const store = createProgress(storage);
  store.start();
  store.complete();
  const questions = selectQuestions(bank, [], "beginner");
  store.record(grade(questions, 1, "beginner"));
  const data = store.read();
  assert.equal(data.started, true);
  assert.equal(data.completed, true);
  assert.equal(data.attempts.length, 1);
  assert.equal(data.available, false);
});
