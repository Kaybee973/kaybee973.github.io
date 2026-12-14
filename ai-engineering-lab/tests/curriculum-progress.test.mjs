import assert from "node:assert/strict";
import test from "node:test";
import { createProgress, progressPrefix } from "../curriculum/progress.mjs";
import { progressPrefix as pilotPrefix } from "../lesson-review/progress.mjs";

const courseKey = "ai-engineering-lab-progress-v1";

function storageFor(entries = []) {
  const data = new Map(entries.map(([key, value]) => [key, JSON.stringify(value)]));
  const storage = {
    writes: 0,
    failAfter: Infinity,
    data,
    get length() { return data.size; },
    key(index) { return [...data.keys()][index] ?? null; },
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) {
      if (storage.writes >= storage.failAfter) throw new Error("Storage write interrupted");
      storage.writes += 1;
      data.set(key, value);
    }
  };
  return storage;
}

const course = {
  lessons: {
    "rag-indexing": { lab: true, exercises: { 0: true }, graded: true, answers: { 0: 2, 1: 0 }, best: 100 },
    "unknown-lesson": { arbitrary: { data: [] } }
  },
  last: { id: "rag-indexing", tab: "quiz" },
  exam: { mode: "timed", questionCount: 180, questionIndices: [23, 8], answers: { 0: 1 }, startedAt: 10, deadline: 100 },
  lastExam: { score: 80 },
  rubric: { safety: 25 },
  olderExtension: { data: true }
};

function attempt(id, submittedAt = 20, scope = "cosine-similarity") {
  return {
    id, scope, submittedAt, tier: "intermediate", kind: "full",
    items: [{ questionId: `q-${id}`, concept: "validation", correct: true, learnerAnswer: "0", explanation: ["Zero is supported."] }]
  };
}

const pilotAttempt = attempt("review-a");
delete pilotAttempt.scope;

function legacyData() {
  return [
    [courseKey, course],
    [`${pilotPrefix}started`, true],
    [`${pilotPrefix}completed`, true],
    [`${pilotPrefix}attempt:${pilotAttempt.id}`, pilotAttempt]
  ];
}

test("preserves legacy source records and imports activity, scores and full historical attempts idempotently", () => {
  const storage = storageFor(legacyData());
  const original = new Map(storage.data);
  const progress = createProgress(storage);
  const first = progress.read();
  assert.deepEqual(first, {
    available: true,
    lessons: { "cosine-similarity": { started: true, completed: true } },
    attempts: [], editions: {},
    legacy: { course, pilot: { lessonId: "cosine-similarity", started: true, completed: true, attempts: [pilotAttempt] } }
  });
  for (const [key, raw] of original) assert.equal(storage.getItem(key), raw);
  assert.equal(storage.writes, 4);
  assert.deepEqual(createProgress(storage).read(), first);
  assert.equal(storage.writes, 4);
});

test("resumes a partially saved import without duplicate writes, lost scores or duplicated history", () => {
  const storage = storageFor(legacyData());
  storage.failAfter = 2;
  const interrupted = createProgress(storage).read();
  assert.equal(interrupted.available, false);
  assert.equal(storage.data.size, 6);
  assert.deepEqual(interrupted.legacy.pilot.attempts, [pilotAttempt]);
  storage.failAfter = Infinity;
  const recovered = createProgress(storage).read();
  assert.deepEqual(recovered, { ...interrupted, available: true });
  assert.equal(storage.writes, 4);
  assert.deepEqual(createProgress(storage).read(), recovered);
  assert.equal(storage.writes, 4);
});

test("reads subsequent legacy updates without overriding new lesson activity or mixing attempts", () => {
  const storage = storageFor(legacyData());
  const progress = createProgress(storage);
  progress.read();
  progress.complete("cosine-similarity", false);
  storage.setItem(courseKey, JSON.stringify({ ...course, lastExam: { score: 90 } }));
  storage.setItem(`${pilotPrefix}completed`, JSON.stringify(false));
  const nextPilot = { ...pilotAttempt, id: "review-b", submittedAt: 24 };
  storage.setItem(`${pilotPrefix}attempt:${nextPilot.id}`, JSON.stringify(nextPilot));
  const record = progress.read();
  assert.equal(record.legacy.course.lastExam.score, 90);
  assert.equal(record.legacy.pilot.completed, false);
  assert.deepEqual(record.legacy.pilot.attempts, [pilotAttempt, nextPilot]);
  assert.deepEqual(record.lessons["cosine-similarity"], { started: true, completed: false });
  assert.deepEqual(record.attempts, []);
});

test("refreshes independent activity and appended attempts across open tabs", () => {
  const storage = storageFor();
  const first = createProgress(storage);
  const second = createProgress(storage);
  first.read();
  second.read();
  first.start("foundation");
  second.complete("foundation");
  second.start("another:lesson");
  assert.deepEqual(first.read().lessons, {
    foundation: { started: true, completed: true },
    "another:lesson": { started: true, completed: false }
  });
  const earlier = attempt("early", 100);
  const later = attempt("late", 101);
  assert.equal(first.record(later), true);
  assert.equal(second.record(earlier), true);
  assert.equal(second.record({ ...later, submittedAt: 2 }), false);
  assert.deepEqual(first.read().attempts, [earlier, later]);
});

test("ignores corrupt records without preventing valid storage or later writes", () => {
  const valid = attempt("valid");
  const storage = storageFor([
    [courseKey, { lessons: [] }],
    [`${pilotPrefix}attempt:broken`, { ...pilotAttempt, id: "broken", submittedAt: 1e100 }],
    [`${progressPrefix}attempt:broken`, { ...valid, id: "broken", items: [null] }],
    [`${progressPrefix}attempt:broken-tier`, { ...valid, id: "broken-tier", tier: {} }],
    [`${progressPrefix}attempt:broken-feedback`, { ...valid, id: "broken-feedback", items: [{ ...valid.items[0], options: [null] }] }],
    [`${progressPrefix}attempt:wrong-key`, valid],
    [`${progressPrefix}lesson:%broken:completed`, true],
    [`${progressPrefix}lesson:wrong-type:started`, "yes"],
    [`${progressPrefix}attempt:valid`, valid]
  ]);
  storage.data.set(`${progressPrefix}attempt:bad-json`, "{");
  const progress = createProgress(storage);
  assert.deepEqual(progress.read(), {
    available: true, lessons: {}, attempts: [valid], editions: {},
    legacy: { course: null, pilot: { lessonId: "cosine-similarity", started: false, completed: false, attempts: [] } }
  });
  assert.throws(() => progress.record({ ...valid, items: [] }), /Invalid curriculum attempt/);
  progress.complete("first");
  assert.deepEqual(progress.read().lessons.first, { started: true, completed: true });
});

test("keeps unsaved progress in memory and retries persistence once storage works again", () => {
  const storage = storageFor();
  storage.failAfter = 0;
  const progress = createProgress(storage);
  const offline = attempt("offline");
  progress.start("foundation");
  progress.record(offline);
  assert.equal(progress.read().available, false);
  assert.deepEqual(progress.read().attempts, [offline]);
  storage.failAfter = Infinity;
  assert.equal(progress.read().available, true);
  assert.deepEqual(createProgress(storage).read().attempts, [offline]);

  const noStorage = createProgress();
  noStorage.complete("ephemeral");
  assert.deepEqual(noStorage.read().lessons.ephemeral, { started: true, completed: true });
  assert.equal(noStorage.read().available, false);
});

test("retains an earlier lesson snapshot and starts split lessons without claiming completion", () => {
  const edition = {
    id: "earlier",
    lessons: [{ id: "combined" }],
    splits: [{ from: "combined", to: "split-a" }, { from: "combined", to: "split-b" }]
  };
  const savedAttempt = { ...attempt("combined-a", 30, "combined"), bankVersion: 1 };
  const seed = [
    [`${progressPrefix}lesson:combined:started`, true],
    [`${progressPrefix}lesson:combined:completed`, true],
    [`${progressPrefix}attempt:combined-a`, savedAttempt]
  ];
  const storage = storageFor(seed);
  storage.failAfter = 0;
  const options = { editions: [edition] };
  const progress = createProgress(storage, options);
  const interrupted = progress.read();
  assert.equal(interrupted.available, false);
  assert.equal(interrupted.editions.earlier.combined.completed, true);
  assert.deepEqual(interrupted.lessons["split-a"], { started: true, completed: false });
  storage.failAfter = Infinity;
  const first = progress.read();
  assert.equal(first.available, true);
  assert.equal(storage.writes, 1);
  assert.deepEqual(createProgress(storage, options).read(), first);
  assert.equal(storage.writes, 1);
  progress.complete("combined", false);
  progress.complete("split-b");
  const migrated = createProgress(storage, options).read();
  assert.equal(migrated.editions.earlier.combined.completed, true);
  assert.equal(migrated.lessons.combined.completed, false);
  assert.deepEqual(migrated.lessons["split-b"], { started: true, completed: true });
  assert.deepEqual(migrated.attempts, [savedAttempt]);
  assert.equal(storage.getItem(`${progressPrefix}attempt:combined-a`), JSON.stringify(savedAttempt));
});

test("revised first-time activity does not appear as earlier-edition evidence", () => {
  const storage = storageFor();
  const edition = { id: "early-edition", lessons: [{ id: "first" }], splits: [{ from: "first", to: "second" }] };
  const current = createProgress(storage, { editions: [edition] });
  current.complete("first");
  assert.deepEqual(current.read().editions["early-edition"].first, { started: false, completed: false });
  assert.equal(current.read().lessons.second, undefined);
});
