# Curriculum development checkpoint

## Resume

Review the working tree and preserve uncommitted work. Follow [AGENTS.md](AGENTS.md), [teaching guidelines](TEACHING_GUIDELINES.md), [curriculum](CURRICULUM.md) and [coverage audit](CURRICULUM_AUDIT.md). Use the Phase 1 review and the Vector Similarity pilot as the minimum teaching standard. Work through the phases in order, verify and document each release, and commit and push the session before proceeding to the next. Preserve routes, IDs, learner history and existing labs.

## Verified work

- Phase 1 at `33af6b7` established five lessons and the reviewed assessment engine. See [Phase 1 coverage](PHASE_01_COVERAGE.md).
- Phase 2 includes twelve lessons, a reporting CLI, 449 scored variants across 60 sections, a cumulative exam and a separate practical exercise. Difficulty selection and section counts use existing attempt data. See [Phase 2 coverage and commands](PHASE_02_COVERAGE.md).
- Verification on Linux with Python 3.14.4 and Node 22.22.2 passed 101 Phase 2 Python tests, 29 Phase 1 tests, nine Vector Similarity tests, 60 JavaScript tests and an independent check of 152 numerical keys. The offline environment matched all twelve pinned packages. Chromium passed all thirteen Phase 2 routes at phone and desktop widths, including keyboard controls, feedback, progress and mastery. Windows setup remains untested.

## Next step

After confirming the Phase 2 commit is on the remote main branch, start Phase 3, Data Engineering Fundamentals. Review the existing SQL and Python data labs and Phase 2 file and API contracts. Plan 3.1–3.5 around reproducible ingestion of changing support data. Start with record grain, IDs, nulls, versioned schemas, field availability, provenance and JSON, CSV and Parquet representations. Follow with relational SQL, replay-safe incremental ingestion, quality and lineage, and a tested feature and dataset pipeline. Verify the cumulative assessment and matrix before release. Phases 4–17 follow in curriculum order.
