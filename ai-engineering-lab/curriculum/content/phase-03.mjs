import { buildPhase } from "./phase-bank.mjs";
import { lesson as contracts } from "./data-01.mjs";
import { lesson as sql } from "./data-02.mjs";
import { lesson as ingestion } from "./data-03.mjs";
import { lesson as quality } from "./data-04.mjs";
import { lesson as pipeline } from "./data-05.mjs";
import { addItems as contractItems } from "./data-01-items.mjs";
import { addItems as sqlItems } from "./data-02-items.mjs";
import { addItems as ingestionItems } from "./data-03-items.mjs";
import { addItems as qualityItems } from "./data-04-items.mjs";
import { addItems as pipelineItems } from "./data-05-items.mjs";

const practical = {
  title: "Rebuild a report after a delayed correction",
  prompt: "Two queue leads disagree about yesterday’s mean wait. One reran the report after a correction arrived. Implement reconstruct(conn, source, decisions, directory) in replay_report.py. Start with the SQLite connection initialised by setup in 3.3. Call ingest, load the complete committed history and pass it to build from 3.5 with the default splits. Join the resulting decision rows to the supplied list of (queue, owner) pairs. Use only synthetic data.",
  cases: `event  ticket  queue    happened  available  wait
F1     01      access          2          3     ?
F2     1       billing         4          4     0
F1     01      access          2          3     ?
F3     01      access          9         12     7
F4     B       access         17         18     3
F5     B       access         19         20     5
F6     C       billing        24         27     8

All times and waits are in minutes. ? means None.
Read two deliveries per page. The first read after position 2 times out once.
Decision cutoffs   01 → 10, 1 → 10, B → 20, C → 30
Queue directory    access → Ada, billing → Ben

Return this dictionary shape
{"added": new_event_count, "position": checkpoint(conn),
 "groups": {owner: {"tickets": count, "measured": known_count,
                     "minutes": sum_of_known_waits}, ...},
 "bundle": result_from_build}

python -m unittest -v test_replay_report`,
  constraint: "Keep one row per decision. Every selected queue needs one nonblank text owner. Reject duplicate directory keys and missing assignments with ValueError. An owner may cover several queues. Count immediate service as measured. Preserve page commits if the later build fails. Run with the Pandas environment from 3.5 and the three downloads in your working folder. Compare a restart with appending F7 for B in billing, event minute 20, available minute 31, wait 6. Explain which digests and totals should change. Test a conflicting repeat and a second directory entry for access.",
  resources: [
    { href: "./examples/phase-03/ticket_ingest.py", label: "ticket_ingest.py" },
    { href: "./examples/phase-03/ticket_pipeline.py", label: "ticket_pipeline.py" }
  ],
  tests: "./examples/phase-03/test_replay_report.py",
  solution: "./examples/phase-03/replay_report.py",
  instructions: "Paste your code, test results, hand reconciliation and release decision. Include the minimum information you would share with a lead. This browser displays a rubric without running or storing your code.",
  rubric: [
    "Show the checkpoint after each page and distinguish the timeout from a new delivery. Demonstrate how a changed payload with an existing key stops the page commit.",
    "Reconcile deliveries, unique events, visible observations and decisions. Preserve the difference between the text keys 01 and 1. Explain both the unknown value and the zero.",
    "Select by both clocks and rank only visible observations. Show which decision each retained event supports and confirm that the manual, SQL and Pandas results agree.",
    "Verify the owner join preserves four decisions. Show how one duplicate directory row could inflate a total. Reject a missing mapping and test one owner covering both queues.",
    "Compare the event and output digests across an unchanged restart and a delayed update. State when you would withhold the report, who can see its aggregate and when access should expire."
  ],
  workedDecision: "Pages of two finish at positions 2, 4, 6 and 7. The retry repeats a read. Repeated F1 adds no event, so seven deliveries yield six events. F3 misses its cutoff. Five observations qualify and F5 supersedes F4 for B. Keep F1, F2, F5 and F6. Ada has two tickets and one measured wait of 5. Ben has two measured waits, 0 and 8, averaging 4. Across both queues, divide 13 by 3 measured waits. A second access match would turn four rows into six. Withhold that report. An unchanged restart adds zero events. F7 changes the event digest and checkpoint but arrives after B’s cutoff, leaving the decision rows and their digest intact. For this exercise share only the authorised lead’s aggregate during the agreed review window. Keep the event history and manifest with the restricted audit process."
};

export const phase03 = buildPhase("03-data-engineering", "Data Engineering Fundamentals", [
  [contracts, contractItems], [sql, sqlItems], [ingestion, ingestionItems],
  [quality, qualityItems], [pipeline, pipelineItems]
], practical);
