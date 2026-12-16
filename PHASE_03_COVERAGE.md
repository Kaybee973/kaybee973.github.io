# Phase 3 coverage and verification

The five lessons follow support-ticket observations from an export to a report. Each lesson draws ten questions, two for each section. The [cumulative assessment](ai-engineering-lab/curriculum/?lesson=03-data-engineering#assessment) draws one per section for 25 questions. The 202 applied questions include 67 numerical problems. Each example ID below links to the full set of variants. At least seven variants per section allow two rounds of lesson and cumulative attempts plus a fresh targeted attempt. All scopes in the phase use the same attempt history.

## 3.1 Data Contracts and Representations

[Implementation](ai-engineering-lab/curriculum/examples/phase-03/ticket_contract.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-03/test_ticket_contract.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Grain and identity](ai-engineering-lab/curriculum/?lesson=data-contracts#contract-grain) | Three events describe two tickets. | Preserve the two text IDs `007` and `7` across a round trip. | [`03-data-engineering-contract-grain-tickets`](ai-engineering-lab/curriculum/content/data-01-items.mjs) |
| [Nullable values and denominators](ai-engineering-lab/curriculum/?lesson=data-contracts#contract-missing) | One unknown and waits of 0 and 6 give a measured mean of 3. | Test a missing key, an explicit null and a Boolean. | [`03-data-engineering-contract-missing-count`](ai-engineering-lab/curriculum/content/data-01-items.mjs) |
| [Schema evolution and exact conversions](ai-engineering-lab/curriculum/?lesson=data-contracts#contract-version) | 360 seconds converts to six minutes. 361 leaves a remainder. | Reject a lossy conversion and verify that the input is unchanged. | [`03-data-engineering-contract-version-minutes`](ai-engineering-lab/curriculum/content/data-01-items.mjs) |
| [Representations and column projection](ai-engineering-lab/curriculum/?lesson=data-contracts#contract-format) | An empty CSV field and JSON null both represent an unknown wait. | Project two Parquet columns and check the identity beside each value. | [`03-data-engineering-contract-format-width`](ai-engineering-lab/curriculum/content/data-01-items.mjs) |
| [Provenance and availability](ai-engineering-lab/curriculum/?lesson=data-contracts#contract-clocks) | E3 occurred at 8 and became available at 11. | Compare the visible sets at both cutoffs and fingerprint the source. | [`03-data-engineering-contract-clocks-delay`](ai-engineering-lab/curriculum/content/data-01-items.mjs) |

## 3.2 Relational Databases and SQL

[Implementation](ai-engineering-lab/curriculum/examples/phase-03/ticket_sql.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-03/test_ticket_sql.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Keys, bound values and transaction boundaries](ai-engineering-lab/curriculum/?lesson=data-sql#sql-keys) | Two observations for T1 survive at minute 10. | Bind a quoted text ID and roll back a batch with an invalid row. | [`03-data-engineering-sql-keys-snapshots`](ai-engineering-lab/curriculum/content/data-02-items.mjs) |
| [Outer joins, missing matches and row multiplication](ai-engineering-lab/curriculum/?lesson=data-sql#sql-joins) | Billing at minute 5 has no matches. At 10 it has a match with an unknown wait. | Move a filter across a left join and inspect the padded row. | [`03-data-engineering-sql-joins-padded`](ai-engineering-lab/curriculum/content/data-02-items.mjs) |
| [Group filters, counts and denominators](ai-engineering-lab/curriculum/?lesson=data-sql#sql-groups) | Three access snapshots average 8 ÷ 3 minutes. | Compare matched IDs, known waits and row counts. | [`03-data-engineering-sql-groups-known`](ai-engineering-lab/curriculum/content/data-02-items.mjs) |
| [Visibility and window ranking](ai-engineering-lab/curriculum/?lesson=data-sql#sql-windows) | Two latest access tickets average 3 minutes at 10 and 6 minutes at 12. | Compare SQL with a manual scan at each cutoff, including a late correction. | [`03-data-engineering-sql-windows-partitions`](ai-engineering-lab/curriculum/content/data-02-items.mjs) |
| [Query plans and index trade-offs](ai-engineering-lab/curriculum/?lesson=data-sql#sql-plans) | Three access IDs qualify through minute 10. | Inspect the plan before and after indexing and compare ordered results. | [`03-data-engineering-sql-plans-range`](ai-engineering-lab/curriculum/content/data-02-items.mjs) |

## 3.3 Ingestion and Incremental Processing

[Implementation](ai-engineering-lab/curriculum/examples/phase-03/ticket_ingest.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-03/test_ticket_ingest.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Deliveries, distinct observations and ticket history](ai-engineering-lab/curriculum/?lesson=data-ingestion#ingest-grain) | Five deliveries contain four events for three tickets. | Apply the same page twice and inject a conflicting copy. | [`03-data-engineering-ingest-grain-ledger`](ai-engineering-lab/curriculum/content/data-03-items.mjs) |
| [Stable positions and bounded page traversal](ai-engineering-lab/curriculum/?lesson=data-ingestion#ingest-pages) | Read through position 5 in pages of two. | Append while a run is in progress and confirm that the saved bound holds. | [`03-data-engineering-ingest-pages-start`](ai-engineering-lab/curriculum/content/data-03-items.mjs) |
| [Retry limits, deadlines and safe recovery](ai-engineering-lab/curriculum/?lesson=data-ingestion#ingest-retry) | A timeout after position 2 repeats that read. | Exhaust the attempt budget and resume at position 2. | [`03-data-engineering-ingest-retry-budget`](ai-engineering-lab/curriculum/content/data-03-items.mjs) |
| [Page transactions and recovery after a crash](ai-engineering-lab/curriculum/?lesson=data-ingestion#ingest-commit) | Page 2 repeats E2 and adds E3. | Fail the checkpoint update and verify that the page rolls back. | [`03-data-engineering-ingest-commit-rollback`](ai-engineering-lab/curriculum/content/data-03-items.mjs) |
| [Watermarks, late arrivals and historical decisions](ai-engineering-lab/curriculum/?lesson=data-ingestion#ingest-time) | Minute 14 arrives after a peak of 22 and falls below 17. | Check equality at the watermark and replay an earlier event. | [`03-data-engineering-ingest-time-delay`](ai-engineering-lab/curriculum/content/data-03-items.mjs) |

## 3.4 Data Quality, Lineage and Privacy

[Implementation](ai-engineering-lab/curriculum/examples/phase-03/ticket_quality.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-03/test_ticket_quality.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Coverage, missingness and misleading comparisons](ai-engineering-lab/curriculum/?lesson=data-quality#quality-profile) | Only two of four waits are known. Their mean is 4.5 minutes. | Preserve zero in the measured count and compare queues. | [`03-data-engineering-quality-profile-known`](ai-engineering-lab/curriculum/content/data-04-items.mjs) |
| [Reconciling the delivery and holding conflicts](ai-engineering-lab/curriculum/?lesson=data-quality#quality-quarantine) | Five accepted events, one replay and two holds reconcile eight deliveries. | Introduce a conflict and verify every copy is held. | [`03-data-engineering-quality-quarantine-balance`](ai-engineering-lab/curriculum/content/data-04-items.mjs) |
| [Following a result back through versions and digests](ai-engineering-lab/curriculum/?lesson=data-quality#quality-lineage) | A later cutoff changes the selection on a fixed delivery. | Compare delivery, accepted, selected and count digests. | [`03-data-engineering-quality-lineage-schema`](ai-engineering-lab/curriculum/content/data-04-items.mjs) |
| [Testing historical visibility and avoiding leakage](ai-engineering-lab/curriculum/?lesson=data-quality#quality-cutoff) | E5 changes billing coverage at 12 while leaving the decision at 10 intact. | Change the future wait and compare manual and SQL profiles. | [`03-data-engineering-quality-cutoff-visible`](ai-engineering-lab/curriculum/content/data-04-items.mjs) |
| [Release conditions, minimal views and expiry](ai-engineering-lab/curriculum/?lesson=data-quality#quality-scope) | A 30-minute view issued at 20 allows 49 and denies 50. | Check role, expiry and the hold on unresolved deliveries. | [`03-data-engineering-quality-scope-last`](ai-engineering-lab/curriculum/content/data-04-items.mjs) |

## 3.5 Feature and Dataset Pipeline

[Implementation](ai-engineering-lab/curriculum/examples/phase-03/ticket_pipeline.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-03/test_ticket_pipeline.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Visible history and selection order](ai-engineering-lab/curriculum/?lesson=data-pipeline#pipeline-cutoff) | Three C observations qualify. The tie goes to e06. | Change a hidden observation and verify the earlier feature row. | [`03-data-engineering-pipeline-cutoff-count`](ai-engineering-lab/curriculum/content/data-05-items.mjs) |
| [Equivalent Python, SQL and pandas results](ai-engineering-lab/curriculum/?lesson=data-pipeline#pipeline-equivalence) | Four selected IDs agree across a loop, window query and Pandas. | Compare all fields, including a missing wait beside a large integer. | [`03-data-engineering-pipeline-equivalence-trace`](ai-engineering-lab/curriculum/content/data-05-items.mjs) |
| [Chronological splits and training evidence](ai-engineering-lab/curriculum/?lesson=data-pipeline#pipeline-split) | Decisions at 10 and 19 train, 20 validates and 30 tests. | Move the first boundary to 19 and inspect the new counts. | [`03-data-engineering-pipeline-split-validation`](ai-engineering-lab/curriculum/content/data-05-items.mjs) |
| [Reproducible bundles and input evidence](ai-engineering-lab/curriculum/?lesson=data-pipeline#pipeline-manifest) | Reversing the input preserves the output fingerprint. | Check the contract version, counts and exact row digest. | [`03-data-engineering-pipeline-manifest-missing`](ai-engineering-lab/curriculum/content/data-05-items.mjs) |
| [Validation gates and release decisions](ai-engineering-lab/curriculum/?lesson=data-pipeline#pipeline-gates) | One missing wait is permitted. A missing decision row blocks publication. | Attempt an invalid rebuild and compare the last good file byte for byte. | [`03-data-engineering-pipeline-gates-coverage`](ai-engineering-lab/curriculum/content/data-05-items.mjs) |

## Practical and mastery

The [replay exercise](ai-engineering-lab/curriculum/?lesson=03-data-engineering#practical) combines ingestion, feature selection and a queue directory. Learners reconcile the four decisions, test a late correction and decide whether the owner totals are safe to release. The [six acceptance tests](ai-engineering-lab/curriculum/examples/phase-03/test_replay_report.py) run locally. The browser reveals the rubric and [reference implementation](ai-engineering-lab/curriculum/examples/phase-03/replay_report.py) after a response. It does not run or store the submitted code.

The practical supports self-review. Scored mastery requires completion of the relevant lessons, a full attempt with at least 80% and no unresolved missed concepts in the latest evidence. The first lesson forms and the subsequent cumulative form progress from beginner to professional decisions. Later forms draw only from unused items and stop when any required section runs short.

## Reproducing the checks

Run from the repository root in a dedicated Python environment with Node 22 on the path. The Python examples were tested with CPython 3.14.4 on Linux, Pandas 3.1.2 and PyArrow 26.0.1. SQLite 3.37 or newer supports the strict tables used here. The browser check also needs Playwright and Chromium.

```sh
python -m pip install -r ai-engineering-lab/curriculum/examples/phase-02/requirements-lock.txt pyarrow==26.0.1
python -m unittest discover -s ai-engineering-lab/curriculum/examples/phase-03
python ai-engineering-lab/tests/verify_data_examples.py
node --test ai-engineering-lab/tests/curriculum-data.test.mjs ai-engineering-lab/tests/curriculum-publications.test.mjs
python ai-engineering-lab/tests/verify_python_browser.py
```

The Python suite includes 58 tests of the downloadable modules. Five further checks run the displayed walkthroughs, including the SQL queries after HTML decoding. The JavaScript checks independently recompute numerical answers, validate feedback and revision links, and exercise fresh attempts across scopes. Browser checks use local files at 360 and 1280 pixels.
