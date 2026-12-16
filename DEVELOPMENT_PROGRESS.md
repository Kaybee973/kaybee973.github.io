# Curriculum development checkpoint

## Resume

Review the working tree and preserve uncommitted work. Follow [AGENTS.md](AGENTS.md), [teaching guidelines](TEACHING_GUIDELINES.md), [curriculum](CURRICULUM.md) and [coverage audit](CURRICULUM_AUDIT.md). Use the Phase 1 review and the Vector Similarity pilot as the minimum teaching standard. Work through the phases in order, verify and document each release, and commit and push the session before proceeding to the next. Preserve routes, IDs, learner history and existing labs.

## Verified work

- Phase 1 at `33af6b7` established five lessons and the reviewed assessment engine. See [Phase 1 coverage](PHASE_01_COVERAGE.md).
- Phase 2 at `78bd57b` includes twelve lessons, a reporting CLI, 449 scored variants across 60 sections, a cumulative exam and a separate practical exercise. Difficulty selection and section counts use existing attempt data. See [Phase 2 coverage and commands](PHASE_02_COVERAGE.md).
- Verification on Linux with Python 3.14.4 and Node 22.22.2 passed 101 Phase 2 Python tests, 29 Phase 1 tests, nine Vector Similarity tests, 60 JavaScript tests and an independent check of 152 numerical keys. The offline environment matched all twelve pinned packages. Chromium passed all thirteen Phase 2 routes at phone and desktop widths, including keyboard controls, feedback, progress and mastery. Windows setup remains untested.
- Phase 3 covers data contracts, SQL, ingestion, quality and feature pipelines. The [coverage matrix](PHASE_03_COVERAGE.md) maps 25 sections to implementations, practice and 202 applied questions. The practical connects checkpointed ingestion, the feature pipeline and a checked directory join. Progressive assessments now draw professional decisions where available. Existing IDs and stored evidence are unchanged.
- Phase 3 verification passed all 58 Python tests, five walkthrough checks and 67 numerical keys. Regression checks passed all 75 JavaScript tests, 101 Phase 2 tests, 152 Phase 2 numerical keys, 29 Phase 1 tests and nine Vector Similarity tests. Local Chromium passed the 19 Phase 2 and 3 routes at 360 and 1280 pixels, including keyboard use, feedback, fresh attempts, mastery, history and the legacy redirect.

## Current work

Phase 3 is on origin/main at `b83b911`. Phase 4 is in development. Lesson 4.1 teaches signed errors, rates, timing functions, roots and capacity doublings. Its draft includes 45 applied variants across five sections. Local verification passed all 11 Python tests and both algebra JavaScript tests, including independent checks of all 24 numeric keys. Use Node 22 and Python with NumPy 2.5.5. The phase still needs its complete coverage review and browser checks before publication.

Lesson 4.2 now covers named axes, arithmetic, the dot product, magnitude and direction. Its draft adds 40 applied questions, including 22 numerical keys checked independently. All 20 Python tests across lessons 4.1 and 4.2 pass. The combined JavaScript checks pass for both banks and exercise two rounds of fresh questions. Lesson 4.3 links the [Vector Similarity pilot](ai-engineering-lab/lesson-review/) with a new article-ranking exercise and 40 scored questions. Manual and scikit-learn 1.8.0 rankings agree on the synthetic fixture. All 26 Python tests across the three lessons and both combined JavaScript checks pass, including 65 independently checked numerical keys.

Lesson 4.4 covers shape, row-by-column multiplication, transforms and batched tensor axes. The request-cost fixture yields [[11,6],[20,12],[14,8]] in plain Python and NumPy. Seven new tests compare named cells, identity and composition, invalid inputs, fixed-width overflow and the batch axis. Across 4.1–4.4, all 33 Python tests and both combined JavaScript tests pass. The four banks contain 165 questions with 87 independently verified numerical keys.

Continue with 4.5 probability and conditional reasoning. The planned fixture has 1,000 tickets, 20 urgent, 18 urgent flags and 49 routine flags. Derive the probability of urgency given a flag from counts before introducing Bayes’ rule. Next develop 4.6 descriptive statistics, 4.7 sampling and experiments, and 4.8 gradients. Preserve the pilot route and its attempt history. Complete and verify the cumulative practical and all eight lessons before registering Phase 4 in the catalog. Continue through Phase 17.
