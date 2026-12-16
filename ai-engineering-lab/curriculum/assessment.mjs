import { checkAnswer, formatAnswer, score, tiers } from "../lesson-review/assessment.mjs";

export { score };

export function usedQuestions(attempts) {
  return new Set(attempts.flatMap((attempt) => attempt.items.map((item) => item.questionId)));
}

// Derive section history from saved evidence, including attempts taken in the phase exam.
export function sectionHistory(attempts) {
  const byConcept = new Map();
  for (const { items } of attempts) {
    for (const { concept, revision, correct } of items) {
      if (typeof revision?.anchor !== "string" || !revision.anchor) continue;
      const sections = byConcept.get(concept) ?? new Map();
      const result = sections.get(revision.anchor) ?? { total: 0, misses: 0 };
      result.total++;
      if (!correct) result.misses++;
      sections.set(revision.anchor, result);
      byConcept.set(concept, sections);
    }
  }
  return byConcept;
}

// A concept passes the latest assessment that measured it when every item
// for that concept passes. An individual correct answer cannot hide a miss.
export function conceptEvidence(attempts) {
  const results = new Map();
  const ordered = [...attempts].sort((a, b) => a.submittedAt - b.submittedAt || a.id.localeCompare(b.id));
  for (const attempt of ordered) {
    const current = new Map();
    for (const item of attempt.items) {
      const result = current.get(item.concept) ?? { correct: true };
      if (!item.correct) {
        result.correct = false;
        result.missedSection ??= item.revision?.anchor;
      }
      current.set(item.concept, result);
    }
    for (const [concept, result] of current) {
      results.set(concept, { ...result, improved: result.correct && results.get(concept)?.correct === false });
    }
  }
  return results;
}

function countFor(scope, concept) {
  return scope.counts?.[concept] ?? scope.perConcept;
}

export function questionCount(scope) {
  return scope.concepts.reduce((total, concept) => total + countFor(scope, concept), 0);
}

// Each five-section lesson ends with a professional decision when available.
// In cumulative forms rotate through all four levels across the sections.
function progressiveItems(available, count, index, last) {
  const preferred = count === 1 ? [index % tiers.length] : [index % 2, last ? 3 : 2];
  const pool = [...available];
  const chosen = [];
  while (pool.length && chosen.length < count) {
    const target = preferred[chosen.length] ?? 2;
    const distance = (item) => Math.abs(tiers.indexOf(item.difficulty) - target);
    const best = pool.reduce((a, b) => distance(b) < distance(a) ? b : a);
    chosen.push(best);
    pool.splice(pool.indexOf(best), 1);
  }
  return chosen;
}

export function selectQuestions(bank, scope, attempts, kind) {
  const seen = usedQuestions(attempts);
  const recent = conceptEvidence(attempts);
  const candidates = scope.concepts.filter((concept) => kind === "full" || recent.get(concept)?.correct === false);
  const selections = candidates.map((concept, index) => {
    const count = kind === "full" ? countFor(scope, concept) : 1;
    const questions = bank.questions.filter((item) => item.concept === concept && !seen.has(item.id));
    const section = kind === "revision" ? recent.get(concept)?.missedSection : null;
    const match = section && questions.find((item) => item.revision?.anchor === section);
    if (match) return { concept, count, items: [match] };
    if (bank.progressive && kind === "full") {
      return { concept, count, items: progressiveItems(questions, count, index, index === candidates.length - 1) };
    }
    return { concept, count, items: questions.slice(0, count) };
  });
  const unavailable = selections.filter(({ items, count }) => items.length < count).map(({ concept }) => concept);
  if (kind === "full" && unavailable.length) return { questions: [], unavailable };

  // Cycle through concepts so related questions are separated within a form.
  const rounds = Math.max(0, ...selections.map(({ items }) => items.length));
  const questions = Array.from({ length: rounds }, (_, index) => selections.flatMap(({ items }) =>
    items.slice(index, index + 1))).flat();
  if (bank.progressive) {
    questions.sort((a, b) => tiers.indexOf(a.difficulty) - tiers.indexOf(b.difficulty));
  }
  return { questions, unavailable };
}

export function hasAnswer(question, answer) {
  if (question.type === "number") return typeof answer === "number" && Number.isFinite(answer);
  const allowed = question.options.map((option) => option.id);
  if (question.type === "multiple") {
    return Array.isArray(answer) && answer.length > 0 && new Set(answer).size === answer.length
      && answer.every((id) => allowed.includes(id));
  }
  return allowed.includes(answer);
}

export function gradeAssessment(questions, answers, metadata) {
  if (!questions.length || questions.some((question) => !hasAnswer(question, answers[question.id]))) {
    throw new TypeError("An assessment must have a valid response for every question.");
  }
  const items = questions.map((question) => {
    const response = answers[question.id];
    return {
      questionId: question.id,
      topic: question.topic,
      concept: question.concept,
      difficulty: question.difficulty,
      type: question.type,
      scenarioType: question.scenarioType,
      prompt: question.prompt,
      code: question.code,
      correct: checkAnswer(question, response),
      response,
      expected: question.answer,
      learnerAnswer: formatAnswer(question, response),
      expectedAnswer: formatAnswer(question, question.answer),
      explanation: [].concat(question.explanation),
      revision: question.revision,
      options: question.options?.map((option) => ({
        text: option.text,
        rationale: option.rationale,
        correct: [].concat(question.answer).includes(option.id)
      }))
    };
  });
  return { ...metadata, items };
}

export function statusFor(scope, activity, attempts) {
  const own = attempts.filter((attempt) => attempt.scope === scope.id);
  const evidence = conceptEvidence(attempts);
  if (scope.concepts.some((concept) => evidence.get(concept)?.correct === false)) return "Needs revision";
  if (!own.length) {
    if (activity.completed) return "Lesson completed";
    return activity.started ? "In progress" : "Not started";
  }
  const passed = own.some((attempt) => {
    const total = questionCount(scope);
    return attempt.kind === "full" && attempt.items.length === total
      && attempt.items.filter((item) => item.correct).length / total >= scope.pass
      && scope.concepts.every((concept) => attempt.items.filter((item) => item.concept === concept).length === countFor(scope, concept))
      && scope.concepts.every((concept) => evidence.get(concept)?.correct);
  });
  return activity.completed && passed ? "Mastered" : "Assessment attempted";
}
