import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { gradeAssessment, selectQuestions } from "../curriculum/assessment.mjs";
import { tiers } from "../lesson-review/assessment.mjs";
import { phase03 } from "../curriculum/content/phase-03.mjs";
import { checkNumbers as contracts } from "./data-01-keys.mjs";
import { checkNumbers as sql } from "./data-02-keys.mjs";
import { checkNumbers as ingestion } from "./data-03-keys.mjs";
import { checkNumbers as quality } from "./data-04-keys.mjs";
import { checkNumbers as pipeline } from "./data-05-keys.mjs";

test("the data engineering phase covers all five lessons with checked numerical solutions", () => {
  const checks = [contracts, sql, ingestion, quality, pipeline];
  assert.deepEqual(phase03.lessons.map(l => l.id), [
    "data-contracts", "data-sql", "data-ingestion", "data-quality", "data-pipeline"
  ]);
  for (const [i, lesson] of phase03.lessons.entries()) {
    const numerical = phase03.bank.questions.filter(q => q.topic === lesson.id && q.type === "number");
    assert.ok(numerical.length, lesson.id);
    checks[i](numerical);
  }
});

test("first data lessons and the subsequent exam include professional decisions", () => {
  const attempts = [];
  for (const scope of phase03.scopes) {
    const { questions } = selectQuestions(phase03.bank, scope, attempts, "full");
    assert.deepEqual([...new Set(questions.map(q => q.difficulty))], tiers, scope.id);
    const answers = Object.fromEntries(questions.map(q => [q.id, q.answer]));
    attempts.push(gradeAssessment(questions, answers, {
      id: scope.id, scope: scope.id, submittedAt: attempts.length, kind: "full", bankVersion: phase03.bank.version
    }));
  }
});

test("all practical dependencies are linked before the solution", () => {
  const { resources, tests, solution } = phase03.practical;
  assert.deepEqual(resources.map(r => r.label), ["ticket_ingest.py", "ticket_pipeline.py"]);
  for (const path of [...resources.map(r => r.href), tests, solution]) {
    assert.ok(existsSync(new URL(path, new URL("../curriculum/", import.meta.url))), path);
  }
});
