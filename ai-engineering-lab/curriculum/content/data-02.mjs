export const lesson = {
  id: "data-sql",
  title: "Relational Databases and SQL",
  prerequisites: [
    "Review 3.1. State the grain of an observation, identify the ticket it belongs to and distinguish event time from availability time.",
    "Recall how 2.9 checked a many-to-one join. Revisit Python tuples in 2.2, exception handling in 2.5 and the distinction between a missing wait and zero."
  ],
  objectives: [
    "Choose keys and constraints that admit legitimate updates and reject duplicated observations.",
    "Trace the pairs in a join, account for unmatched rows and explain which observations contribute to a group average.",
    "Build a reproducible report with one visible snapshot per ticket using a window function.",
    "Bind input values, roll back a defective batch and prove that a failed import leaves the previous report intact.",
    "Read a query plan, propose an index for a specific lookup and check that the results stay unchanged."
  ],
  html: `
<h2 id="sql-keys">What should the dashboard have shown at minute 10?</h2>
<p>The support lead remembers a three-minute average for access tickets. A later export gives five. An engineer wants to train a model with the export and compare it with the earlier dashboard. If the export weights frequently updated tickets more heavily, or includes corrections that arrived after the decision, the comparison is already broken.</p>
<p>Write the contract first. At a chosen cutoff, return every queue and its owner, the number of tickets, the number with a recorded wait and their mean wait. Use one latest visible snapshot per ticket. An unknown duration contributes to the ticket count only. A confirmed immediate reply contributes zero minutes and one observation to the mean. Assume owners are fixed throughout this exercise.</p>
<table>
<caption>Five snapshots of three tickets. Times count whole minutes from the same UTC starting point.</caption>
<thead><tr><th scope="col">event_id</th><th scope="col">ticket_id</th><th scope="col">queue</th><th scope="col">event_minute</th><th scope="col">available_minute</th><th scope="col">wait_minutes</th></tr></thead>
<tbody>
<tr><th scope="row">E1</th><td>T1</td><td>access</td><td>2</td><td>2</td><td>2</td></tr>
<tr><th scope="row">E2</th><td>T2</td><td>access</td><td>4</td><td>4</td><td>0</td></tr>
<tr><th scope="row">E3</th><td>T1</td><td>access</td><td>6</td><td>7</td><td>6</td></tr>
<tr><th scope="row">E4</th><td>T3</td><td>billing</td><td>7</td><td>7</td><td>Unknown</td></tr>
<tr><th scope="row">E5</th><td>T1</td><td>access</td><td>6</td><td>12</td><td>12</td></tr>
</tbody></table>
<p>The event minute records when the observation applies. The available minute records when the reporting system could first use it. The wait is a duration supplied by the source. The time origin can be later than the opening of a ticket. E5 corrects E3. Both describe minute 6, but the correction becomes visible at minute 12. The phase uses invented tickets throughout.</p>
<h3>Reconstruct the result on paper</h3>
<ol>
<li>Cross out E5 for the minute 10 report because 12 is greater than 10. Four snapshots remain.</li>
<li>Group them by the exact ticket ID. For T1, compare event minutes 2 and 6. Retain E3 because 6 is later. T2 has E2. T3 has E4.</li>
<li>Look up the owner of each queue. Ada owns access and Ben owns billing. Start a row for each queue even if the queue has no tickets.</li>
<li>Access has two tickets and two known waits. Add 6 + 0 = 6 minutes. Divide the six minutes by two known waits to get 3 minutes per ticket. Billing has one ticket and no known waits. Leave the mean unknown because the divisor would be zero.</li>
</ol>
<p>To make “latest” precise, prefer the largest event minute, then the largest available minute for a correction, then the largest event ID in case-sensitive text order for an exact time tie. The final rule gives a repeatable result. It cannot tell which observation really came last. For a source where tied versions can conflict, require a sequence number from the owner or hold ambiguous cases for review.</p>
<p>Save <a href="./examples/phase-03/ticket_sql.py" download>ticket_sql.py</a> and <a href="./examples/phase-03/test_ticket_sql.py" download>test_ticket_sql.py</a> in one folder. Use Python 3.11 or newer with its standard <code>sqlite3</code> module and SQLite 3.37 or newer. Run <code>python -c "import sqlite3; print(sqlite3.sqlite_version)"</code> to check the database version. Use the Python command you verified in lesson 2.1. No server or third-party package is required.</p>
<p>Read <code>manual_report</code> first. It receives the validated tuples in the table's column order. Here is its first pass.</p>
<pre><code>latest = {}
for row in rows:
    event, ticket, queue, happened, available, wait = row
    if available &gt; cutoff:
        continue
    order = (happened, available, event)
    if ticket not in latest or order &gt; latest[ticket][0]:
        latest[ticket] = (order, queue, wait)</code></pre>
<p>For validated rows, event time ≤ availability time ≤ cutoff ensures both clocks qualify. That is why the loop can check availability alone. Python compares tuples from left to right, stopping at the first unequal component. When E3 arrives, (6, 7, "E3") beats (2, 2, "E1") on the first component. The expression <code>latest[ticket][0]</code> retrieves the saved order. The first test in <code>or</code> avoids a missing-key lookup. After any prefix of the input, the dictionary holds the best visible row for each ticket seen so far. Reversing the input cannot change the winners.</p>
<p>The second pass takes each of our two queues in order, collects its waits, filters out <code>None</code> and computes the count and mean. That takes two scans of the winners. A large directory would make one scan per queue expensive. A single pass updating a separate tally per queue would avoid repeated visits. The dictionary still needs one entry per visible ticket. This is our independent reference for small inputs.</p>
<h3>Represent the agreement in tables</h3>
<p>A <strong>relational database</strong> stores facts in tables with named columns. A row represents one instance of the table's grain. <strong>SQL</strong>, Structured Query Language, lets us declare the data we want and leave the choice of access steps to the database. SQLite executes inside the Python process. This exercise uses <code>":memory:"</code>, so closing the connection discards the database. Use a file-backed database or a managed service if the report must survive a restart.</p>
<figure><pre tabindex="0">directory                         observations
one row per queue                 one row per snapshot
access  → Ada   ───────────────→  E1, E2, E3, E5
billing → Ben   ───────────────→  E4
  queue is unique                  queue may repeat
                                   ticket_id may repeat
                                   event_id is unique</pre>
<figcaption>One directory entry can describe zero or many observations. Each observation must refer to exactly one directory entry.</figcaption></figure>
<p>This one-to-many relationship describes <strong>cardinality</strong>, how many rows on either side can participate. A <strong>primary key</strong> identifies a row. A <strong>foreign key</strong> requires a matching reference when its value is present and enforcement is enabled. The directory stores one owner assignment per queue. An owner may cover several queues. That avoids having to correct every observation when fixing a misspelling. If ownership changes with time, a current directory would rewrite history. We would need dated assignments and a rule selecting the assignment valid for each report.</p>
<pre><code>CREATE TABLE directory (
    queue TEXT PRIMARY KEY CHECK (queue IN ('access', 'billing')),
    owner TEXT NOT NULL
) STRICT;

CREATE TABLE observations (
    event_id TEXT PRIMARY KEY CHECK (length(event_id) &gt; 0),
    ticket_id TEXT NOT NULL CHECK (length(ticket_id) &gt; 0),
    queue TEXT NOT NULL REFERENCES directory(queue),
    event_minute INTEGER NOT NULL CHECK (event_minute &gt;= 0),
    available_minute INTEGER NOT NULL CHECK (available_minute &gt;= event_minute),
    wait_minutes INTEGER CHECK (wait_minutes &gt;= 0)
) STRICT;</code></pre>
<p><code>CREATE TABLE</code> defines the columns and constraints. The semicolon ends a statement. Text IDs keep leading zeros, and SQLite's default binary text comparison distinguishes "A" from "a". A unique constraint on ticket_id would wrongly reject E3. A primary key on event_id rejects a second E1. If two sources issue overlapping event IDs, a <strong>composite key</strong> such as <code>PRIMARY KEY (source, event_id)</code> can enforce uniqueness of the pair.</p>
<p><code>NOT NULL</code> requires a value. SQL uses <code>NULL</code> as a missing-value marker. A <code>CHECK</code> rejects a false condition, but an unknown result can pass. That permits the unknown wait in E4. Required fields also need the presence constraint. <code>STRICT</code> restricts stored types but still allows some conversions. For example "5" can become integer 5. Python can also bind a Boolean as an integer. The downloaded <code>checked_rows</code> checks the six-field layout, text keys and integer types before binding. SQLite enforces the cross-field time rule and the allowed queue relationship. <a href="https://www.sqlite.org/stricttables.html">SQLite strict tables</a> · <a href="https://www.sqlite.org/lang_createtable.html">Constraints</a></p>
<h3>Bind values and load one batch</h3>
<p>Save this driver as <code>explore.py</code> beside the downloads. Add subsequent Python snippets inside the same <code>with</code> block, before the connection closes. The multiline SQL examples can also be passed to <code>db.execute</code> as triple-quoted strings.</p>
<pre><code>from contextlib import closing
import sqlite3
from ticket_sql import initialise, load_batch, OBSERVATIONS, report

with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    initialise(db)
    load_batch(db, OBSERVATIONS)
    query = "SELECT event_id FROM observations WHERE ticket_id = ? ORDER BY event_id"
    print(db.execute(query, ("T1",)).fetchall())</code></pre>
<p><code>initialise</code> enables and verifies foreign keys on this connection before any transaction, creates the tables and loads the directory. <code>SELECT</code> names the output fields, <code>FROM</code> identifies the source, <code>WHERE</code> keeps rows whose condition is true and <code>ORDER BY</code> sorts the result. Without ordering, physical insertion order is no guarantee. <code>execute</code> returns a cursor, an object you can iterate over. <code>fetchall()</code> collects all result rows as a list. Here it prints <code>[('E1',), ('E3',), ('E5',)]</code>. Iterate over the cursor to avoid collecting a large result in Python.</p>
<p>The <code>?</code> placeholder binds a value. The trailing comma makes <code>("T1",)</code> a one-item tuple. This standalone database accepts a wider range of nonblank text IDs so you can test a value such as <code>A'7</code>. The driver preserves its apostrophe. When importing the feed from 3.1, apply its stricter letters-and-digits check first. Bind values through the driver. A placeholder cannot choose a table or column name. For a selectable sort order, map approved choices to fixed query strings. <a href="https://docs.python.org/3/library/sqlite3.html#how-to-use-placeholders-to-bind-values-in-sql-queries">Binding parameters</a> · <a href="https://www.sqlite.org/foreignkeys.html">Connection-specific foreign keys</a></p>
<p><code>load_batch</code> uses a <strong>transaction</strong>, a unit of work that can be committed together or rolled back. This example chooses explicit SQL control on a fresh connection with <code>isolation_level=None</code> under Python's legacy transaction mode. Inspect this part of the function.</p>
<pre><code>db.execute("BEGIN")
try:
    db.executemany(
        "INSERT INTO observations VALUES (?, ?, ?, ?, ?, ?)", checked_rows(rows)
    )
    db.execute("COMMIT")
except BaseException:
    if db.in_transaction:
        db.execute("ROLLBACK")
    raise</code></pre>
<p><code>BEGIN</code> starts the unit. <code>executemany</code> repeats one insert with a new set of bound values each time. Imagine E1 already committed. E2 inserts successfully, then another E1 violates the key. The failed statement can leave E2 inside an open transaction. Our error path checks for that transaction, discards the entire pending batch with <code>ROLLBACK</code> and re-raises the original failure. Only the first E1 remains. The broad handler exists for cleanup even during interruption. A successful batch reaches <code>COMMIT</code> and becomes part of the database. Closing the connection is a separate responsibility handled by <code>closing</code>.</p>
<p>This function owns its transaction. Do not call it inside another transaction. In a service, decide which layer owns the work and keep unrelated network waits outside the write transaction. A database rollback cannot recall a message sent to a customer. Lesson 3.3 builds on this boundary for recoverable imports. <a href="https://www.sqlite.org/lang_transaction.html">SQLite transactions and errors</a> · <a href="https://docs.python.org/3.14/library/sqlite3.html#transaction-control">Python transaction modes</a></p>

<h2 id="sql-joins">Where did the empty queue go?</h2>
<p>Rewind to minute 5. Only E1 and E2 are available, both in access. A <strong>join</strong> pairs rows according to a condition. Trace every possible pair between the two directory rows and the two visible observations. There are 2 × 2 = 4 candidates. Access matches E1 and E2. Billing matches neither. An <code>INNER JOIN</code> returns the two matches. A <code>LEFT JOIN</code> also preserves each unmatched row on the left once, with NULLs for the right-side fields.</p>
<pre><code>SELECT d.queue, o.event_id, o.wait_minutes
FROM directory AS d
LEFT JOIN observations AS o
  ON o.queue = d.queue AND o.available_minute &lt;= ?
ORDER BY d.queue, o.event_id</code></pre>
<p><code>AS</code> gives each table a short name. The dot selects a field from that source. The <code>ON</code> condition requires both equal queue names and visibility by the bound minute. With <code>(5,)</code> expect the following.</p>
<table><caption>Three output rows from two visible observations</caption>
<thead><tr><th scope="col">d.queue</th><th scope="col">o.event_id</th><th scope="col">o.wait_minutes</th></tr></thead>
<tbody><tr><td>access</td><td>E1</td><td>2</td></tr><tr><td>access</td><td>E2</td><td>0</td></tr><tr><td>billing</td><td>NULL</td><td>NULL</td></tr></tbody></table>
<p>Move the availability test into a <code>WHERE</code> clause after the join and billing disappears. E4 matches the queue name but fails the later time filter. No replacement row is added at that stage. Even if a queue had no observations at all, comparing its padded NULL with 5 gives unknown. SQL conditions can be true, false or unknown. <code>WHERE</code> only keeps true. To test for absence use <code>IS NULL</code>, because <code>value = NULL</code> also gives unknown for a missing value. <a href="https://www.sqlite.org/lang_select.html">Join and filter ordering</a></p>
<p>At minute 10, billing matches E4 with an unknown wait. <code>o.event_id IS NULL</code> now gives false because an actual observation matched. <code>o.wait_minutes IS NULL</code> still gives true. Test a required right-side key to find queues with no match. Test a nullable measure only after deciding whether unmatched rows should also qualify.</p>
<h3>When a pair becomes two rows</h3>
<p>Suppose an analyst replaces the owner directory with a contacts table. Access now has two contacts and billing one. Join visible observations at minute 10 to contacts on queue. E1, E2 and E3 each pair with both access contacts, creating 3 × 2 = 6 rows. E4 has one partner, giving 6 + 1 = 7 rows from four observations. The known waits sum to 2 + 0 + 6 = 8 before the join and 8 × 2 = 16 after it. The pairs are correct for contacting agents and misleading for estimating workload.</p>
<p><code>COUNT(DISTINCT event_id)</code> can recover four unique observations here, but it cannot repair an inflated sum in another column. Using <code>SUM(DISTINCT wait_minutes)</code> would also collapse two different tickets that happened to wait equally long. Count tickets at the intended grain before expanding contacts, or enforce one lookup row per key when that is the actual business rule. Compare with <a href="?lesson=python-pandas#frame-joins">checking a many-to-one merge in pandas</a>.</p>

<h2 id="sql-groups">Choose the denominator before computing the average</h2>
<p>An <strong>aggregate</strong> combines many values into one result. <code>GROUP BY</code> puts rows with matching grouping values into the same bucket. Applying aggregates returns one result per bucket. Start with the history report to measure what the source sent us. At minute 10 the access bucket contains 2, 0 and 6. The sum is 8 and the number of known waits is 3. Dividing gives 8 ÷ 3 = 2.666… minutes, roughly 2.67 to two decimal places. T1 enters twice.</p>
<pre><code>SELECT d.queue, d.owner, COUNT(o.event_id), COUNT(o.wait_minutes), AVG(o.wait_minutes)
FROM directory AS d
LEFT JOIN observations AS o
  ON o.queue = d.queue AND o.available_minute &lt;= ?
GROUP BY d.queue, d.owner
ORDER BY d.queue</code></pre>
<p>Append <code>print(report(db, 10, history=True))</code> inside the driver. The columns give the queue, owner, matched observation count, known wait count and mean minutes. SQLite returns NULL as Python <code>None</code>. <code>COUNT(*)</code> counts every joined row, including any padding. <code>COUNT(column)</code> skips NULLs in that column. <code>AVG</code> uses the known values, including zeros, and returns NULL when there are none.</p>
<table><caption>Why two different billing situations both have an unknown mean</caption>
<thead><tr><th scope="col">Cutoff</th><th scope="col">COUNT(*)</th><th scope="col">COUNT(event_id)</th><th scope="col">COUNT(wait_minutes)</th><th scope="col">AVG(wait_minutes)</th></tr></thead>
<tbody><tr><td>5</td><td>1</td><td>0</td><td>0</td><td>NULL</td></tr><tr><td>10</td><td>1</td><td>1</td><td>0</td><td>NULL</td></tr></tbody></table>
<p><code>WHERE</code> filters individual rows before grouping. To retain only groups with at least two known durations put <code>HAVING COUNT(o.wait_minutes) &gt;= 2</code> between the grouping and ordering clauses. At minute 10 only access remains. Leave this filter out of the dashboard contract that requires every queue. List each nonaggregated output field in the grouping here. Merely selecting a ticket ID alongside a group average would leave its choice unspecified. <a href="https://www.sqlite.org/lang_aggfunc.html">SQLite count, sum and average</a></p>

<h2 id="sql-windows">Rank visible snapshots without losing their fields</h2>
<p>For the dashboard we need the wait and queue from the <em>same</em> latest observation. Taking independent maxima can combine facts from different records. If one ticket has a wait of 9 at minute 2 and a corrected wait of 3 at minute 8, the largest wait and the largest minute would invent a wait of 9 at minute 8.</p>
<p>A <strong>window function</strong> computes a result for each row using related rows. A <strong>partition</strong> is the group it can look across. Within each ticket partition, sort visible rows by the agreed priorities, largest first. <code>ROW_NUMBER()</code> labels them 1, 2, 3 and so on. This keeps the other fields attached while we decide which row wins.</p>
<figure><pre tabindex="0">Cutoff 10                       Cutoff 12
T1    E3 → 1   E1 → 2           T1    E5 → 1   E3 → 2   E1 → 3
T2    E2 → 1                    T2    E2 → 1
T3    E4 → 1                    T3    E4 → 1</pre><figcaption>Every partition restarts at one. E5 outranks E3 at minute 12 because their event times tie and E5 became available later.</figcaption></figure>
<pre><code>WITH ranked AS (
    SELECT event_id, ticket_id, queue, wait_minutes,
           ROW_NUMBER() OVER (
               PARTITION BY ticket_id
               ORDER BY event_minute DESC, available_minute DESC, event_id DESC
           ) AS position
    FROM observations
    WHERE available_minute &lt;= ?
)
SELECT d.queue, d.owner, COUNT(r.event_id), COUNT(r.wait_minutes), AVG(r.wait_minutes)
FROM directory AS d
LEFT JOIN ranked AS r
  ON r.queue = d.queue AND r.position = 1
GROUP BY d.queue, d.owner
ORDER BY d.queue</code></pre>
<ol>
<li><code>WITH ranked AS (...)</code> gives an intermediate query a name for this statement. This is a common table expression. Its inner <code>WHERE</code> removes future arrivals before numbering. If we numbered everything first, E5 would get position 1 even at cutoff 10. Removing it afterwards would leave T1 with no winner.</li>
<li><code>OVER</code> describes the window. The order inside it assigns positions. <code>DESC</code> means descending. Partition by ticket alone because a transferred ticket must appear once, under its latest queue. A partition for each ticket and queue could create two winners.</li>
<li>The outer join accepts position 1. The grouping now counts one event ID per winning ticket. The final <code>ORDER BY</code> controls how the result is presented. Window ordering does not sort that final report.</li>
</ol>
<p>Append <code>print(report(db, 10))</code> inside the driver. Look for <code>('access', 'Ada', 2, 2, 3.0)</code> and <code>('billing', 'Ben', 1, 0, None)</code>. Try minute 12. E5 replaces E3. Access now has (12 + 0) ÷ 2 = 6 minutes. At the same cutoff, all access snapshots average (2 + 0 + 6 + 12) ÷ 4 = 5. The original numbers three and five came from different times <em>and</em> different grains. Record both conditions whenever you compare metrics. <a href="https://www.sqlite.org/windowfunctions.html">SQLite window functions</a></p>
<details><summary>Predict the effect of a late older observation</summary><p>At minute 13 a record arrives for T1 with event minute 5 and wait 1. It becomes visible but ranks behind the observations at event minute 6. Sorting by availability alone would replace the winner and change the access average to (1 + 0) ÷ 2 = 0.5 minutes. That would answer which record arrived last, a different question.</p></details>

<h2 id="sql-plans">Find one queue without reading every ticket</h2>
<p>An operator investigating the discrepancy wants the event IDs visible for a particular queue. For access at minute 10 these are E1, E2 and E3. On paper a full search examines all five observations and discards E4 for its queue and E5 for its availability.</p>
<pre><code>SELECT event_id FROM observations
WHERE queue = ? AND available_minute &lt;= ?
ORDER BY available_minute, event_id</code></pre>
<p>An <strong>index</strong> is an auxiliary structure that keeps keys in an order the database can search. Think of a directory sorted first by queue, then by availability within that queue, then by event ID to resolve ties. An ordered tree lets the engine follow branches to a starting location and walk the matching range.</p>
<pre><code>CREATE INDEX by_queue_time
ON observations(queue, available_minute, event_id)</code></pre>
<figure><pre tabindex="0">queue     minute   ID
access         2   E1   ← first access
access         4   E2
access         7   E3   ← last access through minute 10
access        12   E5
billing        7   E4</pre><figcaption>Equality chooses one queue. A bound on the next field selects a contiguous part of that queue in the required output order.</figcaption></figure>
<p>Run <code>python ticket_sql.py</code>. The script prefixes the lookup with <code>EXPLAIN QUERY PLAN</code>, binds the same values and displays the description field of each planning step. This describes an access strategy. It gives neither elapsed time nor a count of actual reads. One observed run produced these details.</p>
<pre><code>Before  SCAN observations
        USE TEMP B-TREE FOR ORDER BY
After   SEARCH observations USING COVERING INDEX by_queue_time
        (queue=? AND available_minute&lt;?)</code></pre>
<p><code>SCAN</code> indicates a full traversal strategy. A temporary B-tree is an ordered structure SQLite can build to sort results. <code>SEARCH</code> shows an indexed lookup over a subset here. The index is <strong>covering</strong> because it already contains all fields needed by this lookup. The compact plan can display a less-than sign even for a query with an inclusive bound. Check boundary results against the SQL, including a lookup at exactly minute 7. Never parse a plan description as a stable application interface. <a href="https://www.sqlite.org/eqp.html">Reading query plans</a> · <a href="https://www.sqlite.org/queryplanner.html">Multi-column and covering indexes</a></p>
<p>For a typical balanced index, doubling the number of rows adds far less work to the initial search than doubling a scan. Returning ten thousand matches still requires processing ten thousand entries. Each index consumes storage and adds maintenance to inserts and updates. A small table or query returning most of a table can favour scanning. This queue-first index also cannot directly supply the ticket-first ranking order in our dashboard. Compare plans and timings on representative data with the same parameters, confirm identical results and measure the write cost before adopting an index.</p>

<h2 id="sql-practice">Investigate the discrepancy yourself</h2>
<pre><code>python ticket_sql.py
python -m unittest -v test_ticket_sql</code></pre>
<p>Expect the history and latest rows at minutes 5, 10 and 12, the two plans, and IDs E1, E2 and E3. The tests compare the SQL with the manual implementation at every integer cutoff from 0 through 13. They also check invalid batches, transfer between queues, case-sensitive identifiers, a duplicate-producing join and the report before and after indexing.</p>
<ol>
<li>In a copy, move the time predicate in HISTORY from <code>ON</code> to <code>WHERE</code>. Predict the billing rows at 5 and 10. Add a test of the earlier cutoff that fails for this change. Restore the query.</li>
<li>Use the <a href="../#lesson/sql/lab">original SQL queue report</a> to count queued tasks in each project including projects with none. Identify the counterpart of the time predicate and the field to count.</li>
<li>Preload E1. Try loading E2 and E1 together. Catch <code>sqlite3.IntegrityError</code> outside <code>load_batch</code>. Query the remaining event IDs, then retry just E2. Explain why blindly ignoring an ID conflict would be risky if a payload changed.</li>
<li>Change the ranking to use availability first. Find the failing test and identify the winning event under each rule. Explain whether adding another index could repair the result.</li>
<li>Design a check for a new team that wants to omit billing because its average is unknown. Record the cutoff, ticket count, known count and what additional evidence the team needs.</li>
</ol>
<details><summary>Compare after trying the repairs</summary>
<p>1. At minute 5, the broken query drops billing. At 10, E4 qualifies. A check inside the test class after loading all rows is <code>self.assertEqual(report(self.db, 5, history=True)[1], ("billing", "Ben", 0, 0, None))</code>. With the fault, index 1 does not exist.</p>
<p>2. Place the bound task status alongside the project ID match in the left join. Count task IDs. Expect Backlog 0, Learning 0 and Portfolio 2. Counting all joined rows would turn both zeros into ones.</p>
<p>3. After rollback only E1 survives. A fresh transaction with E2 succeeds, leaving E1 and E2. Treat the same ID with conflicting contents as a data issue to investigate. The unique key alone cannot tell a faithful replay from a conflict.</p>
<p>4. In <code>test_ties_transfers_and_delayed_older_snapshot</code>, event E4 arrives at 5 with event time 2. E3 wins by event time 3 and the final ID tie-break. Ordering by arrival makes E4 win. Restore the policy in the window. An index only changes how the engine finds results.</p>
<p>5. A defensible response includes the two billing counts at minute 10, one ticket and zero known waits, leaves the mean unavailable and requests evidence of how often missing waits are resolved. A useful review checks that the report includes the queue, distinguishes empty from unknown and avoids an unsupported claim about performance.</p>
</details>
<p><strong>Revision.</strong> Name the row grain and unique key. Bind each external value and commit only a complete batch. Count join partners before aggregating. Use required keys to detect matches and nullable measures to detect coverage. Filter for visibility before ranking. Compare results with a small independent calculation before tuning the access path.</p>
`
};
