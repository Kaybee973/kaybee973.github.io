export const tiers = ["beginner", "intermediate", "advanced", "professional"];

function compareTime(a, b) {
  return a.submittedAt - b.submittedAt || a.id.localeCompare(b.id);
}

export function conceptResults(attempts) {
  const results = new Map();
  for (const attempt of [...attempts].sort(compareTime)) {
    for (const item of attempt.items) {
      const previous = results.get(item.concept);
      results.set(item.concept, {
        correct: item.correct,
        improved: item.correct && previous?.correct === false
      });
    }
  }
  return results;
}

export function selectQuestions(bank, attempts, tier, kind = "full") {
  const used = new Set(attempts.flatMap((attempt) => attempt.items.map((item) => item.questionId)));
  const unseen = bank.questions.filter((question) => !used.has(question.id));
  const results = conceptResults(attempts);
  const concepts = Object.keys(bank.concepts).filter((id) => kind === "full" || results.get(id)?.correct === false);
  const target = tiers.indexOf(tier);

  return concepts.flatMap((concept) => {
    const available = unseen.filter((item) => item.concept === concept);
    const match = available.find((item) => item.difficulty === tier);
    if (match) return [match];
    if (kind === "full") return [];
    // A revision can use a nearby tier if its preferred tier has no fresh items.
    const nearby = available.sort((a, b) => {
      const first = tiers.indexOf(a.difficulty) - target;
      const second = tiers.indexOf(b.difficulty) - target;
      return Math.abs(first) - Math.abs(second) || first - second;
    });
    return nearby.slice(0, 1);
  });
}

export function checkAnswer(question, answer) {
  if (question.type === "number") {
    return typeof answer === "number" && Number.isFinite(answer)
      && Math.abs(answer - question.answer) <= question.tolerance + Number.EPSILON * Math.abs(question.answer);
  }
  if (question.type === "multiple") {
    return Array.isArray(answer) && new Set(answer).size === question.answer.length
      && answer.length === question.answer.length && question.answer.every((id) => answer.includes(id));
  }
  return answer === question.answer;
}

export function formatAnswer(question, answer) {
  if (answer === null || answer === undefined || (Array.isArray(answer) && !answer.length)) return "Unanswered";
  if (question.type === "number") return String(answer);
  const ids = Array.isArray(answer) ? answer : [answer];
  return ids.map((id) => question.options.find((option) => option.id === id)?.text ?? id).join(" | ");
}

export function gradeAssessment(questions, answers, { id, tier, kind, submittedAt }) {
  const items = questions.map((question) => {
    const response = answers[question.id] ?? null;
    return {
      questionId: question.id,
      concept: question.concept,
      difficulty: question.difficulty,
      correct: checkAnswer(question, response),
      prompt: question.prompt,
      code: question.code,
      learnerAnswer: formatAnswer(question, response),
      expectedAnswer: formatAnswer(question, question.answer),
      explanation: question.explanation,
      options: question.options?.map((option) => ({
        text: option.text,
        rationale: option.rationale,
        correct: Array.isArray(question.answer) ? question.answer.includes(option.id) : option.id === question.answer
      }))
    };
  });
  return { id, submittedAt, tier, kind, items };
}

export function score(attempt) {
  const total = attempt.items.length;
  const correct = attempt.items.filter((item) => item.correct).length;
  return { correct, total, percentage: total === 0 ? 0 : Math.round(100 * correct / total) };
}

export function learningStatus({ started, completed, attempts }, conceptIds) {
  if (!attempts.length) return completed ? "Lesson completed" : started ? "In progress" : "Not started";
  if ([...conceptResults(attempts).values()].some((item) => !item.correct)) return "Needs revision";
  const qualifyingAttempt = attempts.some((attempt) => attempt.kind === "full"
    && tiers.indexOf(attempt.tier) >= tiers.indexOf("intermediate")
    && conceptIds.every((id) => attempt.items.some((item) => item.concept === id && item.correct))
    && score(attempt).correct === attempt.items.length);
  return completed && qualifyingAttempt ? "Mastered" : "Assessment attempted";
}
