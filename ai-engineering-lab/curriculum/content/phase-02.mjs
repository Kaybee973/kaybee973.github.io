import { buildPhase } from "./phase-bank.mjs";
import { lesson as execution } from "./python-01.mjs";
import { lesson as structures } from "./python-02.mjs";
import { lesson as functions } from "./python-03.mjs";
import { lesson as objects } from "./python-04.mjs";
import { lesson as debugging } from "./python-05.mjs";
import { lesson as files } from "./python-06.mjs";
import { lesson as environments } from "./python-07.mjs";
import { lesson as numpy } from "./python-08.mjs";
import { lesson as pandas } from "./python-09.mjs";
import { lesson as plots } from "./python-10.mjs";
import { lesson as asyncAPI } from "./python-11.mjs";
import { lesson as project } from "./python-12.mjs";
import { addItems as executionItems } from "./python-01-items.mjs";
import { addItems as structuresItems } from "./python-02-items.mjs";
import { addItems as functionsItems } from "./python-03-items.mjs";
import { addItems as objectsItems } from "./python-04-items.mjs";
import { addItems as debuggingItems } from "./python-05-items.mjs";
import { addItems as filesItems } from "./python-06-items.mjs";
import { addItems as environmentsItems } from "./python-07-items.mjs";
import { addItems as numpyItems } from "./python-08-items.mjs";
import { addItems as pandasItems } from "./python-09-items.mjs";
import { addItems as plotsItems } from "./python-10-items.mjs";
import { addItems as asyncItems } from "./python-11-items.mjs";
import { addItems as projectItems } from "./python-12-items.mjs";

const practical = {
  title: "Can you publish the longest wait in each queue?",
  prompt: "The support team needs a second view of the shift. Implement async def summarise(rows, limit) in shift_check.py. Consume a one-pass asynchronous source of dictionaries, such as iter_tickets from lesson 2.11. Return a dictionary mapping each queue to (ticket count, longest wait in whole minutes). Return an empty dictionary for an empty shift. Keep the input unchanged.",
  cases: `Page 1
{"ticket":"Q1", "queue":"access", "wait":0}
{"ticket":"Q2", "queue":"billing", "wait":6}
Page 2
{"ticket":"Q3", "queue":"access", "wait":9}

Trace a limit of 3, then a limit of 2.
Try Q2 in place of Q3. Try true in place of 0.

python -m unittest -v test_shift_check`,
  constraint: "Require exactly those three keys. Preserve nonblank text IDs and queue names exactly. Reject repeated IDs anywhere in the shift. Accept only nonnegative integers for waits and a positive integer for the limit. Exclude Booleans. Raise ValueError at the first violation, including the first row beyond the limit. Check the limit before reading. Propagate source failures and cancellation. Keep only IDs and per-queue state. Download the tests into your working folder and run them with Python 3.11 or later.",
  tests: "./examples/phase-02/test_shift_check.py",
  solution: "./examples/phase-02/shift_check.py",
  instructions: "Paste your implementation, test results, decision on each replay and a measured performance comparison. Use synthetic data only. The browser displays the rubric without running or saving your code.",
  rubric: [
    "Trace the count and maximum after each record. A new queue starts at zero. The zero-minute ticket contributes one observation.",
    "Use a fresh ID set for the whole call. Explain why clearing it between pages would permit a repeated ID in another queue. Show a test for a late duplicate and one for a Boolean.",
    "Consume the source once and stop on the first excess row. Demonstrate that an interrupted feed cannot return a partial report. Add a scripted page that times out after a valid first page.",
    "Run the downloaded tests, then connect the consumer to the scripted API. Record the interpreter, command, fixture size and result. Reproduce at least one failing case before correcting it.",
    "Compare streaming with collecting rows first. Time equivalent work on newly created sources at two sizes, repeat each measurement, check identical results and explain the storage needed for IDs. State what the timings exclude."
  ],
  workedDecision: "At limit 3, Q1 gives access (1, 0). Q2 adds billing (1, 6). Q3 changes access to (2, 9) because 9 exceeds 0. Publish only the completed shift. Reject the excess row at limit 2, the replay of Q2 and the Boolean duration. With n rows and k queues, expected dictionary and set work grows with n for short keys. Keeping n IDs plus k summaries still uses memory proportional to n + k. Streaming avoids an additional list of n records. A row limit cannot bound the bytes already downloaded for a page. The client also needs a response size policy."
};

export const phase02 = buildPhase("02-python", "Python for AI Engineering", [
  [execution, executionItems], [structures, structuresItems], [functions, functionsItems],
  [objects, objectsItems], [debugging, debuggingItems], [files, filesItems],
  [environments, environmentsItems], [numpy, numpyItems], [pandas, pandasItems],
  [plots, plotsItems], [asyncAPI, asyncItems], [project, projectItems]
], practical);
