import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPhase } from "../curriculum/content/phase-bank.mjs";
import { lesson } from "../curriculum/content/math-01.mjs";
import { addItems } from "../curriculum/content/math-01-items.mjs";
import { checkNumbers } from "./math-01-keys.mjs";
import { selectQuestions } from "../curriculum/assessment.mjs";

const {bank, scopes} = buildPhase("04-mathematics", "Mathematics and Statistics for AI", [[lesson, addItems]], null);

test("algebra fixtures independently reproduce every numerical key", () => {
  checkNumbers(bank.questions.filter(q => q.type === "number"));
});

test("algebra questions lead back to the taught operation and allow fresh assessment rounds", () => {
  for (const concept of scopes[0].concepts) {
    assert.ok(lesson.html.includes('id="' + concept + '"'));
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
