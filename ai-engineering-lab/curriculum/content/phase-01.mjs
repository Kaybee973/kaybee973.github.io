import { introduction } from "./phase-01-intro.mjs";
import { learningTypes } from "./phase-01-types.mjs";
import { lifecycle } from "./phase-01-lifecycle.mjs";
import { models } from "./phase-01-models.mjs";
import { responsibleAI } from "./phase-01-risks.mjs";

export const phase01 = {
  id: "01-ai-fundamentals",
  title: "Artificial Intelligence Fundamentals",
  lessons: [introduction, learningTypes, lifecycle, models, responsibleAI]
};
