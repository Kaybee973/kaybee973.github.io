import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPhase } from "../curriculum/content/phase-bank.mjs";
import { lesson } from "../curriculum/content/math-01.mjs";
import { addItems } from "../curriculum/content/math-01-items.mjs";
import { checkNumbers } from "./math-01-keys.mjs";
import { selectQuestions } from "../curriculum/assessment.mjs";

import { lesson as vectors } from "../curriculum/content/math-02.mjs";
import { addItems as vectorItems } from "../curriculum/content/math-02-items.mjs";
import { checkNumbers as checkVectors } from "./math-02-keys.mjs";

import { lesson as similarity } from "../curriculum/content/math-03.mjs";
import { addItems as similarityItems } from "../curriculum/content/math-03-items.mjs";
import { checkNumbers as checkSimilarity } from "./math-03-keys.mjs";

import { lesson as matrices } from "../curriculum/content/math-04.mjs";
import { addItems as matrixItems } from "../curriculum/content/math-04-items.mjs";
import { checkNumbers as checkMatrices } from "./math-04-keys.mjs";

const lessons = [lesson, vectors, similarity, matrices];
const {bank, scopes} = buildPhase("04-mathematics", "Mathematics and Statistics for AI", [[lesson, addItems], [vectors, vectorItems], [similarity, similarityItems], [matrices,matrixItems]], null);

test("mathematics fixtures independently reproduce every numerical key", () => {
  for (const [topic, check] of [[lesson.id,checkNumbers], [vectors.id,checkVectors], [similarity.id,checkSimilarity], [matrices.id,checkMatrices]]) {
    check(bank.questions.filter(q => q.topic === topic && q.type === "number"));
  }
});

test("mathematics questions lead back to the taught operation and allow fresh assessment rounds", () => {
  for (const concept of scopes.at(-1).concepts) {
    const current = lessons.find(l => l.id === bank.concepts[concept].topic);
    assert.ok(current.html.includes('id="' + concept + '"'));
    assert.ok(bank.questions.filter(q=>q.concept===concept).length>=8);
  }
  const attempts = [];
  const used = new Set();
  for (const scope of [...scopes,...scopes]) {
    const { questions, unavailable } = selectQuestions(bank,scope,attempts,"full");
    assert.deepEqual(unavailable,[]);
    for (const q of questions) {
      assert.ok(q.applied && q.explanation && !used.has(q.id));
      used.add(q.id);
    }
    attempts.push({id:String(attempts.length),submittedAt:attempts.length,
      scope:scope.id,items:questions.map(q=>({questionId:q.id,concept:q.concept,correct:true}))});
  }
});
