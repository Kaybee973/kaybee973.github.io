export const lesson = {
  id: "python-report-project",
  title: "Practical Python Engineering Project",
  prerequisites: [
    "Use the script arguments, containers, functions and classes from 2.1–2.4. Review exceptions, resource ownership, file formats and environment reconstruction in 2.5–2.7.",
    "Bring the timing method from 2.8, the grouped means from 2.9, the plotting checks from 2.10 and the scripted page iterator from 2.11."
  ],
  objectives: [
    "Build a command-line program that accepts one shift from CSV, JSON or a local paginated API and applies one consistent validation policy.",
    "Trace totals through a one-pass accumulator, check the results with pandas and publish a chart with its underlying numbers.",
    "Demonstrate safe failure on corrupt, duplicated and incomplete input. Defend a memory and time trade-off with a reproducible experiment."
  ],
  html: `
<h2 id="report-contract">Agree on what one shift means</h2>
<p>A manager is about to move two agents from billing to access. The trigger is a report showing a five-minute mean wait for access and a three-minute mean for billing. An engineer sees an extra ticket in the shift log. It was answered immediately. A script treated the zero as missing. Before anyone changes staffing, rebuild the report so that an operator can check the counts and reproduce the results.</p>
<p>The source owner has supplied a corrected five-ticket snapshot. It uses the four complete tickets from <a href="?lesson=python-pandas">the pandas lesson</a>, confirms the wait for T5 as zero and leaves T6 outside this export. In a real handoff you would need evidence for that correction and for which records belong in the snapshot. Filling an unknown wait with zero on your own can hide delays.</p>
<pre><code>ticket,queue,wait
T1,access,2
T2,billing,5
T3,access,8
T4,billing,1
T5,access,0</code></pre>
<p>Write a <strong>contract</strong>, the conditions both producer and consumer agree to, before choosing data structures. One row represents one ticket during the shift. Its wait is the whole minutes from arrival to first reply. The source supplies this measurement. We do no timestamp arithmetic. Each input format must describe the same three fields.</p>
<table>
  <caption>Acceptance rules for this project</caption>
  <thead><tr><th scope="col">Field</th><th scope="col">Accept</th><th scope="col">Example to challenge</th></tr></thead>
  <tbody>
    <tr><th scope="row">ticket</th><td>Case-sensitive text containing 1–32 ASCII letters or digits. Unique across the entire shift.</td><td>Keep “001” and “1” distinct. Reject a second “001” even if its queue changed.</td></tr>
    <tr><th scope="row">queue</th><td>Exactly access or billing.</td><td>Investigate “Access ” with its capital and space before deciding whether it is an alias or a new queue.</td></tr>
    <tr><th scope="row">wait</th><td>Integer from 0 through 9,999. In CSV, one to four ASCII digits.</td><td>Reject a blank, a JSON string “3”, a Boolean flag and 2.5. CSV text 0003 represents 3 minutes.</td></tr>
  </tbody>
</table>
<p>Require a nonempty shift with exactly those fields on each row. For a local file require UTF-8 and at most 1,048,576 bytes, one mebibyte. Keep the whole job to at most 10,000 tickets. A caller can lower the row limit. Any error fails the run. This strict rule fits a small staffing report where dropping a slow case could change the decision. A system that tolerates partial data would need a separate policy for rejected records, visible counts and when to withhold a conclusion.</p>
<h3>Set up the project</h3>
<p>In a checkout work in <code>ai-engineering-lab/curriculum/examples/phase-02</code>. Alternatively save the following files together in one directory, keeping the names. Open a terminal there.</p>
<ul>
  <li>Save the inputs and supporting modules. <a href="./examples/phase-02/shift.csv" download>shift.csv</a>, <a href="./examples/phase-02/shift.json" download>shift.json</a>, <a href="./examples/phase-02/ticket_files.py" download>ticket_files.py</a> and <a href="./examples/phase-02/ticket_api.py" download>ticket_api.py</a>.</li>
  <li>Use these files to verify your build. <a href="./examples/phase-02/test_ticket_report.py" download>test_ticket_report.py</a>, <a href="./examples/phase-02/requirements-lock.txt" download>requirements-lock.txt</a> and <a href="./examples/phase-02/environment_check.py" download>environment_check.py</a>.</li>
  <li>Compare your solution with the reference implementation in <a href="./examples/phase-02/ticket_report.py" download>ticket_report.py</a>. Try the build steps below in your own file with that name first. Keep the reference and your version in separate directories.</li>
</ul>
<p>Use the isolated Python environment from 2.7. For a fresh offline run with the same Python version and platform, place the saved wheel files in <code>wheels</code>. Create a new environment with <code>python -m venv .report-env</code>. Activate it with <code>. .report-env/bin/activate</code> in a POSIX shell or <code>.\\.report-env\\Scripts\\Activate.ps1</code> in Windows PowerShell. If local wheel files are unavailable, follow the initial setup in 2.7 first.</p>
<pre><code>python -m pip install --no-index --find-links wheels -r requirements-lock.txt
python -m pip check
python environment_check.py requirements-lock.txt</code></pre>
<p>The supplied snapshot was checked on CPython 3.14.4 and Linux x86-64. Confirm the interpreter path and 12 matching pins. Matching versions establish a starting point. Your tests must still show that this input produces the intended output.</p>

<h2 id="report-ingestion">Connect three inputs to one validation policy</h2>
<p>A command-line interface (CLI) lets an operator automate the run. Use <a href="https://docs.python.org/3.14/library/argparse.html#mutual-exclusion">argparse mutual exclusion</a> to require a choice of source. Combining two exports of one shift risks counting everything twice. A file option carries a path. The API option is a flag that selects a local script with no external service.</p>
<pre><code>import argparse
from pathlib import Path

parser = argparse.ArgumentParser()
source = parser.add_mutually_exclusive_group(required=True)
source.add_argument("--csv", type=Path)
source.add_argument("--json", type=Path)
source.add_argument("--api", action="store_true")
parser.add_argument("--out", type=Path, required=True)
parser.add_argument("--max-rows", type=int, default=10000)
parser.add_argument("--expect", type=int)
args = parser.parse_args(["--api", "--out", "trial", "--expect", "5"])
print(args.api, args.csv, args.expect)  # True None 5</code></pre>
<p>The example supplies a list for a repeatable test. Call <code>parse_args()</code> in a script to read the actual arguments. The program takes the <code>--expect</code> count from an independent source such as the shift register. A limit of 10,000 only rules out oversized shifts. If the register counts five and a page disappears leaving two, the limit alone would allow publication.</p>
<pre><code>Source                     Conversion                  Shared steps
CSV file          → read one row, parse digits  ┐
JSON array        → load small list of objects  ├→ validate each row
Scripted API      → request page by cursor      ┘       ↓
                                                reject repeated IDs
                                                        ↓
                                                update queue totals
                                                        ↓
                                      end of input → reconcile → publish</code></pre>
<p>An <strong>adapter</strong> handles a source's peculiarities and supplies a uniform record. Implement <code>csv_records(source)</code> as a generator. Open the text file with <code>newline=""</code> so the <a href="https://docs.python.org/3.14/library/csv.html#csv.reader">CSV reader</a> handles quoted newlines. Require the header <code>ticket,queue,wait</code> in that order and exactly three cells in each row. With <code>strict=True</code> an unfinished quoted field causes a parsing error. Even a syntactically valid row can have the wrong width or units.</p>
<pre><code>ticket, queue, raw = cells
if not (1 &lt;= len(raw) &lt;= 4 and raw.isascii() and raw.isdecimal()):
    raise ValueError("expected 1 to 4 ASCII digits")
yield {"ticket": ticket, "queue": queue, "wait": int(raw)}</code></pre>
<p>Place this fragment inside the generator after the width check. Conversion comes after screening. Calling <code>int</code> directly would accept a plus sign or surrounding spaces. Leave the ID untouched. In <code>collect_file</code>, open the file inside a <code>with</code> block and fully consume the generator there. Returning the unread generator from inside that block would close the file before its first read.</p>
<p>For JSON, use <code>json.load(source, object_pairs_hook=unique_fields)</code> with the helper from <a href="?lesson=python-files">lesson 2.6</a>. The <a href="https://docs.python.org/3.14/library/json.html#json.JSONDecoder">decoder</a> gives the helper a list of name-value pairs for each object. Rejecting a repeated field at that point prevents a second wait from silently replacing the first. Check that the top level is a list. A JSON array loads in full before the first record check. Limit file size before decoding, assuming a stable local file. A row limit alone cannot bound the size of one huge field.</p>
<p>Use a shared <code>validate(row, position)</code> to check the exact keys, ID, queue and wait after conversion. Require <code>type(wait) is int</code> because Boolean values pass <code>isinstance(wait, int)</code>. Report the record position without dumping the body. Keep the position of a data row separate from physical file line numbers when quotes can span lines. The outer command catches expected input and access errors and calls <code>parser.error</code>. That prints a diagnostic on the error stream and exits with status 2.</p>
<h3>Trace the asynchronous boundary</h3>
<pre><code>async def collect_api(api, max_rows=10000, expect=None):
    shift = Shift(max_rows)
    async for row in iter_tickets(api, timeout=2.0, max_pages=100):
        shift.add(row)
    return shift.finish(expect)</code></pre>
<p>The CLI drives this coroutine with <code>asyncio.run</code>. A single <code>Shift</code> object survives every suspension. When the first row beyond the limit is delivered, <code>shift.add</code> rejects it immediately. No subsequent page is requested, even if the current one contains a continuation. The first request carries cursor <code>None</code>. Its two rows are followed by the cursor <code>"second"</code>. The next request returns three rows and a null continuation. Only then can the loop finish. An empty intermediate page with a continuation would still require another request. A timed-out request or a cursor cycle stops the job. The two seconds apply per request. A separate whole-run deadline would be needed for an operator waiting for an answer within two seconds.</p>
<p>At most one page request is in flight because each request needs a cursor from its predecessor. The scripted pages are small and fixed in memory. A real client also needs response byte limits, stable snapshot semantics and explicit rules for retrying or restarting. A count check cannot distinguish the intended five IDs from four correct IDs and one unexpected replacement.</p>

<h2 id="report-aggregate">Prove which measurements contribute</h2>
<p>Start with a sheet of paper and make one column per queue. In each cell record a pair <code>(ticket count, total wait in minutes)</code>. The first accepted ticket for a queue starts from (0, 0). Increase the first number by one and add the wait to the second number.</p>
<table>
  <caption>State after every successful insertion</caption>
  <thead><tr><th scope="col">New ticket</th><th scope="col">Access</th><th scope="col">Billing</th><th scope="col">Distinct IDs</th></tr></thead>
  <tbody>
    <tr><th scope="row">T1, 2 min</th><td>(1, 2)</td><td>Absent</td><td>1</td></tr>
    <tr><th scope="row">T2, 5 min</th><td>(1, 2)</td><td>(1, 5)</td><td>2</td></tr>
    <tr><th scope="row">T3, 8 min</th><td>(2, 2 + 8) = (2, 10)</td><td>(1, 5)</td><td>3</td></tr>
    <tr><th scope="row">T4, 1 min</th><td>(2, 10)</td><td>(2, 5 + 1) = (2, 6)</td><td>4</td></tr>
    <tr><th scope="row">T5, 0 min</th><td>(3, 10 + 0) = (3, 10)</td><td>(2, 6)</td><td>5</td></tr>
  </tbody>
</table>
<p>After any row, the queue counts must sum to the number of distinct IDs. This is an <strong>invariant</strong>, a condition that holds throughout the computation. The final counts give 3 + 2 = 5. The arithmetic mean divides total minutes by tickets. Access has 10 ÷ 3 ≈ 3.33 minutes and billing has 6 ÷ 2 = 3. Overall use (10 + 6) ÷ (3 + 2) = 16 ÷ 5 = 3.2 minutes. An equal average of the queue means gives about 3.17 minutes, giving two billing tickets as much influence as three access tickets. Retain integer totals for combining groups and round only for display.</p>
<h3>Build the accumulator before the chart</h3>
<p>Let <code>Shift.__init__</code> initialise an empty set <code>seen</code>, an empty dictionary <code>groups</code> and a validated limit from 1 to 10,000. Place this method inside that class. The argument <code>row</code> is a candidate, so every rejection occurs before changing the accumulated state.</p>
<pre><code>def add(self, row):
    position = len(self.seen) + 1
    if position &gt; self.max_rows:
        raise ValueError("row budget exceeded")
    ticket, queue, wait = validate(row, position)
    if ticket in self.seen:
        raise ValueError(f"duplicate ticket at record {position}")
    self.seen.add(ticket)
    count, total = self.groups.get(queue, (0, 0))
    self.groups[queue] = count + 1, total + wait</code></pre>
<p>A duplicate on another page is still in <code>seen</code>. When the cap is five, the sixth candidate reveals overflow. Returning after the fifth row would silently truncate a longer file. Write <code>finish(expect)</code> to reject empty input and an unexpected count. Build one dictionary of metrics per observed queue and one for the whole shift. An absent queue has no mean. Publishing a zero for it would suggest observed instant service.</p>
<h3>Check with an independent implementation</h3>
<p>For the small validated fixture, <a href="https://pandas.pydata.org/docs/user_guide/groupby.html#aggregation">pandas grouping</a> can check the loop. The five rows and three fields form a 5 × 3 table. Group by queue and reduce the wait column to three measurements for each of two groups. The result has two rows and three columns with queue labels in the index.</p>
<pre><code>from pathlib import Path
import json
import pandas as pd
from ticket_report import aggregate

rows = json.loads(Path("shift.json").read_text(encoding="utf-8"))
result = aggregate(rows, expect=5)
check = pd.DataFrame(rows).groupby("queue")["wait"].agg(["size", "sum", "mean"])
print(check)
print(result["overall"])</code></pre>
<p>Compare labels, counts, totals and means, as in <code>test_independent_grouping_on_checked_fixture</code>. Reverse the input to the manual path to test order independence. Agreement across two aggregation algorithms still leaves shared input mistakes possible. Keep the hand calculation as a third check.</p>

<h2 id="report-publication">Publish one consistent result</h2>
<p>Make the report useful to a person reading the chart and to a program checking the numbers. The JSON has <code>overall</code> and <code>queues</code> objects. Each metrics object contains <code>tickets</code>, <code>total_minutes</code> and <code>mean_minutes</code>. A downstream job can recompute the mean from the first two values. The chart compares categories, so draw separate bars from zero. A connecting line could suggest a time sequence.</p>
<pre><code>groups = report["queues"]
labels = [f"{name} (n={group['tickets']})" for name, group in groups.items()]
means = [group["mean_minutes"] for group in groups.values()]
axis.bar(labels, means)
axis.set(title="Observed shift", xlabel="Queue and ticket count",
         ylabel="Mean wait (minutes)", ylim=(0, None))</code></pre>
<p>The two lists traverse the same ordered dictionary, keeping each label beside its own height. The letter n is the number of observed tickets. <a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.bar.html">Matplotlib bars</a> encode the mean wait by height, so a lower bound of 2.9 minutes would greatly exaggerate this small gap. Save the figure as PNG and close it in <code>finally</code> even on a disk error.</p>
<pre><code>temporary directory in output parent
└── bundle/
    ├── report.json    written first
    └── waits.png      written second
            ↓ rename bundle once both writes succeed
run-csv/               final directory used by the reader</code></pre>
<p>Use a dedicated temporary location per run. If the chart fails after JSON is written, remove the temporary contents and leave the requested output name absent. In the example <code>publish</code> checks for a fresh name, builds both files in a <code>TemporaryDirectory</code> and uses <a href="https://docs.python.org/3.14/library/pathlib.html#pathlib.Path.rename">Path.rename</a> inside the same local filesystem. This design assumes a single writer and a filesystem with atomic directory rename. Readers open the final name only. Power-loss durability and competing writers need further engineering. A preliminary existence check cannot reserve a name against another process.</p>
<h3>Run the acceptance scenario</h3>
<pre><code>python ticket_report.py --help
python ticket_report.py --csv shift.csv --out run-csv --expect 5
python ticket_report.py --json shift.json --out run-json --expect 5
python ticket_report.py --api --out run-api --expect 5
python -m unittest -v test_ticket_report</code></pre>
<p>Use fresh output names for each rerun. Expect a success message for five tickets each time and the same metrics in all three reports. Open <code>run-api/waits.png</code>. Access should be slightly taller than billing with sample counts three and two. The observed gap is about one third of a minute, or roughly 20 seconds. Five tickets provide little evidence about tomorrow's load, case difficulty or the effect of moving staff. Request more shifts and comparable case mixes before making that decision.</p>
<p>Try <code>python ticket_report.py --api --out too-many --max-rows 4</code> with a fresh name. The command should report a row budget error, exit with status 2 and leave no <code>too-many</code> directory. A scheduler can use this nonzero status to stop downstream work. It must also associate reports with the correct run so yesterday's result cannot pass as today's.</p>

<h2 id="report-verification">Test failures and measure the trade-off</h2>
<h3>Debug a result that looks plausible</h3>
<p>In a copy of <code>Shift.add</code>, insert <code>if not wait: return</code> just after validation. The zero at position five now vanishes. Without an expected count the access mean rises to 10 ÷ 2 = 5 and the overall mean to 16 ÷ 4 = 4. Both totals remain unchanged. Reproduce with one zero-wait row, compare <code>len(self.seen)</code> before and after, and remove the truth-value shortcut. Reject missing data in the validator. Add a regression test that the single ticket gives count one, total zero and mean zero.</p>
<p>Test at several boundaries. Use tiny direct method calls to isolate a bad field. Exercise two pages with an ID repeated across them to catch a reset of the set. Inject a final-page error and a failed PNG write to check cleanup. Run the actual CLI against a fresh directory to cover imports, arguments and permissions. Different failures can otherwise produce the same missing file.</p>
<h3>Measure what streaming saves</h3>
<p>For n valid rows of bounded width, set membership and dictionary updates take constant time on average per row. One pass therefore takes expected O(n) time. Two queues take at most two count-total pairs. Exact duplicate detection keeps n distinct IDs, so working storage grows as O(n). Collecting all row dictionaries into a list adds another cost that also grows with n. Measure whether that extra storage matters.</p>
<p>Save this experiment beside the program and run it in a fresh Python process. Each trial starts from the same in-memory CSV text, constructs a new reader and checks the same records. The remainder <code>i % 10</code> cycles through 0 to 9. The <code>keep</code> flag chooses whether to build a list before validation. <code>StringIO</code> presents a string as an open text stream.</p>
<pre><code>from io import StringIO
from timeit import repeat
import tracemalloc
from ticket_report import aggregate, csv_records

def trial(text, keep):
    with StringIO(text) as source:
        rows = csv_records(source)
        return aggregate(list(rows) if keep else rows)

for n in (1000, 10000):
    text = "ticket,queue,wait\\n" + "".join(
        f"T{i},access,{i % 10}\\n" for i in range(n)
    )
    assert trial(text, False) == trial(text, True)
    for keep in (False, True):
        times = repeat(lambda: trial(text, keep), number=3, repeat=5)
        tracemalloc.start()
        trial(text, keep)
        _, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
        print(n, keep, times, round(peak / 1024))</code></pre>
<p>Each of the five <a href="https://docs.python.org/3.14/library/timeit.html#timeit.repeat">timeit results</a> measures three complete trials in seconds. Divide the smallest by three for an estimate under favourable conditions. Multiply by 1,000 for milliseconds. A separate untimed run uses <a href="https://docs.python.org/3.14/library/tracemalloc.html#tracemalloc.get_traced_memory">tracemalloc</a> to observe peak traced Python allocations. Divide bytes by 1,024 for kibibytes (KiB). The original input text already exists before tracing starts. These measurements include the text stream, parsing and aggregation. They exclude reading from disk, rendering and startup, and peak traced allocations cover only part of the process's memory.</p>
<table>
  <caption>Example run on Linux with CPython 3.14.4. Your timings and allocations will vary.</caption>
  <thead><tr><th scope="col">Rows</th><th scope="col">Keep list</th><th scope="col">Best three trials together</th><th scope="col">Peak KiB</th></tr></thead>
  <tbody>
    <tr><td>1,000</td><td>False</td><td>0.00577 s</td><td>148</td></tr>
    <tr><td>1,000</td><td>True</td><td>0.00557 s</td><td>359</td></tr>
    <tr><td>10,000</td><td>False</td><td>0.07055 s</td><td>1,559</td></tr>
    <tr><td>10,000</td><td>True</td><td>0.06429 s</td><td>3,995</td></tr>
  </tbody>
</table>
<p>For 10,000 rows, streaming took about 0.07055 ÷ 3 × 1,000 = 23.52 ms per trial at best. The list took about 21.43 ms. Streaming saved 3,995 − 1,559 = 2,436 KiB of traced peak allocations here. Choose it for the lower peak and early stopping in this one-pass job. A job needing repeated inspection might justify retaining the rows. Repeat at relevant sizes and time the real end-to-end job before promising a deadline.</p>

<h2 id="report-practice">Project review and revision</h2>
<ol>
  <li>Implement the three adapters and accumulator. Before looking at the reference, predict the state after T3 and after T5. Test both with <code>Shift.add</code> and <code>finish</code>.</li>
  <li>Replace the final JSON wait with <code>false</code> in a copy. Then restore it and replace T5's ID with T1. Write separate tests that identify the broken contract and prevent publication.</li>
  <li>Make the second API page fail with status 503. Record the calls, process result and directory contents. Explain why publishing the first page could mislead.</li>
  <li>Adapt the program for a second measure, the count of tickets waiting at least five minutes per queue. Test the exact threshold with all three sources. Verify the original report still agrees with the hand calculation on its existing fields.</li>
  <li>Assemble your code, tests, exact reconstruction commands, platform and input version, a chart with a textual summary, raw benchmark results and a short decision note for self-review.</li>
</ol>
<details class="details"><summary>Check your reasoning and review your submission</summary>
<p>After T3, access has two tickets totalling ten minutes and billing has one totalling five. The zero wait changes the access count to three at T5. A Boolean fails the type check. A second T1 fails the shift-wide uniqueness check even with the correct row count. With a 503 on the second request, the cursors attempted are <code>[None, "second"]</code>. The CLI should exit 2 with no published directory. The first page alone gives access two minutes and billing five, reversing their order.</p>
<p>For the extension, initialise a separate counter per observed queue and add one for <code>wait &gt;= 5</code>. Access has T3 and billing has T2. A strict greater-than condition loses T2. Include one control case at four minutes.</p>
<p>Give one point each for equivalent inputs with hand-checked totals, tested failure and cleanup, correctly labelled evidence, repeatable environment and a defensible measured decision. Aim for all five. Rework any failed area before relying on the report. A suitable note might read “The access mean exceeds billing by about 20 seconds for five tickets. We will collect additional comparable shifts before moving staff. Streaming saved about 2,436 KiB in this 10,000-row experiment. Its ID set still grows, so we keep the input cap.”</p>
</details>
<p><strong>Revision.</strong> Define the row unit and acceptable values. Convert at the source boundary. Check identity across the whole run. Preserve sums and counts. Reconcile against independent evidence. Publish a complete pair of outputs and test the failure path. Measure the costs that affect the decision.</p>
`
};
