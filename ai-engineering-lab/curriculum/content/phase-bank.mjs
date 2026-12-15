import { choice, truth, number } from "./question-types.mjs";

export function buildPhase(id, title, units, practical) {
  const concepts = {};
  const questions = [];
  const scopes = [];
  const lessons = [];

  for (const [lesson, addItems] of units) {
    const topic = lesson.id;
    const keys = [];
    function concept(anchor, title, correction) {
      if (Object.hasOwn(concepts, anchor)) throw new Error(`Duplicate concept ${anchor}`);
      keys.push(anchor);
      concepts[anchor] = { topic, title, anchor, correction };
      return (variant, question) => {
        questions.push({
          id: `${id}-${anchor}-${variant}`, topic, concept: anchor,
          applied: true, revision: { topic, anchor }, ...question
        });
      };
    }

    addItems({ concept, choice, truth, number });
    lessons.push(lesson);
    scopes.push({ id: topic, title: `${lesson.title} assessment`, concepts: keys, perConcept: 2, pass: 0.8 });
  }
  scopes.push({ id, title: `${title} cumulative assessment`, concepts: Object.keys(concepts), perConcept: 1, pass: 0.8 });
  return { id, title, lessons, scopes, bank: { version: 1, concepts, questions, progressive: true }, practical };
}
