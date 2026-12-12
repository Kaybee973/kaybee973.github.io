# AI Engineering Learning Lab redesign

## Existing site and audit

The [Learning Lab](https://kaybee973.github.io/ai-engineering-lab/) is a static site. The local `main` checkout at `15017ca` contains the six-phase course, Python labs, exercise checklists, a policy simulator, lesson quizzes and timed and untimed exams. The entry point loads classic JavaScript. Subject files contribute lesson objects to `window.COURSE_UNITS`. The app renders Notes, Lab, Exercises and Assessment tabs from that shared array and uses hash routes such as `#lesson/rag-indexing/notes`.

The existing schema already separates authored content from the main renderer. The RAG notes explain ingestion, rank fusion and failure isolation, and the Python lab includes useful executable examples. Cosine similarity is introduced as a short equation in the RAG indexing notes. A learner still needs a progression from coordinates, signed products and square roots to validation, interpretation and comparison of metrics. The existing course has broad phases rather than the requested 17-phase progression.

Lesson questions and practice exam questions are single-select, with positional answers. Lesson retries reuse the same questions and overwrite saved answers while retaining the best score. The timed exam samples topics, while the untimed exam relies on a fixed bank. The existing renderer provides one explanation and review links. It does not keep a longitudinal attempt history or track improvement on individual concepts.

The app uses `ai-engineering-lab-progress-v1` in localStorage. Its top-level record stores `lessons`, `last`, `exam`, `lastExam` and `rubric`. A legacy lesson is complete when its lab is checked and its best quiz score is at least 75%, with an additional rubric gate for the capstone. Older exams use a bank prefix and positional answers, and timed exams can store question indices. Do not reorder legacy question arrays while those records are supported.

The pilot lives at `ai-engineering-lab/lesson-review/` and is reachable from the existing course. It records activity and attempts under a separate local-storage prefix. This lets the original app keep reading and writing its own data without a migration at the review stage.

## Delivery stages

1. **Pilot.** Review one lesson on vector similarity for retrieval, its interactive vector demonstration, Python implementations and a scenario-based assessment. It is an excerpt from phase 4 that revises its immediate prerequisites and leads into phase 11. Approve the depth, pacing and assessment feedback before rewriting the curriculum.
2. **Integrate.** Reuse the lab's existing navigation, presentation and storage interfaces where feasible. Preserve routes, stable IDs and saved results. Keep legacy storage readable. Map known IDs explicitly and retain unknown records. Add a versioned, idempotent migration only once sample legacy records are available. Distinguish completion from mastery when importing old data. Test an interrupted migration and repeated runs.
3. **Build foundations and modelling.** Deliver phases 1–6 in order. Review each phase against the teaching guidelines. Release a phase when its lessons, exercises, explanations and cumulative assessment are ready.
4. **Build language and retrieval.** Deliver phases 7–12 in order. Reuse the pilot's mathematical foundations and teach embedding, indexing and end-to-end retrieval separately. Carry forward evaluation on realistic data.
5. **Build and operate AI systems.** Deliver phases 13–17. Include engineering design, failure analysis, evaluation criteria, deployment and rollback in the project rubrics. Revisit earlier material through cumulative assessments.

## Content and application design

- Give each phase, lesson, topic, concept and assessment item a stable ID. Keep metadata and lesson sections in content files. Use shared styles and accessible renderers for diagrams, exercises and code.
- Keep selection, scoring, feedback and persistence independent of the content renderer. Each question records a stable ID, concept IDs, tier, response type, prompt, answer specification, feedback, and revision links. Add question and bank revisions when scoring semantics change.
- Select distinct question IDs. Target missed concepts first on a retake and include earlier objectives in phase-level cumulative assessments. Report bank exhaustion when no fresh questions remain. Validate generator constraints and answer keys before using generated variants.
- Keep lesson activity and assessment evidence as separate records. Derive the displayed state from both. Carry raw scores and per-concept evidence forward, and keep enough submitted evidence to review each historical attempt after a content update.
- Check fresh attempts, unanswered values, zero and negative values, all-or-nothing multiple-select, tolerance boundaries, feedback after submission, missing or corrupt storage, historical progress, and stable revision links. Check keyboard use, responsive layouts and representative existing routes after integration.

The pilot's mastery rule is lesson completion plus a perfect scored attempt covering all concepts at intermediate level or above. Practice and weaker results can guide revision. Set different policies for larger phase assessments where the evidence warrants it. A phase's cumulative assessment should sample multiple lessons and require both a passing score and adequate coverage of prerequisite concepts.

## Curriculum map

The units below are an outline for authoring, with prerequisites and projects ordered within each phase.

| Phase | Units in order |
| --- | --- |
| 1. Artificial Intelligence Fundamentals | Rules and learned behaviour; milestones and engineering constraints; capability boundaries; prediction inside everyday software; problem framing, data and baselines; workflow impact and human review |
| 2. Python for AI Engineering | Python environment and Go-to-Python essentials; collections, control flow and functions; files and iterators; exceptions, testing and debugging; types, packaging and reproducibility; arrays, NumPy and a data processing lab |
| 3. Data Engineering Fundamentals | Data contracts and schemas; SQL and joins; CSV, JSON and Parquet; extraction and incremental ingestion; validation, lineage and leakage; reproducible Pandas pipeline with quality tests |
| 4. Mathematics and Statistics for AI | Number sense, notation and functions; vectors and dot products; vector norms, geometry and cosine similarity; matrices and transformations; derivatives and gradients; probability, conditional probability and Bayes' rule; distributions and sampling; estimation, uncertainty and experiments |
| 5. Machine Learning | Splitting data and choosing baselines; linear and logistic regression; preprocessing and pipelines; classification and regression metrics; decision trees and ensembles; clustering and dimensionality reduction; validation, tuning, calibration and error analysis |
| 6. Deep Learning and Neural Networks | Tensors and a single neuron; activations and sequential layers; loss functions, softmax and cross-entropy; backpropagation and gradient descent; PyTorch training loops and debugging; regularisation, optimisation and failure modes |
| 7. Natural Language Processing | Text preparation, Unicode and sampling; tokenisation; bag-of-words and TF-IDF; sequence labelling and classification; evaluating NLP systems across languages and data slices |
| 8. Generative AI | Learning a data distribution; autoregressive modelling; sampling and decoding; latent-variable and diffusion model intuition; comparing output quality and use-case fit |
| 9. Large Language Models (LLMs) | Language modelling objective and token budgets; embeddings and positional information; attention by hand; transformer blocks and masking; training versus inference; batching, caching, quantisation and failure modes |
| 10. Prompt Engineering | Writing testable instructions; few-shot examples and structured outputs; context and instruction priority; prompt evaluation and versioning; untrusted inputs and defensive handling |
| 11. Embeddings and Vector Databases | Choosing and validating an embedding model; embedding and indexing documents; exact and approximate nearest-neighbour search; distance, filters and query plans; evaluating recall and latency; model and index migrations |
| 12. Retrieval-Augmented Generation (RAG) | Grounding and retrieval boundaries; parsing, chunking and metadata; dense, lexical and hybrid retrieval; reranking and context budgets; evidence-aware generation and citation checks; diagnosing retrieval and generation independently |
| 13. LLM Fine-tuning and Model Adaptation | Deciding between prompting, retrieval and adaptation; preparing data and baselines; supervised fine-tuning; adapters and LoRA; evaluation, regressions and release decisions |
| 14. AI Agents and Tool Calling | Tool schemas and deterministic workflows; validation and error handling; state and retries; bounded planning and human approval; permission and failure testing; trace-based diagnosis |
| 15. AI Evaluation, Safety and Testing | Defining quality criteria and datasets; offline evaluation and uncertainty; rubric and judge calibration; testing untrusted inputs and unsafe outputs defensively; human review and online measurements |
| 16. AI Deployment, MLOps and LLMOps | Packaging and serving; telemetry, budgets and reliability; data and model versioning; CI and reproducible evaluation; staged rollout, rollback and incident response |
| 17. Real-world AI Engineering Projects | Data pipeline and calibrated classifier; evaluated search system; grounded document assistant; bounded tool workflow; production capstone with design review, deployment plan and incident exercise |

Each phase ends with implementation, decision-making and debugging work drawn from the current phase and its prerequisites.

## Phase 1 lesson design

The supplied *Week 1 – AI Fundamentals Course Contents* PDF provides five entry points. The page numbers below refer to the PDF's page order. Use the examples to introduce engineering decisions, then carry a support triage system through the phase so each lesson builds on the previous one.

| Source topic | Lesson and practice |
| --- | --- |
| What is AI? (pp. 1–3) | **Rules and learned behaviour.** Compare an explicit support routing rule with a classifier trained from tickets whose correct queues are known. Trace a ticket through both systems. Define the input, the human-assigned label and the prediction. Ask the learner to identify where each system's behaviour comes from and what evidence would justify replacing the rule. |
| A brief history of AI (pp. 4–6) | **Why AI methods changed.** Use the Dartmouth project, symbolic rules, periods of funding decline, and the growth of data, computing capacity and learning methods to explain engineering constraints. Have the learner compare two situations, one with clear written rules and one with many labelled examples but ambiguous wording. Ask what evidence would change their choice. |
| Narrow AI and general AI (pp. 7–9) | **Capability boundaries.** Give a ticket classifier a new product category and an ambiguous report. Ask the learner to write down its intended task, inputs it has been tested on, conditions that call for review, and evidence required before expanding the rollout. Introduce general intelligence as a debated concept and test specific capabilities such as transfer to new categories. |
| AI in everyday life (pp. 10–11) | **Where prediction fits in a software system.** Diagram spam filtering, route planning, and recommendations in terms of input, prediction, software decision and user feedback. In the routing example, distinguish predicting travel times from choosing a route subject to constraints. In the recommendation example, trace a change caused by a new click history and a separate change caused by a model update. [Google DeepMind's traffic prediction case study](https://deepmind.google/blog/traffic-prediction-with-advanced-graph-neural-networks/). |
| Why AI matters for work and society (pp. 12–13) | **Choosing when to automate and when to review.** Use ticket triage to compare speed, missed urgent work and the team's review capacity. Have the learner identify who verifies decisions and how to measure errors and review workload across queues and languages. Discuss which data is necessary and which details can be omitted from logs. |

### Technical checks for the lessons

- **AI and machine learning.** Teach machine learning as one family of AI approaches. Explain symbolic inference with explicit knowledge and rules, and use an ordinary calculator as an example of prescribed arithmetic. The choice of fixed or learned components is separate from whether the same input produces the same result. [OECD explanatory memorandum on the AI system definition](https://www.oecd.org/en/publications/explanatory-memorandum-on-the-updated-oecd-definition-of-an-ai-system_623da898-en.html).
- **Training, inference and feedback.** Training adjusts a model's parameters using data. Inference uses the deployed parameters to produce an output. Fresh inputs can change predictions while the parameters stay fixed. Describe scheduled retraining and online updates as separate choices with their own evaluation and monitoring. [Google Machine Learning Crash Course on static and dynamic training](https://developers.google.com/machine-learning/crash-course/production-ml-systems/static-vs-dynamic-training).
- **Historical milestones.** The Dartmouth proposal was dated August 31, 1955 and proposed a project for summer 1956. Compare the proposal's research questions with the engineering decisions learners face today. [Original Dartmouth proposal](https://www-formal.stanford.edu/jmc/history/dartmouth/dartmouth.html).
- **Capability claims.** Describe the breadth of tasks a system can handle, how well it performs and how much oversight it needs. Give each claim a testable scope. Treat definitions of general intelligence as a topic for discussion. [Levels of AGI research paper](https://deepmind.google/research/publications/66938/).

### Phase 1 practice and assessment

Compare a hand-written triage rule and a learned classifier on the same 24 sample tickets from one shift. A reviewer has labelled six tickets urgent. The rule flags five tickets, four of them urgent. The model flags ten tickets, six of them urgent. Staff have capacity to review six tickets per shift. Ask the learner to count missed urgent tickets and unnecessary reviews, explain what each choice costs, and propose how to test a revised workflow before deployment. For this introductory exercise, give learners the model predictions. Reuse the example in the Machine Learning phase to train and evaluate a classifier on separate data.

For the answer key, the rule misses two urgent tickets and sends one non-urgent ticket for review. The model catches all six urgent tickets and sends four non-urgent tickets for review, exceeding the team's total capacity by four. Accept different proposed workflows when the learner explains how they would measure missed urgent tickets and review workload on new shifts.
