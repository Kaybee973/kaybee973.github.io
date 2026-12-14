import assert from "node:assert/strict";
import { test } from "node:test";
import { attemptsForPhase, createCurriculum, phaseStatus, previousStatus } from "../curriculum/curriculum-model.mjs";

const scope = (id) => ({ id, concepts: ["validation"], perConcept: 1, pass: 0.8 });
const roadmap = [{ id: "first", title: "Foundations" }, { id: "second", title: "Applied" }];
const first = {
  id: "first",
  lessons: [{ id: "starting" }, { id: "working" }],
  redirects: [{ from: "starting", to: "working", anchors: ["moved"] }],
  scopes: ["first", "starting", "working"].map(scope)
};
const second = {
  id: "second",
  lessons: [{ id: "next" }],
  scopes: ["second", "next"].map(scope)
};

test("registers another phase with data only and resolves previous deep links", () => {
  const catalog = createCurriculum(roadmap, [first, second]);
  assert.equal(catalog.phases.length, 2);
  assert.equal(catalog.route("second").phase.number, 2);
  assert.equal(catalog.route("second").lesson, null);
  assert.equal(catalog.route("next").phase.title, "Applied");
  assert.equal(catalog.route("starting", "moved").lesson.id, "working");
  assert.equal(catalog.route("starting", "retained").lesson.id, "starting");
  assert.equal(catalog.route("unknown"), undefined);
  assert.throws(() => createCurriculum(roadmap, [first, { ...second, lessons: [{ id: "starting" }] }]), /curriculum route/);
});

test("unrelated phases do not mix weak evidence even when they reuse a concept label", () => {
  const attempt = { id: "done", scope: "starting", submittedAt: 1, kind: "full", items: [
    { questionId: "first-q", concept: "validation", correct: false }
  ] };
  const record = { lessons: {}, attempts: [attempt] };
  assert.equal(phaseStatus(first, scope("starting"), record), "Needs revision");
  assert.equal(phaseStatus(second, scope("next"), record), "Not started");
  assert.deepEqual(attemptsForPhase(second, record.attempts), []);
  assert.deepEqual(attemptsForPhase({ ...second, evidenceScopes: ["starting"] }, record.attempts), [attempt]);
});

test("an earlier mastery result remains visible after lesson requirements expand", () => {
  const phase = { ...first, previousEdition: { id: "v1", bankVersion: 1, lessons: [{ id: "starting" }], scopes: [scope("starting")] } };
  const record = {
    lessons: { starting: { started: true, completed: true } },
    editions: { v1: { starting: { started: true, completed: true } } },
    attempts: [{ id: "done", scope: "starting", submittedAt: 1, kind: "full", bankVersion: 1,
      items: [{ questionId: "first-q", concept: "validation", correct: true }] }]
  };
  const revised = { ...scope("starting"), concepts: ["validation", "new-topic"] };
  assert.equal(previousStatus(phase, revised, record), "Mastered");
  assert.equal(phaseStatus(phase, revised, record), "Assessment attempted");
});
