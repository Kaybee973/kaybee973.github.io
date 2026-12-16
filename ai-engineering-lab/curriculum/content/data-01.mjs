export const lesson = {
  id: "data-contracts",
  title: "Data Contracts and Representations",
  prerequisites: [
    "Use the Python dictionaries, equality checks and exception handling from 2.2 and 2.5. Revisit the file parsers in 2.6 and the environment rebuild in 2.7.",
    "Recall how a missing wait affected the denominator in 2.9. In 2.12 the reporting tool received one completed record per ticket. Here the same ticket can appear several times."
  ],
  objectives: [
    "State what one row means and choose identifiers that distinguish new observations from repeated deliveries.",
    "Trace an unknown duration through text, JSON, Python and a typed column. Design a check that preserves valid zeroes.",
    "Migrate two input schemas to one representation and explain which conversions lose information.",
    "Reconstruct what a decision at a given minute could have known, and identify the exact source used to reproduce it."
  ],
  html: `
<h2 id="contract-grain">Why did two tickets produce three rows?</h2>
<p>At minute 8 of a shift, a lead wants to know which tickets still need a first reply. The final export arrives later. A first attempt to load it into the reporting tool from <a href="?lesson=python-report-project">2.12</a> rejects a repeated ticket ID. A colleague suggests keeping the last line for each ticket. Before changing any code, find out what the producer writes each time a ticket changes.</p>
<table>
  <caption>Observations from one support system. Minutes count from 09:00 UTC on the same day.</caption>
  <thead><tr><th scope="col">Event</th><th scope="col">Ticket</th><th scope="col">Queue</th><th scope="col">Event minute</th><th scope="col">Available minute</th><th scope="col">Wait (min)</th></tr></thead>
  <tbody>
    <tr><th scope="row">E1</th><td>007</td><td>access</td><td>2</td><td>3</td><td>unknown</td></tr>
    <tr><th scope="row">E2</th><td>7</td><td>billing</td><td>4</td><td>4</td><td>0</td></tr>
    <tr><th scope="row">E3</th><td>007</td><td>access</td><td>8</td><td>11</td><td>6</td></tr>
  </tbody>
</table>
<p>The producer writes a new observation when it records a state. Each observation is a <strong>snapshot</strong>, a description of one ticket as it was known at a particular event. A later snapshot can change the recorded state. Keeping older observations allows us to reconstruct earlier decisions. An event here contains all six fields, even if some values are unknown. Another system might send just the fields that changed. Reconstructing that kind of history would require a starting state and rules for applying each change.</p>
<p>The <strong>grain</strong> states what one row represents. Say it aloud before counting. Here one row represents one recorded observation of one ticket. The <strong>identifier</strong> names a particular thing within an agreed scope. In this feed event IDs distinguish observations. Ticket IDs connect observations about the same request. Queue names group many requests and cannot identify a single ticket.</p>
<figure><pre>observation IDs       ticket IDs       queue
 E1 ────────┐
            ├──────── 007 ──────────── access
 E3 ────────┘
 E2 ───────────────── 7 ────────────── billing</pre>
<figcaption>Two events describe ticket 007. Both tickets keep the spelling supplied by the producer.</figcaption></figure>
<p>Count the event IDs by hand. Start with an empty set. After E1 the set has one member, after E2 two, after E3 three. Repeat with ticket IDs. After the first row the set contains “007”. The next adds “7”. The third repeats “007”, so the set still has two members. There are three observations and two tickets. Converting the IDs to integers would turn both spellings into 7 and lose the distinction. Reformatting 7 later cannot tell you which ticket it represented.</p>
<pre><code>tickets = ["007", "7", "007"]
print(len(tickets))              # 3 entries
print(len(set(tickets)))         # 2 tickets
print(len(set(map(int, tickets))))  # 1 after the lossy conversion</code></pre>
<p>A <strong>data contract</strong> is the agreement between whoever provides these records and whoever relies on them. Write down the grain, the key identifying each row, the fields, their meanings, valid values, units, clocks, version and failure policy. Specify who may change that agreement. A <strong>schema</strong> records its structure, such as field names and types. Some rules need relationships between fields or observations. A string type alone cannot tell us that an ID is unique across a delivery.</p>
<p>For this exercise a single producer guarantees event IDs unique within its feed. All clocks use whole minutes from a shared origin. IDs are case-sensitive, nonempty strings containing only ASCII letters and digits. If two independent desks both issue E1, combine producer ID with event ID or obtain a shared identifier. A global set keyed only by E1 would then discard a real observation. This lesson rejects repeated event IDs inside a snapshot file. Lesson 3.3 handles intentional delivery retries across pages.</p>
<h2 id="contract-missing">Choose what an unknown value means</h2>
<p>The wait is the number of elapsed minutes from ticket creation to the first reply, once that duration is known. An immediate reply has duration 0. The producer uses a special missing value when the final duration has yet to be observed. An unknown wait can also result from delayed reporting. Without a distinct status field we cannot promise that the customer is still waiting. Tell the lead that the reply remains unconfirmed in the available data.</p>
<table>
  <caption>Version 2 representations of wait_minutes</caption>
  <thead><tr><th scope="col">Meaning</th><th scope="col">CSV cell</th><th scope="col">JSON</th><th scope="col">Python</th><th scope="col">Action</th></tr></thead>
  <tbody>
    <tr><th scope="row">Immediate</th><td>0</td><td>0</td><td>0</td><td>Include in the count of measured waits</td></tr>
    <tr><th scope="row">Unknown</th><td>Empty cell</td><td>null</td><td>None</td><td>Retain the row and count it as unknown</td></tr>
    <tr><th scope="row">Measurement missing from schema</th><td>Missing column</td><td>Absent key</td><td>Missing key</td><td>Reject the delivery</td></tr>
    <tr><th scope="row">Invalid measurement</th><td>late</td><td>true</td><td>True</td><td>Reject the delivery</td></tr>
  </tbody>
</table>
<p><strong>Nullable</strong> means the field is permitted to carry a missing marker. Here only the duration is nullable. The key itself remains mandatory. Calling <code>row.get("wait_minutes")</code> alone would return None both for a missing key and for an explicit null. Verify the required keys first. Test the duration with <code>is None</code>. A truth test would drop 0 as well. Python lets Boolean values participate in arithmetic, so this contract insists on <code>type(value) is int</code> for each measured duration.</p>
<p>Calculate the mean of the known measurements across the three observations. E1 adds one unknown and contributes nothing to the measured sum or measured count. E2 adds zero to the sum but adds one to the count. E3 adds six and brings the count to two. The sum is 0 + 6 = 6 minutes. Divide 6 by 2 measured observations to report 3 minutes. Replacing the unknown by zero would give 6 divided by 3, or 2 minutes. Dropping every false value would leave 6 divided by 1, or 6 minutes. Neither describes the requested set.</p>
<pre><code>def describe(waits):
    measured = [value for value in waits if value is not None]
    count = len(measured)
    unknown = len(waits) - count
    return count, unknown, sum(measured) / count if count else None

print(describe([None, 0, 6]))   # (2, 1, 3.0)
print(describe([None]))         # (0, 1, None)</code></pre>
<p>This small function assumes validated values and a list. It builds a second list so we can inspect it. A running sum, measured count and unknown count suffice for a large stream. Both methods visit every observation. A ticket with three measured snapshots would get three votes in this mean. To give each ticket equal weight, choose a single observation per ticket first. Counting customers would require a separate customer identifier. The next lesson implements that step in SQL.</p>
<h2 id="contract-version">Change units without changing the facts</h2>
<p><strong>Schema evolution</strong> is a change to the structure or meaning of data over time. An earlier producer wrote <code>wait_seconds</code>. A new exporter writes <code>wait_minutes</code>. A value of 120 in seconds means two minutes. Reading the same digits as minutes would inflate the duration by a factor of 60. The clocks were already in whole minutes, so they do not change. To avoid guessing, the delivery has a declared version supplied separately from its rows.</p>
<pre>v1 JSON ── check wait_seconds ── divide exactly by 60 ─┐
                                                       ├─ v2 records
v2 JSON ── check wait_minutes ──────────────────────────┘
v2 CSV  ── check header ── decode cells ── same v2 checks</pre>
<p>Try the conversion by hand. For 360 seconds, repeated groups of 60 fit six times, since 6 × 60 = 360. The remainder is 360 − 360 = 0. For 361 seconds the same six groups leave one second. The target contract cannot represent that duration exactly. The exercise rejects it so the producer can supply an agreed precision policy. Simply rounding down changes values at boundaries. A threshold rule could then change its decision.</p>
<pre><code>def convert(seconds):
    if seconds is None:
        return None
    if type(seconds) is not int or seconds &lt; 0:
        raise ValueError("expected nonnegative whole seconds")
    minutes, leftover = divmod(seconds, 60)
    if leftover:
        raise ValueError("conversion would lose seconds")
    return minutes

print(convert(360))   # 6
print(convert(0))     # 0</code></pre>
<p>Python's <code>divmod</code> returns the integer quotient and remainder together. Production code also needs a range the storage systems can represent. Our signed 64-bit integer reserves a sign and admits positive values through 2 raised to the power 63 minus 1. We accept zero through that upper bound. Python can represent larger integers, but the destination column cannot. The same limit applies to source seconds here. A smaller business limit could be checked independently.</p>
<p>Download <a href="./examples/phase-03/ticket_contract.py" download>ticket_contract.py</a> and <a href="./examples/phase-03/test_ticket_contract.py" download>test_ticket_contract.py</a> together. You can try the following in another file in the same folder using only the Python standard library.</p>
<pre><code>from ticket_contract import normalise

old = dict(event_id="E3", ticket_id="007", queue="access",
           event_minute=8, available_minute=11, wait_seconds=360)
new = normalise(old, 1)
print(new["wait_minutes"], old["wait_seconds"])  # 6 360</code></pre>
<p>Trace <code>normalise</code>. The version chooses the duration name. The set comparison requires exactly the first five shared names and the correct duration name. A second duration, even if consistent, is an unannounced change. The ID loop validates without trimming or modifying the text. Next come the queue names and the relationship between clocks. The final dictionary copies five shared values and adds the converted duration under its new name. All fields hold scalar values, so the function can preserve the original record without recursively copying nested structures.</p>
<p><strong>Compatibility</strong> depends on the reader. A consumer that ignores unknown fields may accept a new optional column automatically. Our strict reader refuses it. Before adding a field, test a new reader on old and new files, compare outputs on paired examples, and arrange a transition with the producer. Keep old decoding code while old deliveries may be replayed. Plan how to return to the old format if validation fails. Even keeping all names and types unchanged can break consumers if the clock origin or units change.</p>
<h2 id="contract-format">Carry the same meaning across three formats</h2>
<p>Compare the first record in two transfer formats. CSV represents the ID as characters. The comma after the 3 introduces an empty sixth field. Removing that comma would remove a field entirely. JSON represents named values and gives the unknown duration its own marker.</p>
<pre><code>event_id,ticket_id,queue,event_minute,available_minute,wait_minutes
E1,007,access,2,3,

[{"event_id":"E1","ticket_id":"007","queue":"access",
  "event_minute":2,"available_minute":3,"wait_minutes":null}]</code></pre>
<p>Use CSV for interchange with a team that knows the column order, quoting rules, encoding and null convention. Use JSON when field names or nested structures matter to a client. Neither format by itself enforces this business contract. For example, JSON allows strings where this endpoint requires integers. Python's default JSON decoder also accepts repeated names, retaining the last value. In the exercise <code>object_pairs_hook=unique</code> sees the pairs before dictionary construction and rejects a repeat. See <a href="https://docs.python.org/3/library/json.html#repeated-names-within-an-object">the decoder's repeated-name behaviour</a>.</p>
<pre><code>from ticket_contract import EXAMPLE, from_csv, from_json
import json

rows = from_csv(EXAMPLE)
text = json.dumps(rows)
print(from_json(text, 2) == rows)  # True</code></pre>
<p>In <code>from_csv</code> the <a href="https://docs.python.org/3/library/csv.html#csv.reader">CSV reader</a> handles quotation before we inspect cell text. The header must match in order. Pairing names with cells using <code>zip(..., strict=True)</code> detects short and long records. The first three fields stay text. Each remaining cell must contain ASCII digits, except an empty wait. A space fails the rule. The generator yields converted rows to <code>batch</code>, which applies the same contract as JSON, tracks seen event IDs and builds the result list. This holds the whole result and the ID set in memory. Streaming the parser alone does not make the entire pipeline constant in memory.</p>
<p>Suppose a weekly report needs only the duration column. Imagine laying out the same three observations by field instead of reading each line in full.</p>
<pre>Column              Group 1        Group 2
event_id            E1  E2         E3
ticket_id           007 7          007
wait_minutes        —   0          6
                    ↑ unknown</pre>
<p><strong>Parquet</strong> stores a table in row groups. Each group holds a separate chunk for each column. A reader can use file metadata to find the columns it needs. Choosing only certain columns is called a <strong>projection</strong>. With the six fields in our contract and two groups there are 6 × 2 = 12 top-level column chunks. The duration projection needs the duration chunk in each group, or two chunks. This is a comparison of logical chunks. Their byte sizes can differ and readers also fetch metadata, so it does not predict a sixfold speedup. See the <a href="https://parquet.apache.org/docs/file-format/">Parquet layout</a> and <a href="https://arrow.apache.org/docs/python/generated/pyarrow.parquet.read_table.html">PyArrow column selection</a>.</p>
<p>Use a separate Python environment as in 2.7. For the verified Linux and Python 3.14 setup, install the Phase 2 <a href="./examples/phase-02/requirements-lock.txt" download>requirements-lock.txt</a> for the later Pandas comparison and add PyArrow for this exercise. When preparing offline machines, include the PyArrow wheel in your download for the target platform.</p>
<pre><code>python -m pip install -r requirements-lock.txt pyarrow==26.0.1
python -m pip check
python ticket_contract.py
python -m unittest -v test_ticket_contract</code></pre>
<p>PyArrow creates a typed table in memory. The file writer stores it in Parquet. <code>parquet_check</code> declares three text columns and three integer columns, including a nullable wait. Declaring the type explicitly matters when the entire wait column is unknown. Inferring a type from those values alone gives no evidence of the intended numeric type. The writer uses groups of two for inspection. The reader first compares the entire recovered schema and rows, then projects just the duration column. Expect <code>[None, 0, 6]</code>. The full read is a correctness check that you would benchmark separately from the projection.</p>
<p>A file of three rows is too small to show a reliable performance advantage. Column storage is useful for repeated analytical scans of larger tables. For a single editable configuration record it adds tooling and metadata overhead. Choose by the intended read pattern, portability, required types and update process.</p>
<h2 id="contract-clocks">Reconstruct what was knowable</h2>
<p><strong>Event time</strong> describes when something happened. <strong>Availability time</strong> describes when this consumer could first use the observation. A <strong>cutoff</strong> is the last permitted minute of information for the decision. Our convention includes observations available exactly then. The system records availability after any delivery and validation delays. Both clocks share an origin. In a real export record the date and time zone as well as the unit.</p>
<pre>Minutes from 09:00 UTC
2     3     4            8               11
E1 ──→visible            │
            E2 visible   │ decision
                         E3 ────────────→visible</pre>
<p>At minute 8, E1 qualifies because 2 and 3 are both at most 8. E2 also qualifies because both clocks read 4. E3 happened at minute 8 but becomes available at 11. Its delivery delay is 11 − 8 = 3 minutes. The information at minute 8 therefore includes one immediate reply and one unknown duration. The lead can investigate ticket 007. Using E3 would let a historical decision benefit from a fact it could not yet see. This is a form of leakage from the future.</p>
<pre><code>from ticket_contract import EXAMPLE, from_csv, visible
rows = from_csv(EXAMPLE)
for cutoff in (8, 11):
    print(cutoff, [r["event_id"] for r in visible(rows, cutoff)])
# 8 ['E1', 'E2']
# 11 ['E1', 'E2', 'E3']</code></pre>
<p>At minute 11 all three qualify. Selecting the latest eligible snapshot per ticket gives 6 and 0, hence a mean of 3 minutes for two tickets. Filtering first matters. Choosing E3 as the latest record before filtering at minute 8 would discard E1 and then remove E3 too. Ticket 007 would disappear. If a field is filled in later on an old row, preserve that change as another observation or track that field's own availability time. A single row timestamp cannot protect a field that was silently overwritten.</p>
<p><strong>Provenance</strong> records where an input came from. A filename can be reused. <code>snapshot</code> records the declared source and version with a SHA-256 digest, a fixed-length fingerprint computed from the bytes. Change even a newline and expect a different digest. To reproduce an import, retain the approved original bytes or a versioned location, the schema, the clock definition and the transformation revision. A matching digest alone does not prove who sent the file or whether its values were correct. For local exercises use only synthetic records. See <a href="https://docs.python.org/3/library/hashlib.html">Python's hash interface</a>.</p>
<h2 id="contract-practice">Practice and revision</h2>
<ol>
  <li>Append E4 for ticket 7 at event minute 9 and available minute 12, with a corrected wait of 2. Predict the number of visible observations and distinct tickets at minutes 10 and 12. Compute the latest-ticket mean at minute 12.</li>
  <li>Replace 360 seconds in the migration with 359. Reproduce the failure. Explain why using integer division alone could silently change a threshold decision at 5.5 minutes.</li>
  <li>Make a copy of the CSV input. Remove only the last comma on the first record. Compare the exception with the result for an empty cell. Try the text 0 and a single blank space.</li>
  <li>Extend a test to project the ticket ID along with the wait. Explain why a duration column on its own cannot verify the identity of the ticket with the longest wait.</li>
</ol>
<details><summary>Check the reasoning after trying the exercises</summary>
<p>Minute 10 admits E1 and E2, two events for two tickets. Minute 12 admits all four events for two tickets. The latest eligible waits are 6 and 2. Add 6 + 2 = 8 and divide by 2 to get 4 minutes. A mistaken four-row denominator would count snapshots that are no longer current.</p>
<p>359 seconds equal 5 whole minutes and 59 seconds. The threshold is 5.5 × 60 = 330 seconds. The actual duration exceeds 330, but truncating to 5 minutes gives 300 seconds, below the threshold. Reject a lossy conversion or agree on a finer storage unit. A short CSV row fails the strict pairing. The empty wait becomes None, 0 becomes an integer and a space fails the digit check.</p>
<p>Read <code>pq.read_table(path, columns=["ticket_id", "wait_minutes"]).to_pylist()</code> inside the temporary directory. Check that the row carrying 6 still has the text ID “007”. Comparing only totals would miss a swap of ticket identities.</p>
</details>
<p><strong>Revision sheet.</strong> Write one sentence defining a row. Name the identity and its scope. Specify missing values, units, format and version. Reject ambiguous conversions. Check both clocks before selecting the latest observation. Keep enough provenance to reproduce the choice.</p>
`
};
