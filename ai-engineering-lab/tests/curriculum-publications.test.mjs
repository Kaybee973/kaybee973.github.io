import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { publications } from "../curriculum/content/catalog.mjs";
import { roadmap } from "../curriculum/content/roadmap.mjs";
import { createCurriculum, phaseStatus } from "../curriculum/curriculum-model.mjs";
import { gradeAssessment, hasAnswer, questionCount, selectQuestions } from "../curriculum/assessment.mjs";
import { tiers } from "../lesson-review/assessment.mjs";

const catalog = createCurriculum(roadmap, publications);
const root = new URL("../curriculum/", import.meta.url);

test("phases appear in roadmap order and assessment IDs stay unique across banks", () => {
  assert.deepEqual(publications.map(p => p.id), roadmap.slice(0, publications.length).map(p => p.id));
  const ids = publications.flatMap(p => p.bank.questions.map(q => q.id));
  assert.equal(new Set(ids).size, ids.length);
});

for (const phase of publications.filter(p => p.bank.progressive)) {
  const { id, bank, scopes, lessons, practical } = phase;
  const cumulative = scopes.at(-1);
  test(`${id} has working downloads, lesson routes, revision sections and coverage`, () => {
    assert.equal(catalog.route(id).phase.title, phase.title);
    assert.deepEqual(scopes.map(s => s.id), [...lessons.map(l => l.id), id]);
    assert.deepEqual(cumulative.concepts, scopes.slice(0, -1).flatMap(s => s.concepts));
    assert.deepEqual(cumulative.concepts, Object.keys(bank.concepts));
    for (const [i, lesson] of lessons.entries()) {
      assert.ok(lesson.objectives.length && lesson.prerequisites.length);
      assert.equal(catalog.route(lesson.id).lesson, lesson);
      const anchors = [...lesson.html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
      assert.equal(anchors.length, new Set(anchors).size, lesson.id);
      assert.equal(questionCount(scopes[i]), 10);
      for (const concept of scopes[i].concepts) {
        const details = bank.concepts[concept];
        assert.equal(details.topic, lesson.id);
        assert.ok(details.correction && details.title && anchors.includes(details.anchor), concept);
        assert.ok(bank.questions.filter(q => q.concept === concept).length >= 7, concept);
      }
      for (const [, target] of lesson.html.matchAll(/(?:href|src)="([^"]+)"/g)) {
        if (target.startsWith("./")) assert.ok(existsSync(new URL(target, root)), target);
        if (target.startsWith("?lesson=")) {
          const [topic, anchor] = target.slice(8).split("#");
          const route = catalog.route(topic, anchor);
          assert.ok(route, target);
          if (anchor) assert.ok(route.lesson.html.includes(`id="${anchor}"`), target);
        }
      }
    }
    for (const file of [practical.tests, practical.solution, ...(practical.resources ?? []).map(r => r.href)]) {
      assert.ok(file && existsSync(new URL(file, root)), file);
    }
  });

  test(`${id} has distinct scenarios, well-formed keys and complete feedback`, () => {
    const prompts = new Set();
    for (const q of bank.questions) {
      const scenario = q.prompt + (q.code ?? "");
      assert.ok(q.prompt && !prompts.has(scenario), q.id);
      prompts.add(scenario);
      assert.equal(q.topic, bank.concepts[q.concept].topic);
      assert.equal(q.revision.topic, q.topic);
      assert.ok(catalog.route(q.topic).lesson.html.includes(`id="${q.revision.anchor}"`), q.id);
      assert.ok(q.explanation.length && q.scenarioType && tiers.includes(q.difficulty), q.id);
      assert.ok(hasAnswer(q, q.answer), q.id);
      if (q.type === "number") {
        assert.ok(q.inputLabel && Number.isFinite(q.tolerance) && q.tolerance >= 0, q.id);
      } else {
        assert.ok(q.options.every(o => o.text.trim() && o.rationale.trim()), q.id);
        assert.equal(new Set(q.options.map(o => o.text)).size, q.options.length, q.id);
        assert.equal(new Set(q.options.map(o => o.id)).size, q.options.length, q.id);
      }
    }
  });

  test(`${id} supports two full rounds and fresh targeted practice across scopes`, () => {
    const record = { lessons: Object.fromEntries(lessons.map(l => [l.id, { completed: true }])), attempts: [] };
    const seen = new Set();
    function take(scope, kind) {
      const { questions, unavailable } = selectQuestions(bank, scope, record.attempts, kind);
      assert.deepEqual(unavailable, []);
      assert.equal(questions.length, questionCount(scope));
      assert.ok(questions.filter(q => q.applied).length >= 0.8 * questions.length);
      const levels = questions.map(q => tiers.indexOf(q.difficulty));
      assert.deepEqual(levels, levels.toSorted((a, b) => a - b));
      if (!record.attempts.some(a => a.scope === scope.id)) {
        assert.ok([0, 1, 2].every(n => levels.includes(n)), scope.id);
      }
      const answers = {};
      for (const q of questions) {
        assert.ok(!seen.has(q.id), q.id);
        seen.add(q.id);
        answers[q.id] = q.answer;
      }
      const n = record.attempts.length;
      const attempt = gradeAssessment(questions, answers, {
        id: String(n), submittedAt: n, scope: scope.id, kind, bankVersion: bank.version
      });
      assert.ok(attempt.items.every(i => i.correct));
      record.attempts.push(attempt);
    }
    for (const scope of [...scopes, ...scopes]) take(scope, "full");
    assert.equal(phaseStatus(phase, cumulative, record), "Mastered");
    const last = record.attempts.pop();
    record.attempts.push({ ...last, items: last.items.map(i => ({ ...i, correct: false })) });
    assert.equal(phaseStatus(phase, scopes[0], record), "Needs revision");
    take(cumulative, "revision");
    assert.equal(phaseStatus(phase, cumulative, record), "Mastered");
    for (const scope of scopes) {
      const result = selectQuestions(bank, scope, record.attempts, "full");
      if (result.unavailable.length) assert.equal(result.questions.length, 0);
      else assert.ok(result.questions.every(q => !seen.has(q.id)));
    }
  });
}
