export const lesson = {
  id: "python-pandas",
  title: "Pandas",
  prerequisites: [
    "Review the text and record checks in 2.6. Revisit positional array operations and slices in 2.8.",
    "Use the active environment from 2.7 with the requirements-lock.txt packages installed. This lesson uses pandas 3.1.2."
  ],
  objectives: [
    "Read a ticket export without losing identifiers or the raw evidence behind a failed conversion.",
    "Trace row selection, index alignment and grouped means on paper before using a DataFrame.",
    "Enforce one ticket per row across a join and prove which records appear in a report."
  ],
  html: `
<h2 id="frame-records">Decide what a row represents</h2>
<p>A team lead asks which support queue had longer waits. The four tickets from the array exercise were complete. Two more arrived with questionable duration fields. If the importer silently drops either, a reviewer cannot tell how much of the shift contributed to the answer. Another file maps queues to owners. A duplicate owner entry could count one ticket twice.</p>
<pre><code>ticket,hour,queue,wait,handling
T1,9,access,2,6
T2,10,billing,5,7
T3,11,access,8,4
T4,12,billing,1,3
T5,13,access,,2
T6,14,billing,late,4</code></pre>
<p>Each row should represent one ticket on one day. The integer hour uses a 24-hour clock in UTC, a common time reference across sites. Both durations are in minutes. A ticket ID identifies one record. Several tickets may share a queue. This distinction determines which duplicates we can accept.</p>
<p>A <strong>DataFrame</strong> is a two-dimensional table with row and column labels. A <strong>Series</strong> is a one-dimensional collection with labels, such as the wait column. The row <strong>index</strong> gives the labels used to look up and combine observations. A frame can store strings in one column and integers in another. A single array is often simpler inside a numerical loop. A labelled frame is useful while matching records, validating fields and explaining exclusions.</p>
<p>Save <a href="./examples/phase-02/ticket_tables.py" download>ticket_tables.py</a> and <a href="./examples/phase-02/test_ticket_tables.py" download>test_ticket_tables.py</a> together. Run <code>python ticket_tables.py</code> to inspect the rejection list, two summaries and the owner assignments. For the following examples start a new Python file alongside these downloads.</p>
<pre><code>import pandas as pd
from ticket_tables import SHIFT, OWNERS, read_shift, split_rows, assign_owners

raw = read_shift(SHIFT)
print(raw.shape)              # (6, 4)
print(raw["wait"].shape)      # (6,)
print(raw[["wait"]].shape)    # (6, 1)
print(raw.loc["T2", "queue"]) # billing
print(raw.iloc[1, 1])         # billing</code></pre>
<p>The download parses the text using the <a href="?lesson=python-files#files-csv">CSV reader from 2.6</a>, checks the header and field count and constructs a frame with <code>dtype="string"</code>. All five columns start as text. Stripping outside spaces makes <code>" T1"</code> and <code>"T1"</code> refer to the same ticket under our policy. We reject blank keys, move ticket into the index with <code>set_index("ticket")</code> and check <code>frame.index.is_unique</code>. That leaves four data columns. A single column name selects a Series. A list of column names selects a frame. <code>loc</code> selects by label and <code>iloc</code> by zero-based position. Sorting the table can change what occupies position 1. T2 still identifies the same record.</p>
<p>For a trusted rectangular export, try the library reader on these same five fields. <code>StringIO</code> lets a function that expects a readable file consume a string in memory.</p>
<pre><code>from io import StringIO

source = StringIO(SHIFT)
loaded = pd.read_csv(source, dtype="string", keep_default_na=False)
print(loaded.shape)  # (6, 5)
pd.testing.assert_frame_equal(loaded.set_index("ticket"), raw)</code></pre>
<p>The reader preserves text such as 007 and NA for your own policy. The final assertion checks that the two readers give the same table on this fixture. This leaves several checks for a real file. Verify the header, keys and expected record count independently. The teaching reader rejects short records and blank lines so that they cannot be silently confused with valid rows containing empty fields. [<a href="https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html">CSV parsing options</a>]</p>

<h2 id="frame-validity">Keep missing and malformed values distinguishable</h2>
<p>A measured wait of zero means the customer received immediate help. A blank means nobody supplied a measurement. The word “late” expresses a judgement without a count of minutes. Replacing either problem with zero would make service look faster. For each required number, accept one to four ASCII digits after trimming spaces, with hour from 0 through 23 and durations from 0 through 9,999. Keep the unmodified cell for review.</p>
<pre><code>cells = raw["wait"].str.strip()
blank = cells.eq("")
digits = cells.str.fullmatch(r"[0-9]{1,4}")
minutes = pd.to_numeric(cells.where(digits), errors="coerce")
invalid = ~blank &amp; ~digits
print(minutes.isna().tolist())  # [False, False, False, False, True, True]</code></pre>
<p>The <code>str</code> accessor applies a text operation to each entry. <code>eq</code> compares each cell with an empty string. The pattern <code>[0-9]</code> matches one digit, <code>{1,4}</code> means one through four occurrences, and <code>fullmatch</code> requires the whole cell to fit. A <strong>mask</strong> has one true-or-false result per row. The <code>~</code> operator flips each truth value. The <code>&amp;</code> operator requires both tests at the same label. Parenthesise each comparison when combining expressions. Python's ordinary <code>and</code> expects a single truth decision and fails on a Series.</p>
<table>
  <caption>Wait conversion before excluding records</caption>
  <thead><tr><th scope="col">Raw text</th><th scope="col">Blank</th><th scope="col">Digits</th><th scope="col">Converted</th><th scope="col">Decision</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>False</td><td>True</td><td>0</td><td>Keep if other fields pass</td></tr>
    <tr><td>empty</td><td>True</td><td>False</td><td>Missing</td><td>Request measurement</td></tr>
    <tr><td>late</td><td>False</td><td>False</td><td>Missing</td><td>Investigate format</td></tr>
  </tbody>
</table>
<p><code>where</code> retains text at true positions and places a missing marker elsewhere. <code>to_numeric</code> converts the survivors. With <code>errors="coerce"</code>, a failed parse also becomes missing. Use <code>isna()</code> to find missing values, then compare against the original blank mask to diagnose the cause. Testing equality to a missing marker can itself produce an unknown result. [<a href="https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html">Numeric conversion</a>]</p>
<pre><code>clean, rejected = split_rows(raw)
print(rejected[["missing", "invalid"]])
print(clean.loc[clean["wait"] &gt;= 5, ["queue", "wait"]])</code></pre>
<p><code>split_rows</code> starts with two all-false masks. It accumulates problems across the three numeric fields using <code>|=</code>, which keeps a true flag once any field triggers it. A separate upper-limit check catches hour 24. Every record with either problem enters the rejection list once, even if both flags are true. The rest convert to whole numbers. T5 has a missing wait and T6 has invalid text. Four complete plus two rejected equals all six. The final filter keeps T2 at 5 and T3 at 8. This report requires all fields to be valid. An analysis concerned only with waiting could adopt a different policy for a missing handling time, record it and recalculate coverage.</p>

<h2 id="frame-alignment">Match values by ticket even after a sort</h2>
<p>A second team supplies corrections for just two tickets in reverse order. Draw a line from each ticket ID to its own correction before adding. For Series arithmetic pandas aligns by index label. A label present on only one side generally produces a missing result for addition.</p>
<pre><code>changes = pd.Series([10, 1], index=["T2", "T1"])
adjusted = clean["wait"] + changes
print(adjusted)
# T1    3.0     2 + 1
# T2   15.0     5 + 10
# T3    NaN     8 + unknown
# T4    NaN     1 + unknown</code></pre>
<p>Converting the first two waits and the corrections to <a href="?lesson=python-numpy#array-layout">positional arrays</a> would give 2 + 10 = 12 and 5 + 1 = 6 when added. The total across these two tickets still equals 18, so a totals-only test misses the swap. Test an individual label. For a complete correction file require unique labels and identical membership.</p>
<p>Now agree on a partial-file policy. A missing ticket means zero change. A supplied ticket with a blank correction is an error. Check for duplicate and unfamiliar IDs first. Otherwise reordering the corrections to the known ticket IDs with <code>reindex</code> could silently drop a new ticket. The fill value applies only to newly introduced labels. Trace both versions against the same four waits.</p>
<pre><code>from ticket_tables import corrected_waits

print(changes.reindex(clean.index, fill_value=0).tolist())  # [1, 10, 0, 0]
revised = corrected_waits(clean, changes)
print(revised.tolist())  # [3, 15, 8, 1]
pd.testing.assert_series_equal(revised, corrected_waits(clean, changes.iloc[::-1]))</code></pre>
<p>The helper accepts signed <code>int64</code> changes, each between −9,999 and 9,999. A change of −2 removes two minutes. Adding it to T1 gives 2 − 2 = 0, a valid immediate reply. A change of −3 would give −1, so the helper checks each resulting wait against the original limits. It leaves the original frame intact. The final assertion reverses the corrections and checks every labelled result. Rerun with T7 in place of T1 to test the unknown-ID guard.</p>
<p>Assignment also aligns labels. After filtering, use a single operation like <code>clean.loc[clean["wait"] &gt;= 5, "slow"] = True</code> to write to the intended frame. If you need a fully populated Boolean column, use <code>clean["slow"] = clean["wait"] &gt;= 5</code>. Chaining two selections and writing through an intermediate result can leave the intended frame untouched. [<a href="https://pandas.pydata.org/docs/user_guide/indexing.html">Labels and indexing</a>]</p>

<h2 id="frame-groups">Reconcile a grouped calculation</h2>
<p>The mean is the total divided by the number of observations that supplied that total. Trace two counters per queue. T1 starts access at one ticket and 2 minutes. T2 starts billing at one and 5. T3 updates access to two and 2 + 8 = 10. T4 updates billing to two and 5 + 1 = 6. Means are 10 ÷ 2 = 5 and 6 ÷ 2 = 3 minutes.</p>
<pre><code>totals = {}
counts = {}
for row in clean.itertuples():
    key = row.queue
    totals[key] = totals.get(key, 0) + row.wait
    counts[key] = counts.get(key, 0) + 1
for key in counts:
    print(key, totals[key] / counts[key])

report = clean.groupby("queue", sort=True).agg(
    tickets=("wait", "size"), mean_wait=("wait", "mean")
)
print(report)</code></pre>
<p><code>itertuples</code> yields a row with named fields. The loop keeps a pair of running values per queue and performs one pass. The library expression groups matching keys, calculates each statistic and combines them into one row per queue. Each output name maps to a source column and an operation. <code>size</code> counts rows. <code>count</code> counts present values in a column. The mean skips missing numeric values by default, so verify the denominator when data are incomplete. Missing group keys can disappear from default grouping. Here the importer rejects them. [<a href="https://pandas.pydata.org/docs/user_guide/groupby.html">Grouping and aggregation</a>]</p>
<p>Each queue supplied two complete tickets out of three. To measure coverage, divide the included count by the incoming count and multiply by 100. Overall, (4 ÷ 6) × 100 ≈ 66.7%. Access has the longer mean among complete tickets. Its missing wait could have been especially short or long. Investigate exclusions before judging staffing.</p>
<p>To combine queues use (10 + 6) ÷ (2 + 2) = 4 minutes. If a fifth complete ticket arrived in billing with a wait of zero, the billing mean would be (6 + 0) ÷ 3 = 2 minutes and the overall mean would become 16 ÷ 5 = 3.2 minutes. Averaging the two new queue means equally gives (5 + 2) ÷ 2 = 3.5 because it grants the smaller group equal influence.</p>

<h2 id="frame-joins">Prove a directory lookup preserves the report</h2>
<pre><code>tickets            directory             expected output
T1 access  ──┐
T3 access  ──┴──→  access  Ada    ───→    T1 Ada, T3 Ada
T2 billing ──┐
T4 billing ──┴──→  billing Ben    ───→    T2 Ben, T4 Ben</code></pre>
<p>A join pairs rows with equal keys. Each ticket needs exactly one matching queue owner. Multiple tickets may use one directory entry, called a many-to-one join. Suppose the directory lists both Ada and Bo for access. Each of two access tickets now matches two rows. That produces 2 × 2 = 4 access rows plus 2 × 1 = 2 billing rows. Repeating the access waits raises the overall mean from 16 ÷ 4 = 4 to (10 + 10 + 6) ÷ 6 ≈ 4.33 minutes. A duplicate with the same owner name would multiply rows too.</p>
<pre><code>directory = pd.DataFrame(OWNERS, columns=["queue", "owner"])
joined = clean.reset_index().merge(
    directory, on="queue", how="left", validate="many_to_one", indicator=True
)
print(joined[["ticket", "owner", "_merge"]])</code></pre>
<p><code>reset_index()</code> preserves the ID as a column during a column-based merge. A left join retains unmatched tickets with missing owner data. An inner join would drop them. <code>validate</code> checks uniqueness on the directory side. An unmatched ticket can still pass that check, so require <code>_merge</code> to read <code>both</code> for every result. The download's <code>assign_owners(clean, OWNERS)</code> rejects missing directory fields, checks matches, restores the ticket index and verifies the original IDs and order. Reject missing keys before joining because pandas can match null keys on both sides. If shared ownership is intentional, establish a different reporting unit or allocation rule. Taking the first row without a rule can conceal a conflict. [<a href="https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html">Merge validation and indicators</a>]</p>
<p>Inspect likely output size before a large join. A key repeated 1,000 times on each side would generate 1,000 × 1,000 = 1,000,000 matches for that key alone. A full in-memory frame, copies and masks all consume storage. Where only grouped totals are needed, stream validated records, retain sums and counts per group, and separately track unique ticket IDs across batches.</p>

<h2 id="tables-practice">Practice and revision</h2>
<ol>
  <li>Run <code>python -m unittest -v test_ticket_tables</code>. Change T5's wait from blank to 0 in a copy of the fixture and recalculate the access mean and coverage by hand.</li>
  <li>Append <code>T7,24,access,,-1</code>. Show that one rejected record can trigger both flags. Test that every input ID belongs to exactly one output partition.</li>
  <li>Compare corrections in the supplied order with one reversal. Print results by ID from the helper and from adding the first two waits and the two changes by position. Identify which check can detect the wrong pairing.</li>
  <li>Run <code>assign_owners(clean, OWNERS + [("access", "Bo")])</code>, then try <code>OWNERS[:1]</code>. Explain which guard fails each time and what a safe reporting job should retain.</li>
</ol>
<details class="details"><summary>Check your reasoning</summary>
<p>Access now has (2 + 8 + 0) ÷ 3 ≈ 3.33 minutes and coverage 3 ÷ 3 = 100%. Total coverage is 5 ÷ 6 ≈ 83.3%. T7 has a missing wait and invalid hour and handling. Its ID should occur once in rejections. Compare the union of output ID sets with input IDs and require an empty intersection and unique indices.</p>
<p>Reordering a labelled correction file preserves T1 = 3 and T2 = 15. The duplicate access owner fails the many-to-one check. A directory containing only access passes uniqueness and fails the match check for billing. Keep the last validated report clearly dated, record the rejected run and obtain a corrected directory before replacing it.</p>
</details>
<p><strong>Revision.</strong> Define the row unit and keys. Retain raw text through validation. Reconcile accepted and rejected counts. Match by labels, check each denominator and test both uniqueness and coverage of lookup keys.</p>
`
};
