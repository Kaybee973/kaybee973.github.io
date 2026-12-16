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

Verify the Phase 3 commit is on origin/main before starting Phase 4. For Phase 4, inspect the Vector Similarity pilot, its Python exercises, the existing training lab and curriculum sections 4.1–4.8. Begin with algebra, numerical scale and vector arithmetic. Keep magnitude as a separate reassessment concept. Preserve the pilot route and its attempt history. Use the Phase 3 matrix and verification commands as a guide. Continue in curriculum order through Phase 17.
