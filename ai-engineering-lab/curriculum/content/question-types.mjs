export function choice(prompt, key, choices, explanation, settings = {}) {
  const options = choices.map(([text, rationale], index) => ({ id: String(index + 1), text, rationale }));
  return {
    type: Array.isArray(key) ? "multiple" : "single",
    difficulty: settings.scenarioType === "design" ? "advanced" : "intermediate",
    scenarioType: "decision",
    prompt,
    answer: Array.isArray(key) ? key.map(String) : String(key),
    options,
    explanation,
    ...settings
  };
}

export function truth(prompt, correct, whyTrue, whyFalse, explanation) {
  return choice(prompt, correct ? 1 : 2, [["True", whyTrue], ["False", whyFalse]], explanation,
    { type: "boolean", scenarioType: "troubleshooting" });
}

export function number(prompt, answer, explanation, inputLabel = "Enter a whole number", hint) {
  return { type: "number", difficulty: "beginner", scenarioType: "calculation", prompt, answer,
    tolerance: 0, inputLabel, explanation, hint };
}
