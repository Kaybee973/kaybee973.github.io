export const lesson = {
  id: "data-pipeline",
  title: "Feature and Dataset Pipeline",
  prerequisites: [
    "Review 3.2 on join cardinality and window functions, 3.3 on replaying observations and 3.4 on quality checks and what was knowable at decision time.",
    "Use the Python environment from 2.7. The job uses pandas 3.1.2 and the sqlite3 module included with the tested Python 3.14.4 installation. All data are synthetic."
  ],
  objectives: [
    "Reconstruct the exact measurements a support service could see when deciding whether to request help.",
    "Build equivalent feature rows using a Python loop, a SQLite query and a pandas transformation. Locate a difference down to a ticket and field.",
    "Assign decisions to fixed chronological splits and identify information that must stay outside the model.",
    "Rebuild a versioned dataset, interpret the evidence in its manifest and test that a failed run preserves the last good result."
  ],
  html: `
<h2 id="pipeline-cutoff">Reconstruct the information available to a supervisor</h2>
<p>At minute 10 a supervisor must decide whether to send a second agent to help with ticket A. An export assembled after the shift says the ticket was in billing at minute 9. The screen at minute 10 still said access. Which value should a model have seen? Choosing billing in the training data would let the model use a fact the service could only read at minute 12. The same mistake could affect a historical dashboard used to decide how well the supervisor did.</p>
<p>A <strong>pipeline</strong> is a sequence of steps with specified inputs, outputs and checks. This one converts many observations into one row per decision. A <strong>feature</strong> is an input we might offer a model. We want to forecast whether a ticket will need extra help in the next five minutes. This job builds the feature side. Separate independent reviews would have to supply the actual outcomes before training. The <a href="?lesson=ai-ml-lifecycle#validation">Phase 1 independence checks</a> still apply.</p>
<figure>
<pre tabindex="0" aria-label="Pipeline from two frozen inputs to one release">observations ─┐
              ├→ match ticket → select visible snapshots → count and rank
decisions ────┘                                                    ↓
JSON bundle ← check evidence ← assign by decision time ← one row per ticket</pre>
<figcaption>Two frozen inputs feed the job. A decision supplies its own clock boundary. A missing history blocks release even when every other ticket succeeds.</figcaption>
</figure>
<p>The observation key is <code>event_id</code>. A <strong>snapshot</strong> is a complete observation of one ticket. Each later observation gets a new key, including a correction of the same observation time. The latest visible snapshot supplies the queue and the last reported wait. An unknown wait means no usable measurement on that snapshot. Carrying forward an older value would change the meaning of the feature.</p>
<p>Every clock below counts whole minutes from one agreed UTC origin. <code>event_minute</code> is when a state was observed. <code>available_minute</code> is when the decision service could first read that observation. <code>cutoff_minute</code> identifies the decision boundary. This service decides at the end of the named minute, after all arrivals marked with that minute. If the real system has only coarse timestamps and cannot guarantee this ordering, obtain finer ordering evidence or use an earlier safe boundary.</p>
<table>
  <caption>Input one. Nine snapshots in EVENTS, with waits in whole minutes</caption>
  <thead><tr><th scope="col">Event</th><th scope="col">Ticket</th><th scope="col">Queue</th><th scope="col">Observed</th><th scope="col">Available</th><th scope="col">Wait</th></tr></thead>
  <tbody>
    <tr><th scope="row">e01</th><td>A</td><td>access</td><td>3</td><td>4</td><td>Unknown</td></tr>
    <tr><th scope="row">e02</th><td>A</td><td>access</td><td>8</td><td>10</td><td>5</td></tr>
    <tr><th scope="row">e03</th><td>A</td><td>billing</td><td>9</td><td>12</td><td>6</td></tr>
    <tr><th scope="row">e04</th><td>B</td><td>billing</td><td>13</td><td>13</td><td>0</td></tr>
    <tr><th scope="row">e05</th><td>C</td><td>access</td><td>17</td><td>18</td><td>4</td></tr>
    <tr><th scope="row">e06</th><td>C</td><td>billing</td><td>17</td><td>19</td><td>Unknown</td></tr>
    <tr><th scope="row">e07</th><td>C</td><td>access</td><td>16</td><td>20</td><td>3</td></tr>
    <tr><th scope="row">e08</th><td>D</td><td>billing</td><td>27</td><td>30</td><td>8</td></tr>
    <tr><th scope="row">e09</th><td>D</td><td>access</td><td>31</td><td>31</td><td>9</td></tr>
  </tbody>
</table>
<p>Input two, <code>DECISIONS</code>, records the ticket and cutoff for A at 10, B at 19, C at 20 and D at 30. A decision must come from an independent decision log. If we choose decision times by looking up the eventual escalations, the sampling procedure itself can reveal the outcome. This exercise assumes one decision per ticket. The same service might make many decisions over a ticket's life. That would require a separate decision ID and separate counts for each decision.</p>
<p>Work through one ticket at a time. First match the ticket. Then keep a snapshot only when <em>both</em> times are at or before that ticket's cutoff. Count the surviving snapshots, including those with unknown waits. Choose the largest observation time among the survivors. For equal observation times prefer the later availability time. The fixture contract breaks a remaining tie by the largest event ID in case-sensitive text order. That final rule makes a tie repeatable. In a service where IDs have no authority to resolve conflicting states, require a source revision number or reject the conflict.</p>
<pre tabindex="0" aria-label="Visibility at A's cutoff">minute        3  4           8  9 10      12
e01           ●──✓                 │
e02                          ●─────✓
e03                             ●──│──────✓
                                   ↑
                                 cutoff
● observation     ✓ first readable by the service</pre>
<p>For A, e01 and e02 are visible. Observation e02 reaches the service exactly at 10, so include it. Observation e03 is newer, but 12 is greater than 10. A's count is two, its queue is access and its reported wait is 5. The feature <code>age_minutes</code> measures how old the latest visible observation was at decision time. Subtract the observation minute from the cutoff, giving 10 − 8 = 2 minutes. Subtracting availability instead would give 10 − 10 = 0, the time since the service received the snapshot. These quantities answer different questions.</p>
<details class="details"><summary>Predict C's queue, count, wait and age before checking</summary>
<p>All three snapshots for C were available by 20. The maximum observation minute is 17. Between e05 and e06, the later availability time is 19, so e06 wins. Event e07 arrived last but describes minute 16. C's queue is billing, count 3, wait unknown and age 20 − 17 = 3 minutes. Taking the most recently received row would incorrectly choose access and report 3 minutes of wait.</p>
</details>

<h2 id="pipeline-equivalence">Prove three implementations agree at the decision boundary</h2>
<p>Download <a href="./examples/phase-03/ticket_pipeline.py" download>ticket_pipeline.py</a> and <a href="./examples/phase-03/test_ticket_pipeline.py" download>test_ticket_pipeline.py</a> into one working folder. The fixture is inside the first file. Use the <a href="./examples/phase-02/requirements-lock.txt" download>Phase 2 package versions</a> from <a href="?lesson=python-environments#env-offline">the environment exercise</a>. Run the Python examples in order from a separate file in this folder.</p>
<p>Look at the contract before the computation. <code>validate</code> checks two nonempty lists, their exact fields, ASCII letters and digits in IDs, unique event IDs and one decision per ticket. A and a are distinct. Queues must be access or billing. Clocks and measured waits must be nonnegative integers fitting the signed 64-bit representation shared with SQLite. The code rejects Booleans, impossible clock order and duplicates before joining. An upstream replay should have reconciled repeated deliveries. Here a duplicate would silently inflate the count.</p>
<h3>Work from a plain Python loop</h3>
<pre><code>import ticket_pipeline as job

job.validate(job.EVENTS, job.DECISIONS)
for decision in job.DECISIONS:
    ticket = decision["ticket_id"]
    cutoff = decision["cutoff_minute"]
    visible = []
    for event in job.EVENTS:
        if event["ticket_id"] != ticket:
            continue
        if event["event_minute"] &lt;= cutoff and event["available_minute"] &lt;= cutoff:
            visible.append(event)
    if not visible:
        raise ValueError("decision has no visible history")
    latest = max(visible, key=lambda e: (
        e["event_minute"], e["available_minute"], e["event_id"]
    ))
    print(ticket, latest["event_id"], len(visible),
          cutoff - latest["event_minute"], latest["wait_minutes"])</code></pre>
<p>Each outer pass creates an empty list. The inner pass examines every snapshot and appends only matches. The small function following <code>lambda</code> supplies a tuple to <code>max</code>. Python compares its first entries, then compares the second entries only on a tie, then the third. The download's <code>manual_features</code> also saves the queue and sorts results by cutoff and ticket ID. The reference implementation is intentionally easy to inspect.</p>
<table>
  <caption>Expected feature rows. The event ID records the source of the selected state.</caption>
  <thead><tr><th scope="col">Ticket</th><th scope="col">Cutoff</th><th scope="col">Event</th><th scope="col">Queue</th><th scope="col">Visible count</th><th scope="col">Age (min)</th><th scope="col">Wait (min)</th></tr></thead>
  <tbody>
    <tr><th scope="row">A</th><td>10</td><td>e02</td><td>access</td><td>2</td><td>10 − 8 = 2</td><td>5</td></tr>
    <tr><th scope="row">B</th><td>19</td><td>e04</td><td>billing</td><td>1</td><td>19 − 13 = 6</td><td>0</td></tr>
    <tr><th scope="row">C</th><td>20</td><td>e06</td><td>billing</td><td>3</td><td>20 − 17 = 3</td><td>Unknown</td></tr>
    <tr><th scope="row">D</th><td>30</td><td>e08</td><td>billing</td><td>1</td><td>30 − 27 = 3</td><td>8</td></tr>
  </tbody>
</table>
<p>Check the totals at each stage. The matching join gives 3 + 1 + 3 + 2 = 9 rows. Two fail the clock tests, leaving 9 − 2 = 7. The per-ticket counts sum to 2 + 1 + 3 + 1 = 7. Selection then returns four rows. Among the four waits, three are measured, totalling 5 + 0 + 8 = 13 minutes. Three out of four means (3 ÷ 4) × 100 = 75% measured. If a team reported the mean of measured waits, it would be 13 ÷ 3 ≈ 4.33 minutes. Filling the unknown with zero would reduce that to 13 ÷ 4 = 3.25.</p>
<h3>Translate the loop to SQLite</h3>
<p>Open <code>QUERY</code> in the download. The following SQL shows the selection logic. The downloaded query also projects the output columns in the expected shape.</p>
<pre><code>WITH ranked AS (
    SELECT ticket_id, cutoff_minute, event_id, queue, wait_minutes,
           cutoff_minute - event_minute AS age_minutes,
           COUNT(*) OVER (PARTITION BY ticket_id) AS visible_count,
           ROW_NUMBER() OVER (
               PARTITION BY ticket_id
               ORDER BY event_minute DESC, available_minute DESC, event_id DESC
           ) AS position
    FROM events JOIN decisions USING (ticket_id)
    WHERE event_minute &lt;= cutoff_minute AND available_minute &lt;= cutoff_minute
)
SELECT * FROM ranked WHERE position = 1
ORDER BY cutoff_minute, ticket_id</code></pre>
<p>The inner query matches tickets and filters time before the window functions run. A window lets each row use its group while retaining individual values. <code>COUNT(*)</code> counts every visible snapshot. <code>COUNT(wait_minutes)</code> would skip unknown waits. This count window has no ordering, so every row for C carries 3. The separate ranking window uses descending order, putting the largest tuple first. The outer query retains position 1. Its final ordering controls file order. An inner join can silently lose an unmatched decision, so <code>checked_output</code> compares the entire ordered list of cutoff and ticket pairs with the requested decisions. [<a href="https://www.sqlite.org/windowfunctions.html">SQLite window functions</a>]</p>
<h3>Translate the same rules to pandas</h3>
<p>Read <code>pandas_features</code> alongside the <a href="?lesson=python-pandas#frame-joins">join checks from 2.9</a>. An event table may have many snapshots for a ticket. The decision side must be unique. The relevant lines after a validated merge are below. The code uses the shared names from the module.</p>
<pre><code>import pandas as pd

columns = {name: [e[name] for e in job.EVENTS] for name in job.EVENT_FIELDS}
columns["wait_minutes"] = pd.array(columns["wait_minutes"], dtype="Int64")
frame = pd.DataFrame(columns).merge(
    pd.DataFrame(job.DECISIONS), on="ticket_id", validate="many_to_one"
)
visible = frame.loc[(frame.event_minute &lt;= frame.cutoff_minute)
                    &amp; (frame.available_minute &lt;= frame.cutoff_minute)].copy()
visible["visible_count"] = visible.groupby("ticket_id")["event_id"].transform("size")
latest = visible.sort_values(list(job.ORDER)).drop_duplicates("ticket_id", keep="last")
print(latest.sort_values(["cutoff_minute", "ticket_id"])[["ticket_id", "event_id"]])</code></pre>
<p>Capital-I <code>Int64</code> stores integer minutes alongside a missing marker. Construct it before creating the frame so that a column containing an unknown cannot first round a very large integer through floating point. The merge checks the right side. The mask keeps seven rows. <code>transform("size")</code> puts the group count beside each visible event. Ascending order followed by <code>keep="last"</code> chooses the same tuple as descending order followed by position 1. The saved row comes from one observation. Independently taking the last present value of each field could combine e06's billing queue with a wait of 4 from e05. [<a href="https://pandas.pydata.org/docs/user_guide/integer_na.html">Nullable integers</a>] [<a href="https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html">Merge checks</a>] [<a href="https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html">Keeping a row after sorting</a>]</p>
<p>Four decisions scanning nine events require 4 × 9 = 36 ticket comparisons in the simple loop. Doubling both sides gives 8 × 18 = 144 comparisons. The temporary visible list grows with the largest matching history. A dictionary of histories keyed by ticket could avoid searching unrelated tickets. The pandas approach materialises tables and sorts surviving rows in memory. SQLite can use disk-backed tables and indexes in a larger job. This example uses an in-memory database. Measure the actual plan and memory budget before scaling. Running three complete paths is a useful fixture check. On a large release, consider independent checks on a representative sample alongside full coverage checks.</p>

<h2 id="pipeline-split">Assign decisions to reproducible time windows</h2>
<p>Choose boundaries before evaluating results. Suppose a service expects to make future decisions on tickets it has never seen. We will practise on earlier decisions, choose a candidate with the next group and reserve the latest period for a final check. A <strong>deterministic split</strong> returns the same assignments whenever the input decisions and rule stay fixed. The order of rows in the export must have no effect.</p>
<pre tabindex="0" aria-label="Fixed split windows in minutes">train                  validation           test
0 ─── A10 ─── B19  │  20 C ───────── 29 │  30 D ───→
       cutoff &lt; 20 │  20 ≤ cutoff &lt; 30  │  cutoff ≥ 30</pre>
<p>Assign by the decision cutoff. C's selected observation occurred at 17, but its decision at 20 belongs in validation. Sending it to training by observation time would move a later decision across the boundary. D at 30 enters test. Each ticket contributes once and cannot cross groups here. In a real help desk, many ticket IDs might describe one outage. If the goal is to generalise to unseen outages, keep incident groups separate too. For a group spanning time windows, a conservative policy is to set it aside and report the loss of coverage.</p>
<pre><code>bundle = job.build(job.EVENTS, job.DECISIONS)
print([(row["ticket_id"], row["split"]) for row in bundle["rows"]])
# [('A', 'train'), ('B', 'train'), ('C', 'validation'), ('D', 'test')]</code></pre>
<p>The feature operations so far use only each ticket's eligible history. A transformation that learns from other rows must wait until the split. Suppose we replace missing waits with the training mean. Training supplies 5 and 0, so the learned value is (5 + 0) ÷ 2 = 2.5 minutes. Use that stored value for C in a separate model input, keeping an indicator of its missing measurement. Computing 4.33 across all measured waits would let D's test data influence validation. Preserve the raw nullable column in the dataset. [<a href="https://scikit-learn.org/stable/common_pitfalls.html#data-leakage">Fitting preprocessing without leakage</a>]</p>
<p>There is another clock for supervised training. The answer to “needed help in the next five minutes” for B at 19 might require observing through 19 + 5 = 24, plus review time. It cannot train a model supposed to be frozen by minute 20. Require evidence that labels were available by the training freeze, reserve a gap where appropriate and count withheld examples. The example bundle has features and no outcomes. Its tiny partitions demonstrate mechanics and cannot justify a performance estimate. Keep identifiers, source event, cutoff and split as audit metadata. Choose model inputs deliberately, especially if queue assignment or observation frequency itself changes when agents intervene.</p>

<h2 id="pipeline-manifest">Give a rebuild enough evidence to explain a difference</h2>
<p>A <strong>manifest</strong> is a description of one dataset release. This job stores the manifest and rows together. Its contract identifier, <code>support-snapshots-v2</code>, records the whole-minute convention from 3.1. A v1 reader would expect seconds. A reviewer can identify the contract, Python source, runtime versions, both input collections, split boundaries, partition counts, missing waits and output content. A digest is a short fingerprint computed from bytes. Here <code>sha256</code> takes bytes and <code>hexdigest()</code> expresses the result as text. Matching fingerprints are strong evidence of matching bytes. They cannot establish whether a feature was legitimate at a decision time.</p>
<pre><code>print(bundle["manifest"]["split_counts"])
print(bundle["manifest"]["missing_waits"])  # 1
print(bundle["manifest"]["rows_sha256"][:12])  # 05638d8a3ade
replayed = job.build(job.EVENTS[::-1], job.DECISIONS[::-1])
print(job.encode(bundle) == job.encode(replayed))  # True</code></pre>
<p>A dictionary can contain identical facts in a different key order. A list can arrive in a different row order. The job separately sorts each input by its unique key, orders feature rows by cutoff then ticket and serialises object keys in sorted order. It uses compact JSON and UTF-8. Python's <code>None</code> becomes JSON <code>null</code>. Each digest describes the resulting logical collection. Keep source file fingerprints separately if exact incoming bytes matter. The displayed twelve characters help locate a run. Compare the full digest when checking equality. [<a href="https://docs.python.org/3/library/json.html#json.dumps">JSON serialisation options</a>] [<a href="https://docs.python.org/3/library/hashlib.html">Python digest examples</a>]</p>
<p>The output digest covers only the ordered feature rows, including their split names. Embedding a digest of an entire bundle inside itself would change the very bytes being checked. Run timestamps and execution IDs belong in a separate run log so a replay can produce identical content. Keep the actual approved source snapshot and dependency lock with access controls and a retention policy. A fingerprint cannot reconstruct deleted inputs or make private records anonymous.</p>
<details class="details"><summary>Predict the change if e03 is corrected from 6 to 7 minutes</summary>
<p>The events fingerprint changes. The decisions fingerprint stays fixed. The source in this exercise is held fixed by changing a copy of the list in memory. Event e03 is unavailable for A's decision, so the feature rows and their fingerprint stay identical. The whole bundle changes because the manifest describes a different input. Editing the Python file itself also changes its source fingerprint.</p>
</details>

<h2 id="pipeline-gates">Decide whether to release or investigate</h2>
<p>A <strong>validation gate</strong> is a check with a defined consequence. A logged warning alone cannot protect the published file. Run the following commands in a scratch folder with the two downloaded files. Choose a disposable output name. Each successful run replaces the named JSON file.</p>
<pre tabindex="0"><code>python -m unittest -v test_ticket_pipeline
python ticket_pipeline.py features.json
python ticket_pipeline.py replay.json
python -c "from pathlib import Path as P; print(P('features.json').read_bytes() == P('replay.json').read_bytes())"</code></pre>
<p>Expect ten passing tests, two summaries showing nine events and four decisions, and <code>True</code> under the same source and environment. The job checks agreement across implementations before assigning splits. It requires increasing boundaries and at least one row in each partition. It serialises the complete bundle, writes to a temporary directory beside the destination, then replaces the destination in one step. This assumes one writer and a local filesystem with atomic replacement. Production jobs also need coordination between writers, storage-specific recovery and a way to detect stale releases. [<a href="?lesson=python-files#files-publish">Local publication in lesson 2.6</a>]</p>
<table>
  <caption>Interpret a gate before changing it</caption>
  <thead><tr><th scope="col">Evidence</th><th scope="col">Investigation</th><th scope="col">Decision</th></tr></thead>
  <tbody>
    <tr><th scope="row">Duplicate event ID</th><td>Compare payloads and delivery history. An exact replay and a conflicting correction need different remedies.</td><td>Block this snapshot. Resolve identity upstream and rerun.</td></tr>
    <tr><th scope="row">A decision has no visible history</th><td>Check both clocks, upstream completeness and ticket spelling. A late first record may be genuine.</td><td>Block under this contract. A fallback for new tickets would need a separate tested policy.</td></tr>
    <tr><th scope="row">Equal row counts but different fields</th><td>Compare the first mismatched ticket and its candidate events. Check ranking order, missing values and the count window.</td><td>Keep the previous dataset and investigate before trusting either calculation.</td></tr>
    <tr><th scope="row">Empty test set</th><td>Review the export window, cutoff units and extraction log.</td><td>Obtain the intended period. Moving a boundary to make the gate pass changes the experiment.</td></tr>
    <tr><th scope="row">One missing wait</th><td>The selected C snapshot explicitly has no measurement.</td><td>Record the count. The current contract permits it. A model requiring complete inputs needs its own gate.</td></tr>
  </tbody>
</table>
<p>Agreement is useful but fallible. All three paths could share the same mistaken cutoff definition. The hand-calculated fixture is an independent expectation. A second kind of test changes the input in a way that should preserve certain outputs. For example, append an observation of A at 10 made available at 11. The events fingerprint must change. A's features must remain unchanged. A failure suggests that future data affected selection or counting.</p>

<h2 id="pipeline-practice">Practise a release decision</h2>
<ol>
  <li>Change A's decision to minute 9 in a copy of the decisions. Compute A's visible count, source, age and wait before calling all three engines.</li>
  <li>In a scratch copy of the SQL, replace <code>COUNT(*)</code> with <code>COUNT(wait_minutes)</code>. Predict which tickets fail, run the fixture tests and explain why the selected event IDs still look plausible.</li>
  <li>Rebuild with <code>validation_start=19</code>. Then restore 20 and request <code>test_start=31</code>. Predict the new counts, which fingerprints can change and whether a new file should appear.</li>
  <li>Use an independent fixture with a same-time correction, an unknown wait and a measured zero. Add one test for a late arrival and one for reversed input order. Submit the code, commands, expected rows, manifest differences and a release note identifying any incomplete evidence.</li>
</ol>
<details class="details"><summary>Check the trace and review your release note</summary>
<p>At cutoff 9 only e01 is visible. The count is 1, the age is 9 − 3 = 6 and the wait is unknown. In the original fixture the broken SQL loses e01 from A's count and e06 from C's count. Their counts become 1 and 2. B's zero is present and still counts. The ranking is unchanged, which explains why comparing only selected IDs misses the defect.</p>
<p>With validation starting at 19, A stays in training, B and C enter validation and D stays in test. Counts are 1, 2 and 1. The input digests stay the same and the rows digest changes because B's split changed. With the test period starting at 31, all decisions are earlier. Reject the empty test partition and retain the previous bundle.</p>
<p>Review your submission against four criteria. Give one point each for a correct manual trace, agreement on every feature, a demonstrated failure that preserves the previous output and a reproducible release decision with limitations. Aim for four. An example note might read “The replay preserved four rows, seven visible observations and one unknown wait. Reversing input order produced identical bytes. A later arrival changed only input evidence. Release the synthetic features for practice. Model training remains blocked until reviewed labels and their availability times are supplied.”</p>
</details>
<p><strong>Revision.</strong> Define the decision first. Filter by both clocks before counting and ranking. Preserve whole rows and nullable values. Compare requested decisions with actual output. Split by a frozen rule, keep labels and learned transformations on the correct side of time boundaries, record source and output fingerprints, and publish only after the checks pass.</p>
`
};
