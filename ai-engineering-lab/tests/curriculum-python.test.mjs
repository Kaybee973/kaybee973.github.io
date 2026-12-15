import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { phase02 } from "../curriculum/content/phase-02.mjs";
import { publications } from "../curriculum/content/catalog.mjs";
import { roadmap } from "../curriculum/content/roadmap.mjs";
import { createCurriculum, phaseStatus } from "../curriculum/curriculum-model.mjs";
import {
  gradeAssessment, hasAnswer, questionCount, sectionHistory, selectQuestions
} from "../curriculum/assessment.mjs";
import { createProgress } from "../curriculum/progress.mjs";
import { tiers } from "../lesson-review/assessment.mjs";

const { bank, lessons, scopes, practical } = phase02;
const exam = scopes.at(-1);
const catalog = createCurriculum(roadmap, publications);
const files = new URL("../curriculum/", import.meta.url);

test("the twelve Python lessons, their links and local practice all resolve", () => {
  assert.equal(lessons.length, 12);
  assert.equal(phase02.id, roadmap[1].id);
  assert.equal(catalog.route(phase02.id).phase.number, 2);
  assert.deepEqual(scopes.map(s => s.id), [...lessons.map(l => l.id), phase02.id]);
  for (const lesson of lessons) {
    assert.equal(catalog.route(lesson.id).lesson, lesson);
    assert.ok(lesson.objectives.length && lesson.prerequisites.length);
    const anchors = [...lesson.html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(anchors).size, anchors.length, lesson.id);
    assert.match(lesson.html, /test_\w+\.py/);
    for (const [, link] of lesson.html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (link.startsWith("./")) assert.ok(existsSync(new URL(link, files)), link);
      if (link.startsWith("?lesson=")) {
        const [id, anchor] = link.slice(8).split("#");
        const target = catalog.route(id, anchor);
        assert.ok(target, link);
        if (anchor) assert.ok(target.lesson.html.includes(`id="${anchor}"`), link);
      }
    }
  }
  for (const file of [practical.tests, practical.solution]) assert.ok(existsSync(new URL(file, files)));
});

test("distinct scenarios have valid keys, worked feedback and precise revision links", () => {
  const ids = new Set();
  const prompts = new Set();
  const types = new Set();
  for (const q of bank.questions) {
    const scenario = q.prompt + (q.code ?? "");
    assert.ok(!ids.has(q.id) && !prompts.has(scenario), q.id);
    ids.add(q.id);
    prompts.add(scenario);
    types.add(q.type);
    assert.ok(tiers.includes(q.difficulty), q.id);
    assert.ok(hasAnswer(q, q.answer), q.id);
    assert.ok(q.applied && q.scenarioType && q.explanation.length, q.id);
    const concept = bank.concepts[q.concept];
    assert.ok(concept.correction && concept.title);
    assert.equal(q.topic, concept.topic);
    assert.equal(q.revision.topic, q.topic);
    assert.ok(catalog.route(q.topic).lesson.html.includes(`id="${q.revision.anchor}"`), q.id);
    if (q.type === "number") {
      assert.ok(q.inputLabel && Number.isFinite(q.tolerance) && q.tolerance >= 0, q.id);
    } else {
      assert.ok(q.options.every(o => o.text && o.rationale.trim()), q.id);
      assert.equal(new Set(q.options.map(o => o.text)).size, q.options.length, q.id);
      assert.equal(new Set(q.options.map(o => o.id)).size, q.options.length, q.id);
    }
  }
  assert.deepEqual([...types].sort(), ["boolean", "multiple", "number", "single"]);
  assert.equal(exam.concepts.length, 60);
  for (const c of exam.concepts) {
    assert.ok(bank.questions.filter(q => q.concept === c).length >= 7, c);
  }
});

function submit(scope, questions, n, kind = "full", miss = null) {
  const answers = Object.fromEntries(questions.map(q => [q.id, q.answer]));
  if (miss) answers[miss.id] = miss.answer + 1;
  return gradeAssessment(questions, answers, {
    id: "try-" + n, scope: scope.id, submittedAt: n, bankVersion: bank.version, kind
  });
}

test("lesson and exam attempts share unseen items, with graded progression and finite exhaustion", () => {
  const attempts = [];
  const used = new Set();
  assert.deepEqual(scopes.map(questionCount), [...Array(12).fill(10), 60]);
  for (const scope of [...scopes, exam, ...scopes.slice(0, -1)]) {
    const { questions, unavailable } = selectQuestions(bank, scope, attempts, "full");
    assert.deepEqual(unavailable, []);
    assert.equal(questions.length, questionCount(scope));
    const levels = questions.map(q => tiers.indexOf(q.difficulty));
    assert.deepEqual(levels, levels.toSorted((a, b) => a - b));
    if (!attempts.length || attempts.every(a => a.scope !== scope.id)) {
      assert.ok([0, 1, 2].every(level => levels.includes(level)), scope.id);
    }
    for (const q of questions) {
      assert.ok(!used.has(q.id), q.id);
      used.add(q.id);
    }
    const saved = submit(scope, questions, attempts.length);
    assert.ok(saved.items.every(i => i.correct));
    attempts.push(saved);
  }
  const missed = attempts.map(a => ({ ...a, items: a.items.map(i => ({ ...i, correct: false })) }));
  const retry = selectQuestions(bank, exam, missed, "revision");
  assert.equal(retry.questions.length, 60);
  assert.ok(retry.questions.every(q => !used.has(q.id)));
  missed.push(submit(exam, retry.questions, missed.length, "revision"));
  const exhausted = selectQuestions(bank, exam, missed, "full");
  assert.ok(exhausted.unavailable.length);
  assert.equal(exhausted.questions.length, 0);
});

test("an exam miss changes lesson evidence, a fresh targeted answer restores mastery and preserves misses", () => {
  const progress = createProgress();
  const scope = scopes[0];
  const status = () => phaseStatus(phase02, scope, progress.read());
  progress.complete(scope.id);
  assert.equal(status(), "Lesson completed");
  const first = selectQuestions(bank, scope, [], "full").questions;
  progress.record(submit(scope, first, 1));
  assert.equal(status(), "Mastered");
  const full = selectQuestions(bank, exam, progress.read().attempts, "full").questions;
  const miss = full.find(q => q.topic === scope.id && q.type === "number");
  assert.ok(miss);
  progress.record(submit(exam, full, 2, "full", miss));
  assert.equal(status(), "Needs revision");
  const retry = selectQuestions(bank, scope, progress.read().attempts, "revision").questions;
  assert.equal(retry.length, 1);
  assert.equal(retry[0].concept, miss.concept);
  assert.notEqual(retry[0].id, miss.id);
  progress.record(submit(scope, retry, 3, "revision"));
  assert.equal(status(), "Mastered");
  const history = sectionHistory(progress.read().attempts);
  assert.deepEqual(history.get(miss.concept).get(miss.revision.anchor), { total: 4, misses: 1 });
  assert.equal(phaseStatus(phase02, exam, progress.read()), "Assessment attempted");
  lessons.forEach(l => progress.complete(l.id));
  assert.equal(phaseStatus(phase02, exam, progress.read()), "Mastered");
});

test("older evidence without anchors and multiple sections of one concept remain readable", () => {
  const history = sectionHistory([{ items: [
    { concept: "a", correct: true },
    { concept: "a", revision: { anchor: "b" }, correct: false },
    { concept: "a", revision: { anchor: "c" }, correct: true }
  ] }]);
  assert.deepEqual([...history.get("a")], [
    ["b", { total: 1, misses: 1 }], ["c", { total: 1, misses: 0 }]
  ]);
});
