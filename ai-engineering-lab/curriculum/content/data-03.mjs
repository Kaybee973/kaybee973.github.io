export const lesson = {
  id: "data-ingestion",
  title: "Ingestion and Incremental Processing",
  prerequisites: [
    "Revisit the six fields and the meaning of an observation in 3.1. Recall how the key and transaction in 3.2 protect a group of writes.",
    "Use the per-record checks from 2.6, the page traversal and timeout decisions from 2.11 and the difference between a zero and an unknown wait from 2.12."
  ],
  objectives: [
    "Choose batch or continuous collection and distinguish a delivered record, an event and a ticket.",
    "Trace a bounded extraction by hand. Explain which position to resume after a timeout, a rejected page or a lost acknowledgement.",
    "Implement a replay-safe SQLite consumer and prove that a failed page cannot advance its checkpoint.",
    "Calculate an event-time watermark, identify late data and decide which reports to revise without changing what was known at an earlier decision."
  ],
  html: `
<h2 id="ingest-grain">Five deliveries reach the desk. How many tickets are there?</h2>
<p>At minute 23 a support dashboard shows one open access case and one immediate reply in billing. The refresh job then loses its connection. When it recovers, a billing event arrives again, a previously unseen access event turns up from much earlier, and a later observation supplies the wait for the open case. Counting every delivery as a customer would overstate demand. Skipping earlier timestamps would hide a real wait. We need enough history to explain both the old decision and the corrected report.</p>
<p><strong>Ingestion</strong> brings data from a source into a system where we can check and use it. A <strong>batch</strong> covers a bounded set, such as one complete export for a shift. A <strong>stream</strong> can keep receiving observations indefinitely. A batch can still be read one row at a time to save memory. The distinction here is whether the input has a defined end. A continuous dashboard needs regular refreshes, while a monthly audit can often wait for a reconciled batch. A busy stream also requires a plan for when arrivals outpace processing. See <a href="https://beam.apache.org/documentation/basics/">bounded and unbounded collections in Apache Beam</a>.</p>
<p><strong>Incremental processing</strong> uses saved progress to handle a new portion of the source. We will read a finite portion of a growing stream each run. Full rebuilds are simpler when all the history is small and available. Incremental jobs save repeated work but require state, recovery tests and a policy for corrections.</p>
<table>
  <caption>One source log in delivery order. Minutes count from the same UTC origin.</caption>
  <thead><tr><th scope="col">Position</th><th scope="col">Event</th><th scope="col">Ticket</th><th scope="col">Queue</th><th scope="col">Event minute</th><th scope="col">Available minute</th><th scope="col">Wait (min)</th></tr></thead>
  <tbody>
    <tr><th scope="row">1</th><td>E1</td><td>T1</td><td>access</td><td>10</td><td>11</td><td>Unknown</td></tr>
    <tr><th scope="row">2</th><td>E2</td><td>T2</td><td>billing</td><td>22</td><td>23</td><td>0</td></tr>
    <tr><th scope="row">3</th><td>E2</td><td>T2</td><td>billing</td><td>22</td><td>23</td><td>0</td></tr>
    <tr><th scope="row">4</th><td>E3</td><td>T3</td><td>access</td><td>14</td><td>25</td><td>6</td></tr>
    <tr><th scope="row">5</th><td>E4</td><td>T1</td><td>access</td><td>26</td><td>27</td><td>16</td></tr>
  </tbody>
</table>
<p>A source <strong>log</strong> here is an ordered list that grows by adding entries at its end. Each numbered position is a delivery. Positions 2 and 3 describe exactly the same immutable observation, E2. This is a <strong>replay</strong>. There are 5 deliveries − 1 repetition = 4 distinct events. Their ticket IDs are T1, T2, T3, T1. Removing the repeated ticket ID gives 3 tickets. The two events for T1 are genuine history. The first wait was unknown. The last event gives a measurement. Using ticket ID as our only key would lose one of these events.</p>
<p>Use the field contract from 3.1. Each event has exactly <code>event_id</code>, <code>ticket_id</code>, <code>queue</code>, <code>event_minute</code>, <code>available_minute</code> and <code>wait_minutes</code>. IDs are nonempty, case-sensitive ASCII letters and digits. Queues are access or billing. Minute values are nonnegative integers that fit a signed 64-bit SQLite integer. Reject Booleans. Only the wait may be None. An event cannot be available before it occurs. A repeat delivery preserves the time the observation first became available. Fetching it again does not change that fact.</p>
<h3>Start with a paper ledger</h3>
<p>For each entry, look for the event ID in the ledger. If absent, copy the six fields. If present, compare all six values. Equal values preserve the original entry. A changed value under an existing ID is a conflict. Halt and request an authoritative resolution. A genuine update needs a distinct event ID under this agreement. This policy is <strong>deduplication</strong>, deciding which deliveries represent the same fact. The strict file contract in 3.1 could reject any repeated event. This transport explicitly allows identical replays.</p>
<p>Save <a href="./examples/phase-03/ticket_ingest.py" download>ticket_ingest.py</a> and <a href="./examples/phase-03/test_ticket_ingest.py" download>test_ticket_ingest.py</a> together. The exercise uses Python 3.11 or later with SQLite 3.24 or later and no network requests. Save this experiment as a separate script beside them.</p>
<pre><code>from ticket_ingest import sample, validate

def stage(committed, page):
    candidate = committed.copy()
    for row in page:
        values = validate(row)
        key = values[0]
        if key in candidate and candidate[key] != values:
            raise ValueError("conflicting event")
        candidate[key] = values
    return candidate

rows = sample()
book = stage({}, rows[:2])
book = stage(book, rows[2:4])
print(list(book))               # ['E1', 'E2', 'E3']
print(stage(book, rows[:2]) == book)  # True</code></pre>
<p><code>validate</code> checks the types before comparison. For example, Python treats False as equal to 0, so equality alone would let a bad replay pass. The function orders the fields in a tuple starting with the event ID. A shallow dictionary copy works here because the tuple contains only immutable values. A rejected candidate leaves the original dictionary intact. The assignment to book happens only after the whole function returns. Try replacing the last line of the second page with a copy of E1 containing a zero wait. The mismatch raises an error. It cannot turn unknown into zero.</p>
<p>The same valid page applied twice produces the same ledger as applying it once. This is an <strong>idempotent</strong> effect. A direct instruction to add six to a running total would add twelve after two calls. Storing the distinct observations and computing totals from them makes that failure easier to avoid. The dictionary copy costs time and space proportional to the whole saved history on every page. It also disappears when the process exits. We will keep the comparison rule and improve the storage.</p>

<h2 id="ingest-pages">Cut a growing log into a repeatable run</h2>
<p>A <strong>checkpoint</strong> records the last position fully processed and committed. Zero means no position has been consumed. Read the source's current final position once at the beginning of a run. We call that fixed upper bound <code>through</code>. A request after position 2 through position 5 asks for positions strictly greater than 2 and at most 5, subject to the page size. Our script uses consecutive numbers starting at 1. The opaque tokens from <a href="?lesson=python-async#api-pages">lesson 2.11</a> would require a different adapter.</p>
<figure><pre tabindex="0">First run takes its upper bound at 5
Position       1   2  │ 3   4  │ 5  ║ 6   7
Delivery      E1  E2  │E2  E3  │E4  ║ later arrivals
Checkpoint  0 ──→ 2   └───→ 4  └→ 5 ║ next run starts after 5</pre>
<figcaption>Pages hold at most two deliveries. New entries at positions 6 and 7 belong to the next run. The replay at 3 still occupies a position.</figcaption></figure>
<table>
  <caption>Trace without connection failures</caption>
  <thead><tr><th scope="col">After</th><th scope="col">Through</th><th scope="col">Returned positions</th><th scope="col">New event IDs</th><th scope="col">Next checkpoint</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>5</td><td>1, 2</td><td>E1, E2</td><td>0 + 2 = 2</td></tr>
    <tr><td>2</td><td>5</td><td>3, 4</td><td>E3 only</td><td>2 + 2 = 4</td></tr>
    <tr><td>4</td><td>5</td><td>5</td><td>E4</td><td>4 + 1 = 5</td></tr>
  </tbody>
</table>
<p>There are 5 − 0 = 5 positions to consume. Two full pages hold 2 × 2 = 4 positions, leaving 5 − 4 = 1 for a third page. Six positions would still take three pages. On a second run with no arrivals, 5 − 5 = 0, so no data page is needed. The upper bound lookup is separate from these page counts.</p>
<pre><code>from ticket_ingest import ScriptedSource, sample

source = ScriptedSource(sample(), page_size=2)
through = source.end_position()
after = 0
while after &lt; through:
    page = source.fetch(after, through)
    print([(position, row["event_id"]) for position, row in page])
    after = page[-1][0]</code></pre>
<p>This loop assumes a trusted source and updates a local variable only. Inside fetch, <code>stop = min(after + page_size, through)</code> chooses the earlier boundary. With after 2, stop is the smaller of 4 and 5, hence 4. Python's slice <code>records[2:4]</code> selects list indices 2 and 3. They hold positions 3 and 4. <code>enumerate</code> starts numbering at after + 1. On the last request the smaller of 6 and 5 is 5.</p>
<p>The checked version refuses an empty page while positions remain, an oversized range or a gap in the position sequence. This feed promises a nonempty contiguous prefix on every such read. An API that permits empty intermediate pages would need its continuation token instead. If a provider deletes an earlier row and shifts all subsequent offsets, position 5 may suddenly refer to another delivery. Require immutable positions and retention long enough for recovery, or use a source-provided stable snapshot and cursor. Bind a real checkpoint to its source and generation. A shorter source is detectable here. A different source of the same length could go unnoticed.</p>

<h2 id="ingest-retry">What can safely be attempted again?</h2>
<p>Suppose the first page commits. The second request times out. Perhaps no request arrived, or perhaps the response was lost. The source exposes a read-only operation against the same bounded range. Repeating that read is safe under our contract. It would be dangerous to advance to position 4 merely because we sent the request. Positions 3 and 4 have not yet been saved.</p>
<pre><code>Attempt log for one timeout
fetch(0, 5)    success       → commit positions 1 and 2
fetch(2, 5)    timeout       → keep checkpoint 2
fetch(2, 5)    success       → commit positions 3 and 4
fetch(4, 5)    success       → commit position 5</code></pre>
<p>Three successful pages plus one failed request make four calls. The checkpoint, source bound and page size stay fixed during a retry. In the downloaded loop the limit counts the first attempt. A limit of three allows at most two retries for one page. Once exhausted, the error travels to the caller. The next run reads the saved checkpoint and takes a new upper bound.</p>
<pre><code>for attempt in range(max_attempts):
    try:
        page = source.fetch(after, through)
        break
    except TimeoutError:
        if attempt + 1 == max_attempts:
            raise</code></pre>
<p>This excerpt sits inside the outer page loop in <code>ingest</code>. The first attempt has index zero. Add one to convert an index to the number of calls made. A successful read breaks out of this inner loop. The handler catches only a timeout. An invalid ticket, a conflict or a bad cursor needs diagnosis. Repeating a request that returns the same malformed record will waste time or hide a source defect.</p>
<p>Immediate retries keep this local simulation deterministic. A networked client needs timeouts, increasing delays, a little random variation so all workers do not retry together, and an overall time budget. Honour a server's retry instructions. For example, a job has 700 milliseconds remaining. Two unsuccessful calls each cost 200 milliseconds, and waiting between them takes 100. The remaining time is 700 − 200 − 100 − 200 = 200 milliseconds. Another delay of 100 followed by a call allowed 200 would require 300. Stop or reduce the allowance if a shorter call can still be useful. Reserve cleanup time too. Revisit <a href="?lesson=python-async#api-deadlines">idempotency and deadlines</a> and <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2">HTTP retry semantics</a> before applying this policy to a remote write.</p>

<h2 id="ingest-commit">Commit the data and progress together</h2>
<p>Imagine saving position 4 before inserting E3. A crash leaves a checkpoint that skips an observation. Reversing the order without a transaction could leave E3 present but the checkpoint still at 2. A replay-aware insert could recover from that second state, but an unprotected counter could double. Store the effects together in SQLite. In this exercise one connection owns the writes for one feed.</p>
<figure><pre tabindex="0">Fetch page after 2 outside the write transaction
            ↓
BEGIN IMMEDIATE → verify checkpoint 2 → inspect E2 → insert E3
            │                              ↓
            │                        record position 4 and peak time
            │                              ↓
            └── any failure → roll back   COMMIT → both changes visible</pre>
<figcaption>A rejected page leaves the earlier checkpoint and earlier observations intact. The database can show the new page and its checkpoint together after a successful commit.</figcaption></figure>
<p>Open <code>ticket_ingest.py</code> at <code>setup</code>. The table <code>ingested_events</code> uses event ID as its primary key, preserving each first position and whether the observation arrived late. <code>feed_state</code> has one row holding consumed position and largest observed event minute. Setup can run again without clearing either table. The connection should be idle on entry. The transaction helper starts an explicit write transaction. <code>BEGIN IMMEDIATE</code> can fail if another connection is already writing. We fetch before taking the lock and verify the checkpoint again inside it. See <a href="https://www.sqlite.org/lang_transaction.html">SQLite transaction control</a>.</p>
<pre><code>INSERT INTO ingested_events
(event_id, ticket_id, queue, event_minute, available_minute,
 wait_minutes, first_position, late)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(event_id) DO NOTHING</code></pre>
<p>Each question mark binds a supplied value. The six validated values come first, then the source position and a flag, 1 for late or 0 otherwise. The <a href="https://www.sqlite.org/lang_upsert.html">conflict clause</a> specifies exactly which collision permits a skipped insert. A duplicate first position for a different event is still a failure. A return count of zero for this insert means no row was added. Look up that ID and compare the six stored fields with the incoming tuple. A mismatch raises an exception. The original position and late flag describe first arrival and stay unchanged on replay.</p>
<p>The last update saves the consumed position and peak event minute. If a write or check fails, the transaction helper rolls back any still-open transaction and re-raises. Success commits before <code>save_page</code> returns the count of new events. A response lost after commit can be investigated by rereading the database on restart. Avoid sending email or charging a customer inside this block. Rolling back local rows cannot reverse a remote side effect. For such work, one design saves a pending action with a stable key in the same transaction. A separate worker delivers it to a service that recognises repeated keys.</p>
<p>With bounded fields, a page of size p needs space proportional to p in the consumer. For n deliveries and u stored events, a balanced index lookup typically takes work proportional to the logarithm of u for large u. Following one branch at each level narrows the remaining search. Indexes and stored rows grow with the distinct events. Commit time also matters. Larger pages spread each commit across more records but cost more to retry. The scripted source keeps its entire fixture in memory, and <code>read_events</code> creates a list for inspection. Those costs are separate from the working page.</p>

<h2 id="ingest-time">When an earlier observation arrives tomorrow</h2>
<p><strong>Event time</strong> says when an observation occurred. <strong>Availability time</strong> says when it first became usable from the source. <strong>Processing time</strong> says when this job actually handled it. E3 occurred at minute 14 and became available at 25. Its delay was 25 − 14 = 11 minutes. A consumer polling at minute 30 might process it five minutes later still. A query for event times greater than 22 would miss E3 forever. Our consumer follows delivery positions, so it finds the late row.</p>
<p>We want an early estimate of when old event-time groups might be ready for review. A <strong>watermark</strong> represents progress in event time. Our illustrative rule keeps the largest event minute seen so far, called the peak, and subtracts an allowance of five minutes. Classify a new observation as late if its event minute is <em>strictly below the previous watermark</em>. Equality is permitted here. Before the first event there is no watermark. This is one chosen policy. Real stream processors use source-specific estimates, window boundaries and triggers. See <a href="https://beam.apache.org/documentation/basics/#watermarks-and-late-data">Beam on watermarks and late data</a>.</p>
<table>
  <caption>Update event-time progress in source order</caption>
  <thead><tr><th scope="col">Delivery</th><th scope="col">Previous watermark</th><th scope="col">Decision</th><th scope="col">Peak after</th><th scope="col">New watermark</th></tr></thead>
  <tbody>
    <tr><th scope="row">E1 at 10</th><td>None</td><td>First</td><td>10</td><td>10 − 5 = 5</td></tr>
    <tr><th scope="row">E2 at 22</th><td>5</td><td>22 ≥ 5</td><td>22</td><td>22 − 5 = 17</td></tr>
    <tr><th scope="row">E2 again</th><td>17</td><td>Replay</td><td>22</td><td>17</td></tr>
    <tr><th scope="row">E3 at 14</th><td>17</td><td>14 &lt; 17, late</td><td>22</td><td>17</td></tr>
    <tr><th scope="row">E4 at 26</th><td>17</td><td>26 ≥ 17</td><td>26</td><td>26 − 5 = 21</td></tr>
  </tbody>
</table>
<p>Keep E3. The preliminary count for event minutes 10 through 16 was one, E1. It becomes two, E1 and E3. Publish a versioned correction and identify the affected interval. A later event at 17 belongs in the next interval. A larger allowance would hold the estimate back longer. A silent source can stall this rule, and a wildly incorrect future clock can push it too far ahead. Monitor clock errors, source inactivity and late counts. Neither the estimate nor a completed position proves that no further correction can arrive.</p>
<p>Now reconstruct the minute-23 decision. Filter to observations with <code>available_minute &lt;= 23</code> before selecting the latest event per ticket. E1 and E2 were available. E3 was unavailable until 25, and E4 until 27. Even though E3 occurred at 14, including it would give that past decision information it could not have used. If actual delivery into the decision system took longer, record and apply that additional constraint too. The next lesson builds on this distinction.</p>
<h3>Run, break and recover</h3>
<pre><code>python ticket_ingest.py
python -m unittest -v test_ticket_ingest</code></pre>
<p>The script creates a new in-memory database, processes the five deliveries and runs again on the same connection. The test suite also closes and reopens a temporary database file after a failure. Use an on-disk database for recovery across processes. The <a href="https://docs.python.org/3.14/library/sqlite3.html">Python SQLite interface</a> treats the special name <code>:memory:</code> as a private temporary database for this connection.</p>
<pre><code>Added 4
Requests [(0, 5), (2, 5), (2, 5), (4, 5)]
Checkpoint 5 watermark 21
Late ['E3']
Stored ['E1', 'E2', 'E3', 'E4']
Repeat run added 0</code></pre>
<ol>
  <li>Use a page size of three. Predict the two successful ranges, their new-event counts and the final late IDs. Reconcile the outcome against the dictionary model.</li>
  <li>Make the request after position 2 time out twice. Allow two attempts. Inspect progress after failure, then resume. Compare the final ledger with a fresh uninterrupted run.</li>
  <li>Inject a new delivery after E4 using event ID E2 with a wait of 9. Predict which page survives. Explain why silently ignoring conflicts would prevent the team from detecting this change.</li>
  <li>Design a policy for a staffing dashboard that must refresh every ten minutes even though a remote team sometimes sends observations two hours late. Include a visible status, a recovery procedure and a test of a past decision.</li>
</ol>
<details><summary>Compare the traces, restart code and release policy</summary>
<p>1. After 0 through 5 gives positions 1, 2, 3. E1 and E2 are new, the replay is identical. After 3 through 5 gives positions 4 and 5, adding E3 and E4. Both pages add two events. Only E3 is late. See <code>test_pages_and_manual_model_agree</code>.</p>
<pre><code>from contextlib import closing
import sqlite3
from ticket_ingest import ScriptedSource, sample, setup, ingest, checkpoint, read_events

source = ScriptedSource(sample(), timeouts={2: 2})
with closing(sqlite3.connect(":memory:")) as db:
    setup(db)
    try:
        ingest(db, source, max_attempts=2)
    except TimeoutError:
        print(checkpoint(db))  # 2
    print(ingest(db, source))  # 2 new events
    print([row["event_id"] for row in read_events(db)])</code></pre>
<p>2. The first run commits E1 and E2, then times out twice on the same page. The retry budget is exhausted. Recovery starts after 2. E2 is a replay. E3 and E4 bring the final event count to four.</p>
<p>3. Use a fresh run, a page size of two and <code>rows = sample()</code>. Before ingestion append <code>dict(rows[1], wait_minutes=9)</code>. The third page inserts E4, detects a conflict on E2 and rolls back both the inserted E4 and any progress for that page. The checkpoint stays at 4 with E1, E2 and E3 present. The old E2 still says zero. Investigate with the producer and resume from a corrected source that preserves the committed prefix.</p>
<p>4. Award one point each for reporting freshness, preserving late evidence, recovering from failure and testing historical availability. One policy shows the last successful cutoff and marks counts provisional. Store all valid late events, recompute affected windows and issue a new report version. If a refresh fails, flag the older report and resume from the checkpoint. Replay the minute-23 fixture and verify that E3 is absent from that historical view even after the corrected report includes it. A two-hour delay observed so far is evidence for planning, not a guaranteed upper bound.</p></details>
<h2 id="ingest-revision">Revision sheet</h2>
<ul>
  <li>Count deliveries, distinct events and distinct tickets separately. Check a replay's content before accepting it.</li>
  <li>Choose a stable upper bound and advance by committed positions. Retry only safe failures within a budget.</li>
  <li>Test that a checkpoint failure rolls back the entire page. Keep external effects outside the promise of a local transaction.</li>
  <li>Use event time for grouping, availability for historical decisions and a stated watermark rule for provisional progress.</li>
</ul>`
};
