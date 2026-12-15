# Phase 2 coverage and verification

The [Python cumulative assessment](ai-engineering-lab/curriculum/?lesson=02-python#assessment) draws one question from each of the 60 sections below. Each lesson draws two per section. The representative IDs link to the source for the full family. At least seven variants per section support two full rounds of lesson and cumulative assessments followed by targeted revision. All 449 scored items use applied scenarios. Attempt history is shared within the phase.

## 2.1 Python Fundamentals and Execution Model

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/wait_report.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_wait_report.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Shell, script and working directory](ai-engineering-lab/curriculum/?lesson=python-execution#shell-script) | Resolve the path to a saved script from its launch folder. | Run wait_report.py from a different directory. | [`02-python-shell-script-parent`](ai-engineering-lab/curriculum/content/python-01-items.mjs) |
| [Expression evaluation and name binding](ai-engineering-lab/curriculum/?lesson=python-execution#bind-expressions) | Follow a rebinding and compare saved source with bytecode. | Predict the old and new values before printing them. | [`02-python-bind-expressions-snapshot-1`](ai-engineering-lab/curriculum/content/python-01-items.mjs) |
| [Loop state and branch boundaries](ai-engineering-lab/curriculum/?lesson=python-execution#wait-loop) | Trace the count and total through the ten-minute threshold. | Compare 9, 10 and 11 and test the empty list. | [`02-python-wait-loop-cutoff`](ai-engineering-lab/curriculum/content/python-01-items.mjs) |
| [Argument conversion and program output](ai-engineering-lab/curriculum/?lesson=python-execution#wait-arguments) | Convert the command line to whole minutes and separate output from errors. | Supply a negative or nonnumeric argument and inspect the exit status. | [`02-python-wait-arguments-positions`](ai-engineering-lab/curriculum/content/python-01-items.mjs) |
| [Diagnose failures and save reproducible changes](ai-engineering-lab/curriculum/?lesson=python-execution#replay-fault) | Read a traceback from the failed expression to the caller. | Record the reproducer and put the repaired version under source control. | [`02-python-replay-fault-lookup`](ai-engineering-lab/curriculum/content/python-01-items.mjs) |

## 2.2 Data Types and Data Structures

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_counts.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_counts.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Values and missing observations](ai-engineering-lab/curriculum/?lesson=python-structures#ticket-values) | Separate zero, missing, text and Boolean values. | Reject a Boolean while counting an immediate response. | [`02-python-ticket-values-pending`](ai-engineering-lab/curriculum/content/python-02-items.mjs) |
| [Order, slicing and comprehensions](ai-engineering-lab/curriculum/?lesson=python-structures#ticket-sequences) | Trace forward and negative indices, slices and comprehensions. | Filter completed observations without changing the source. | [`02-python-ticket-sequences-latest`](ai-engineering-lab/curriculum/content/python-02-items.mjs) |
| [Dictionary fields and set membership](ai-engineering-lab/curriculum/?lesson=python-structures#ticket-keys) | Use string labels for lookup and a set for identity. | Inject a duplicate ID, then compare 01 with 1. | [`02-python-ticket-keys-present`](ai-engineering-lab/curriculum/content/python-02-items.mjs) |
| [Aliasing, mutation and copy depth](ai-engineering-lab/curriculum/?lesson=python-structures#ticket-copies) | Follow two references to the same nested tag list. | Repeat the edit on a shallow copy and a deep copy. | [`02-python-ticket-copies-alias`](ai-engineering-lab/curriculum/content/python-02-items.mjs) |
| [Counting and growth of work](ai-engineering-lab/curriculum/?lesson=python-structures#ticket-frequency) | Tally observations by hand and compare linear counting with repeated scans. | Check the dictionary against Counter and budget the ID set. | [`02-python-ticket-frequency-observed`](ai-engineering-lab/curriculum/content/python-02-items.mjs) |

## 2.3 Functions, Modules and Packages

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/reply_rules/rules.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_reply_rules.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Arguments, results and side effects](ai-engineering-lab/curriculum/?lesson=python-functions#rule-call) | Bind positional and keyword arguments before tracing return paths. | Exercise a boundary and a pending value. | [`02-python-rule-call-positional`](ai-engineering-lab/curriculum/content/python-03-items.mjs) |
| [Scope and default evaluation](ai-engineering-lab/curriculum/?lesson=python-functions#rule-lifetime) | Follow a shared mutable default across calls. | Give each call its own accumulator and test a supplied empty list. | [`02-python-rule-lifetime-shared`](ai-engineering-lab/curriculum/content/python-03-items.mjs) |
| [Closures and decorator calls](ai-engineering-lab/curriculum/?lesson=python-functions#rule-closures) | Keep distinct cutoff values in closures and wrap a validation step. | Compare two independent rules and trace a wrapper call. | [`02-python-rule-closures-factory`](ai-engineering-lab/curriculum/content/python-03-items.mjs) |
| [Lazy evaluation and iterator state](ai-engineering-lab/curriculum/?lesson=python-functions#rule-stream) | Step through next, yield and exhaustion with a single iterator. | Consume a prefix before summing the remainder. | [`02-python-rule-stream-first`](ai-engineering-lab/curriculum/content/python-03-items.mjs) |
| [Import boundaries and package execution](ai-engineering-lab/curriculum/?lesson=python-functions#rule-package) | Trace command entry into the package and separate imports from execution. | Run the module and substitute a rule in its tests. | [`02-python-rule-package-module`](ai-engineering-lab/curriculum/content/python-03-items.mjs) |

## 2.4 Object-Oriented Programming

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/review_desk.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_review_desk.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Instance state and method calls](ai-engineering-lab/curriculum/?lesson=python-objects#desk-state) | Compare aliases of an allowance with two independent instances. | Check that a second desk spends the shared capacity only once. | [`02-python-desk-state-alias`](ai-engineering-lab/curriculum/content/python-04-items.mjs) |
| [Data classes, validation and equality](ai-engineering-lab/curriculum/?lesson=python-objects#desk-record) | Validate fields before accepting a data class instance. | Try blank IDs, invalid durations and equal field values. | [`02-python-desk-record-key`](ai-engineering-lab/curriculum/content/python-04-items.mjs) |
| [Interfaces and behavioural contracts](ai-engineering-lab/curriculum/?lesson=python-objects#desk-contract) | Separate eligibility from the act of spending a review slot. | Substitute a policy and verify its promised result. | [`02-python-desk-contract-boundary`](ai-engineering-lab/curriculum/content/python-04-items.mjs) |
| [Overrides and lookup order](ai-engineering-lab/curriculum/?lesson=python-objects#desk-inheritance) | Trace the override, short circuit and inherited method. | Compare urgent and ordinary arrivals at the threshold. | [`02-python-desk-inheritance-calls`](ai-engineering-lab/curriculum/content/python-04-items.mjs) |
| [Composition, capacity and test doubles](ai-engineering-lab/curriculum/?lesson=python-objects#desk-composition) | Follow a decision through the desk and its injected dependencies. | Simulate exhaustion and a failing policy. | [`02-python-desk-composition-script`](ai-engineering-lab/curriculum/content/python-04-items.mjs) |

## 2.5 Error Handling and Debugging

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/debug_waits.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_debug_waits.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Failure stages and tracebacks](ai-engineering-lab/curriculum/?lesson=python-debugging#debug-trace) | Distinguish a syntax failure from a conversion exception in a running loop. | Locate the failing frame and reconstruct its last valid total. | [`02-python-debug-trace-missing`](ai-engineering-lab/curriculum/content/python-05-items.mjs) |
| [Controlled reproduction and debugger state](ai-engineering-lab/curriculum/?lesson=python-debugging#debug-reproduce) | Reduce a malformed batch and inspect state before the update. | Use the debugger to compare the counter on consecutive passes. | [`02-python-debug-reproduce-pause`](ai-engineering-lab/curriculum/content/python-05-items.mjs) |
| [Exception scope and valid denominators](ai-engineering-lab/curriculum/?lesson=python-debugging#debug-handle) | Trace rejected values through the total and accepted count. | Test zero, malformed input and an empty denominator. | [`02-python-debug-handle-average`](ai-engineering-lab/curriculum/content/python-05-items.mjs) |
| [Cleanup, returns and resource ownership](ai-engineering-lab/curriculum/?lesson=python-debugging#debug-ownership) | Distinguish acquisition failure from failure after acquisition. | Count close calls and preserve the original exception. | [`02-python-debug-ownership-calls`](ai-engineering-lab/curriculum/content/python-05-items.mjs) |
| [Tests, logging and internal assertions](ai-engineering-lab/curriculum/?lesson=python-debugging#debug-evidence) | Separate warnings, input validation and internal assertions. | Capture logs and rerun boundary tests under optimisation. | [`02-python-debug-evidence-count`](ai-engineering-lab/curriculum/content/python-05-items.mjs) |

## 2.6 Files, JSON and CSV

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_files.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_files.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Paths, encodings and text streams](ai-engineering-lab/curriculum/?lesson=python-files#files-text) | Decode a multibyte key and resolve paths before opening streams. | Supply malformed UTF-8 and check resource cleanup. | [`02-python-files-text-size`](ai-engineering-lab/curriculum/content/python-06-items.mjs) |
| [JSON structure and document framing](ai-engineering-lab/curriculum/?lesson=python-files#files-json) | Compare document arrays with one document per line. | Exercise truncated JSON and repeated field names. | [`02-python-files-json-array`](ai-engineering-lab/curriculum/content/python-06-items.mjs) |
| [CSV quoting and field conversion](ai-engineering-lab/curriculum/?lesson=python-files#files-csv) | Trace quoted commas before converting fields. | Try a short record and an out-of-range number. | [`02-python-files-csv-width`](ai-engineering-lab/curriculum/content/python-06-items.mjs) |
| [Schema, uniqueness and reconciliation](ai-engineering-lab/curriculum/?lesson=python-files#files-validate) | Check exact integer types and repeated keys across the stream. | Compare CSV and JSON Lines summaries for identical rows. | [`02-python-files-validate-minute`](ai-engineering-lab/curriculum/content/python-06-items.mjs) |
| [Atomic replacement and recovery](ai-engineering-lab/curriculum/?lesson=python-files#files-publish) | Follow staging, replacement and cleanup on a failed run. | Prove the previous report survives a malformed final row. | [`02-python-files-publish-truncation`](ai-engineering-lab/curriculum/content/python-06-items.mjs) |

## 2.7 Virtual Environments and Dependency Management

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/environment_check.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_environment.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Interpreter selection and installation](ai-engineering-lab/curriculum/?lesson=python-environments#env-interpreters) | Compare the running executable, base installation and package manager. | Create a virtual environment and identify a mismatched interpreter. | [`02-python-env-interpreters-scheduler`](ai-engineering-lab/curriculum/content/python-07-items.mjs) |
| [Version ranges and dependency resolution](ai-engineering-lab/curriculum/?lesson=python-environments#env-resolution) | Intersect release ranges and trace an empty candidate set. | Test inclusive lower and exclusive upper endpoints. | [`02-python-env-resolution-engine`](ai-engineering-lab/curriculum/content/python-07-items.mjs) |
| [Pins, metadata and verification limits](ai-engineering-lab/curriculum/?lesson=python-environments#env-pins) | Compare direct requirements with a full snapshot of resolved packages. | Detect missing, mismatched and duplicate pins. | [`02-python-env-pins-count`](ai-engineering-lab/curriculum/content/python-07-items.mjs) |
| [Installed metadata and import origins](ai-engineering-lab/curriculum/?lesson=python-environments#env-imports) | Compare distribution metadata with the file Python finds. | Diagnose a local module shadowing a library. | [`02-python-env-imports-shadow`](ai-engineering-lab/curriculum/content/python-07-items.mjs) |
| [Offline rebuilds and compatible wheels](ai-engineering-lab/curriculum/?lesson=python-environments#env-offline) | Trace a package from a compatible wheel to a fresh environment. | Install without an index and verify the twelve versions. | [`02-python-env-offline-bundle`](ai-engineering-lab/curriculum/content/python-07-items.mjs) |

## 2.8 NumPy

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_arrays.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_arrays.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Shape, element type and indexing](ai-engineering-lab/curriculum/?lesson=python-numpy#array-layout) | Trace a list of rows into a rectangular array with a fixed dtype. | Check shape, element type and a selected coordinate. | [`02-python-array-layout-elements`](ai-engineering-lab/curriculum/content/python-08-items.mjs) |
| [Indexing, memory ownership and copies](ai-engineering-lab/curriculum/?lesson=python-numpy#array-sharing) | Follow slice and advanced-index edits to their backing data. | Edit a copy and confirm that the source survives. | [`02-python-array-sharing-alias`](ai-engineering-lab/curriculum/content/python-08-items.mjs) |
| [Broadcasting and row versus field semantics](ai-engineering-lab/curriculum/?lesson=python-numpy#array-broadcast) | Align allowances to the correct dimension. | Test a non-square case and detect an unintended outer sum. | [`02-python-array-broadcast-last`](ai-engineering-lab/curriculum/content/python-08-items.mjs) |
| [Axis reductions and interpretation](ai-engineering-lab/curriculum/?lesson=python-numpy#array-reduction) | Compute per-ticket and per-field totals by hand. | Compare both axes with independent loop calculations. | [`02-python-array-reduction-handling`](ai-engineering-lab/curriculum/content/python-08-items.mjs) |
| [Storage accounting and equivalent benchmarks](ai-engineering-lab/curriculum/?lesson=python-numpy#array-cost) | Account for each live buffer and conversion step. | Benchmark prepared inputs and an end-to-end list workload. | [`02-python-array-cost-payload`](ai-engineering-lab/curriculum/content/python-08-items.mjs) |

## 2.9 Pandas

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_tables.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_tables.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Row identity and column selection](ai-engineering-lab/curriculum/?lesson=python-pandas#frame-records) | Map a six-ticket export to a labelled table and index. | Reject malformed rows and duplicate ticket labels. | [`02-python-frame-records-shape`](ai-engineering-lab/curriculum/content/python-09-items.mjs) |
| [Parsing and partitioning records](ai-engineering-lab/curriculum/?lesson=python-pandas#frame-validity) | Keep missing and invalid observations distinct. | Reconcile four complete and two rejected tickets. | [`02-python-frame-validity-filter`](ai-engineering-lab/curriculum/content/python-09-items.mjs) |
| [Label alignment and assignment](ai-engineering-lab/curriculum/?lesson=python-pandas#frame-alignment) | Align corrections by label after sorting. | Check missing, duplicate and unexpected corrections. | [`02-python-frame-alignment-reverse`](ai-engineering-lab/curriculum/content/python-09-items.mjs) |
| [Counts and grouped means](ai-engineering-lab/curriculum/?lesson=python-pandas#frame-groups) | Compute per-queue sums and means with their own denominators. | Compare manual tallies with grouped aggregation. | [`02-python-frame-groups-count`](ai-engineering-lab/curriculum/content/python-09-items.mjs) |
| [Join cardinality and match checks](ai-engineering-lab/curriculum/?lesson=python-pandas#frame-joins) | Count matches before expanding owner records. | Reject missing owners and many-to-many expansion. | [`02-python-frame-joins-paired`](ai-engineering-lab/curriculum/content/python-09-items.mjs) |

## 2.10 Matplotlib

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_charts.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_charts.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Figure structure, scales and units](ai-engineering-lab/curriculum/?lesson=python-plots#plot-axes) | Identify the figure, panels, scales, axes and units. | Inspect the rendered labels and dimensions. | [`02-python-plot-axes-panels`](ai-engineering-lab/curriculum/content/python-10-items.mjs) |
| [Ordering, gaps and temporal summaries](ai-engineering-lab/curriculum/?lesson=python-plots#plot-time) | Order full records before connecting successive hours. | Create a missing hour and show a gap in the series. | [`02-python-plot-time-fall`](ai-engineering-lab/curriculum/content/python-10-items.mjs) |
| [Histogram edges, counts and scale](ai-engineering-lab/curriculum/?lesson=python-plots#plot-bins) | Count edge values including the closed final boundary. | Compare the hand implementation with the histogram heights. | [`02-python-plot-bins-internal`](ai-engineering-lab/curriculum/content/python-10-items.mjs) |
| [Scatterplots and paired evidence](ai-engineering-lab/curriculum/?lesson=python-plots#plot-pairs) | Keep a wait and handling time attached to one ID. | Break and repair the pairing and explain limits on causal conclusions. | [`02-python-plot-pairs-coordinate`](ai-engineering-lab/curriculum/content/python-10-items.mjs) |
| [Reproducible export and figure lifecycle](ai-engineering-lab/curriculum/?lesson=python-plots#plot-export) | Translate inches and dots per inch into pixels. | Export a PNG and verify cleanup after a failed save. | [`02-python-plot-export-width`](ai-engineering-lab/curriculum/content/python-10-items.mjs) |

## 2.11 APIs and Asynchronous Programming

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_api.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_api.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [HTTP outcomes and page validation](ai-engineering-lab/curriculum/?lesson=python-async#api-contract) | Trace a request, status, media type and decoded body. | Simulate a failed status and a malformed response. | [`02-python-api-contract-format`](ai-engineering-lab/curriculum/content/python-11-items.mjs) |
| [Cursor traversal and completeness](ai-engineering-lab/curriculum/?lesson=python-async#api-pages) | Follow continuation through an empty page. | Detect repeated cursors and enforce a page budget. | [`02-python-api-pages-empty`](ai-engineering-lab/curriculum/content/python-11-items.mjs) |
| [Coroutine execution and dependencies](ai-engineering-lab/curriculum/?lesson=python-async#api-scheduling) | Compare dependent waits with concurrent tasks. | Check when coroutine work starts and when results become available. | [`02-python-api-scheduling-created`](ai-engineering-lab/curriculum/content/python-11-items.mjs) |
| [Deadlines, cancellation and safe repetition](ai-engineering-lab/curriculum/?lesson=python-async#api-deadlines) | Budget time for an attempt and a retry with cancellation. | Simulate a timeout and reason about repeated writes. | [`02-python-api-deadlines-remaining`](ai-engineering-lab/curriculum/content/python-11-items.mjs) |
| [Bounded workers and ordered results](ai-engineering-lab/curriculum/?lesson=python-async#api-workers) | Schedule independent lookups on a fixed worker pool. | Verify the concurrency ceiling, result ordering and cancellation. | [`02-python-api-workers-count`](ai-engineering-lab/curriculum/content/python-11-items.mjs) |

## 2.12 Practical Python Engineering Project

[Implementation](ai-engineering-lab/curriculum/examples/phase-02/ticket_report.py) · [Tests](ai-engineering-lab/curriculum/examples/phase-02/test_ticket_report.py)

| Teaching section | Worked example | Practical check | Scored evidence |
| --- | --- | --- | --- |
| [Shift membership, field rules and setup](ai-engineering-lab/curriculum/?lesson=python-report-project#report-contract) | Preserve lexical IDs across the corrected five-ticket shift. | Compare valid zero with a Boolean or a repeated ID. | [`02-python-report-contract-id-count`](ai-engineering-lab/curriculum/content/python-12-items.mjs) |
| [Adapters, pagination and ingestion bounds](ai-engineering-lab/curriculum/?lesson=python-report-project#report-ingestion) | Apply one validation contract to files and scripted pages. | Stop at an excess row and reject an incomplete delivery. | [`02-python-report-ingestion-calls`](ai-engineering-lab/curriculum/content/python-12-items.mjs) |
| [Totals, denominators and cross-checks](ai-engineering-lab/curriculum/?lesson=python-report-project#report-aggregate) | Recover 16 minutes across five tickets and a mean of 3.2 minutes. | Reconcile per-queue totals with an independent grouped result. | [`02-python-report-aggregate-overall`](ai-engineering-lab/curriculum/content/python-12-items.mjs) |
| [Consistent artifacts and safe interpretation](ai-engineering-lab/curriculum/?lesson=python-report-project#report-publication) | Stage a chart and JSON as one report before publishing. | Force a plotting error and check for partial output. | [`02-python-report-publication-axis`](ai-engineering-lab/curriculum/content/python-12-items.mjs) |
| [Failure tests and measured trade-offs](ai-engineering-lab/curriculum/?lesson=python-report-project#report-verification) | Compare elapsed time and traced memory on identical inputs. | Repeat at larger sizes and explain the retained ID set. | [`02-python-report-verification-batch`](ai-engineering-lab/curriculum/content/python-12-items.mjs) |

## Practical and mastery

The [longest wait exercise](ai-engineering-lab/curriculum/?lesson=02-python#practical) changes the statistic, empty-input contract and output from the reporting project. Learners implement an asynchronous consumer, run [local acceptance tests](ai-engineering-lab/curriculum/examples/phase-02/test_shift_check.py), then review the rubric and [reference solution](ai-engineering-lab/curriculum/examples/phase-02/shift_check.py). The browser does not execute submitted code. This self-review is separate from scored mastery.

Mastery requires reading completion for the scope, a full attempt scoring at least 80% and no remaining missed concepts in the latest evidence. The interface keeps earlier misses visible after improvement. It reports when no fresh form is available.

## Reproducing the checks

Run from the repository root with Node 22 and the Python interpreter selected in lesson 2.7. The [snapshot](ai-engineering-lab/curriculum/examples/phase-02/requirements-lock.txt) was verified with CPython 3.14.4 on Linux x86-64. Browser tests also require Playwright and its Chromium headless shell. Use a separate environment for browser tools to keep the offline rebuild independent.

```sh
python -m unittest discover -s ai-engineering-lab/curriculum/examples/phase-02
python ai-engineering-lab/tests/verify_python_keys.py
node --test ai-engineering-lab/tests/curriculum-python.test.mjs
python ai-engineering-lab/tests/verify_python_browser.py
```

The numerical audit replays the checked-in Python examples and recomputes 152 keys, including generated cases for list scans, package constraints, array buffers, joins, histogram boundaries and worker schedules. The browser test uses local files at 360 and 1280 pixels, checks all thirteen routes and exercises keyboard navigation, submission, progress, fresh attempts, rubric visibility and a historical redirect. Windows commands are provided for learners but were not executed in this Linux review.
