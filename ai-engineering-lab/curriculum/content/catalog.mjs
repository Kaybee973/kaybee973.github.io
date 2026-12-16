import { phase01 } from "./phase-01.mjs";
import { phase02 } from "./phase-02.mjs";
import { phase03 } from "./phase-03.mjs";
import { phase01Bank, phase01Practical, phase01PreviousEdition, phase01Scopes } from "./phase-01-assessment.mjs";

export const publications = [{
  ...phase01,
  bank: phase01Bank,
  scopes: phase01Scopes,
  practical: phase01Practical,
  previousEdition: phase01PreviousEdition,
  redirects: [
    { from: "ai-learning-paradigms", to: "ai-ml-lifecycle", anchors: ["lifecycle", "validation"] },
    { from: "ai-learning-paradigms", to: "ai-models-and-training", anchors: ["threshold-example", "threshold-implementation"] }
  ]
}, phase02, phase03];
