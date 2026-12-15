export const lesson = {
  id: "python-files",
  title: "Files, JSON and CSV",
  prerequisites: [
    "Complete 2.2, 2.3 and 2.5. Recall the differences between strings, integers, lists and dictionaries. A generator can produce one value each time the caller asks for the next item.",
    "Review how with assigns a resource to a name, how leaving a block triggers cleanup and how an exception can stop a calculation before it returns a result."
  ],
  objectives: [
    "Trace a file from path and bytes through decoding, parsing, validation and aggregation.",
    "Choose among a JSON document, one JSON value per line and CSV. Account for quoting, record boundaries and the original types of fields.",
    "Implement one-pass processing with an explicit policy for malformed records and duplicate identifiers, and estimate the memory it requires.",
    "Publish only a complete snapshot and prove that failed processing preserves the previous report."
  ],
  html: `
<h2 id="files-text">Find the file and recover the original text</h2>
<p>The shift manager receives two exports of the same help desk. One comes from a spreadsheet and one from a service. The dashboards disagree after a ticket key gains a comma. Another ticket's accented identifier has been shortened. A failed run leaves a blank report in the place where the previous shift's figures used to be. These incidents point to different boundaries. Draw the route taken by a single value before changing the counting logic.</p>
<figure><pre tabindex="0">path → open file → bytes → decode → text → parse → fields
                                                     ↓
report ← replace ← staged output ← aggregate ← validate</pre>
<figcaption>The path selects the source. Decoding gives characters, parsing gives structure and validation gives accepted facts. Only a complete result moves into the report path.</figcaption></figure>
<p>A <strong>path</strong> identifies a location in the filesystem. A relative path starts from the program's current working directory. An absolute path includes the root of its filesystem. Use <code>pathlib.Path</code> to build paths with the platform's own separators. In a script, compare these choices before opening anything.</p>
<pre><code>from pathlib import Path

print(Path.cwd())
print((Path("exports") / "queue.csv").resolve())
print(Path(__file__).resolve().with_name("queue.csv"))</code></pre>
<p>The slash between Path and a name joins path components. The first print shows the working directory. The second shows where a relative input would point, resolving to an absolute path. The third chooses a sibling of the script itself using its file name. A shell launched from a scheduler may start in a different directory from your editor. Use a script-relative path for a bundled fixture. For data the operator supplies, accept a path argument and document the directory used for relative paths. Interactive prompts often have no <code>__file__</code>. A missing path raises FileNotFoundError when opened for reading. Check the actual resolved path before assuming a file is empty. [<a href="https://docs.python.org/3.14/library/pathlib.html">Path construction and file operations</a>]</p>
<p>A <strong>byte</strong> holds one of 256 values, numbered 0 through 255. A file stores bytes. Python <code>str</code> holds Unicode text, a sequence of code points. A code point is a number assigned to an element of text. A visible character can involve several code points. An <strong>encoding</strong> defines how to turn text into bytes and how to recover it. Use UTF-8 for both operations in this exercise. The example contains a single precomposed é.</p>
<pre><code>key = "Cé"
stored = key.encode("utf-8")
print(len(key), list(stored), len(stored))  # 2 [67, 195, 169] 3
print(stored.decode("utf-8"))              # Cé</code></pre>
<p>C occupies one byte, 67. The code point é occupies two, 195 and 169. Add one and two to get three bytes for two code points. The first two bytes are 67 and 195. The latter starts a sequence whose second byte is missing. Try <code>stored[:2].decode("utf-8")</code> to see UnicodeDecodeError. A byte limit cannot safely be used as a character count. Replacing or ignoring invalid bytes may merge two identifiers. Keep strict decoding for this export and investigate the producer if it fails. Text-mode file reading handles multibyte sequences across its internal buffer boundaries. In binary mode, <code>open(path, "rb")</code> returns bytes on a read and leaves decoding to you. [<a href="https://docs.python.org/3.14/howto/unicode.html">Python Unicode guide</a>]</p>
<pre><code>from pathlib import Path

with Path("queue.csv").open("r", encoding="utf-8", newline="") as source:
    for line in source:
        print(repr(line))</code></pre>
<p>Run this after creating the CSV fixture below. The mode <code>"r"</code> requests reading. The file is a context manager and closes on normal exit or an exception. The empty newline setting recognises standard line endings and returns them untranslated for the CSV parser. <code>repr</code> displays escape sequences such as <code>\\n</code>, which helps when a field unexpectedly contains a newline. A full <code>read()</code> gives all remaining text. Iteration instead requests successive lines. A single enormous line can still exceed available memory. This lesson assumes modest lines and local files.</p>

<h2 id="files-json">Choose a JSON document boundary</h2>
<p><strong>JSON</strong> is a text format with objects for named fields, arrays for ordered values and individual strings, numbers, Boolean values or null. Inspect the smallest input first. In this Python example, the outer single quotes delimit a Python string. Inside, the double quotes are part of the JSON.</p>
<pre><code>import json

raw = '{"key":"007","status":"queued","minutes":7}'
row = json.loads(raw)
print(type(row), row["key"], row["minutes"] + 1)
# &lt;class 'dict'&gt; 007 8
print(json.dumps(row, sort_keys=True))
# {"key": "007", "minutes": 7, "status": "queued"}</code></pre>
<p>Read the value by hand. Braces enclose an object. Each name is paired with a value using a colon. The commas separate fields. The quoted key value is text, preserving its two leading zeros. The unquoted minutes value is an integer, so adding one gives eight. A JSON array decodes to a list. A JSON object becomes a dictionary by default. True, false and null in the file use lowercase <code>true</code>, <code>false</code> and <code>null</code>. They decode to True, False and None. An unquoted number with a fractional part normally becomes a float. A quoted number stays text.</p>
<p><code>loads</code> parses one document from a string here. <code>dumps</code> produces a string. <code>load(source)</code> takes an open file and <code>dump(value, target)</code> writes to one. A round trip may change spacing and field order. Compare the decoded fields if meaning is what matters. Parsing untrusted text as executable Python would give the input powers far beyond data representation. Use a format parser.</p>
<h3>From a small document to a stream</h3>
<p>Try the <a href="../#lesson/python-data/lab">original JSON queue lab</a>. Its input is a single array of three objects with statuses queued, done, queued. Count matches in order, starting at zero. Add one for the first queued status, zero for done and one for the final queued status. The result is two. For a small export, loading the entire list lets you check its length and revisit any entry. As the file grows, the list and its decoded records must all fit in memory. Merely changing the later loop into a generator cannot undo that initial allocation.</p>
<p>For this shift, agree on a different framing called <strong>JSON Lines</strong>. Each physical line contains one complete JSON document, here an object. Save the following as UTF-8 text in <code>queue.jsonl</code>. Omit square brackets and separators between records. A final newline is fine. A blank record is invalid under this contract.</p>
<pre><code>{"key":"A,1","status":"queued","minutes":7}
{"key":"B","status":"done","minutes":0}
{"key":"Cé","status":"queued","minutes":12}</code></pre>
<p>Calling <code>json.load</code> on this entire three-document file raises a JSONDecodeError for extra data. Instead, parse one line at a time. A string containing an escaped <code>\\n</code> can represent a newline inside a record while keeping the document on one physical line. A pretty-printed object spread across several lines violates this particular framing.</p>
<pre><code>def unique_fields(pairs):
    row = {}
    for name, value in pairs:
        if name in row:
            raise ValueError("repeated field")
        row[name] = value
    return row

def json_rows(source):
    for position, line in enumerate(source, start=1):
        try:
            row = validate(json.loads(line, object_pairs_hook=unique_fields))
        except ValueError as error:
            raise ValueError(f"invalid JSON record {position}") from error
        yield row</code></pre>
<p><code>enumerate</code> pairs each line with a position, starting at one for human reporting. <code>object_pairs_hook</code> gives our function the name-value pairs before converting them to a dictionary. With two fields both called minutes, the default decoder would keep only the last value. Once the earlier value disappears, a later key-set check cannot detect the conflict. Our function rejects the second occurrence. The validation step below checks the completed object. JSONDecodeError is a subclass of ValueError, so the handler retains the source position for both kinds of problem and chains the cause. Each yield passes a single accepted row to the consumer. [<a href="https://docs.python.org/3.14/library/json.html">Python JSON decoding and repeated names</a>]</p>

<h2 id="files-csv">Recover CSV fields before converting values</h2>
<p><strong>CSV</strong> usually uses commas to separate values in a record. The first record here names the columns. Save this fixture as <code>queue.csv</code> using UTF-8. In the first data record the comma inside the quoted ticket key belongs to the key.</p>
<pre><code>key,status,minutes
"A,1",queued,7
B,done,0
Cé,queued,12</code></pre>
<p>Start with a deliberately limited approach. For a record known to have no quotes, embedded commas or embedded line endings, <code>"B,done,0".split(",")</code> gives three strings. Now predict the result for the first row. Splitting at every comma gives four fragments. The fragments containing A and 1 each retain a quote, and every column after the key shifts. A correct parser tracks whether it is inside quotes. When it sees the opening quote it enters a quoted field. It keeps the comma after A as data, exits at the closing quote, then treats the next comma as a separator. A doubled quote inside a quoted field represents one literal quote. A quoted field can even include a newline. Let the standard library maintain this state.</p>
<pre><code>import csv
from pathlib import Path

with Path("queue.csv").open(encoding="utf-8", newline="") as source:
    reader = csv.reader(source, strict=True)
    header = next(reader, None)
    print(header)
    print(next(reader))
# ['key', 'status', 'minutes']
# ['A,1', 'queued', '7']</code></pre>
<p>The first <code>next</code> supplies a default of None when the source has no record. The second expects a data record because this fixture contains three. Each parsed record is a list of strings. The reader removes structural quotes. <code>strict=True</code> detects certain malformed input, including an unclosed quoted field at the end. It cannot determine your expected header or column count. Validate both. Read files with <code>newline=""</code> so the CSV module can handle line endings inside fields correctly. A row containing a quoted newline spans two physical lines. A logical record number and the reader's physical line count can differ. [<a href="https://docs.python.org/3.14/library/csv.html">CSV readers, writers and newline handling</a>]</p>
<pre><code>FIELDS = ["key", "status", "minutes"]
if header != FIELDS:
    raise ValueError("expected header key,status,minutes")

def convert(fields):
    if len(fields) != len(FIELDS):
        raise ValueError("wrong field count")
    key, status, raw = fields
    if not raw.isascii() or not raw.isdecimal() or len(raw) &gt; 5:
        raise ValueError("expected 1 to 5 ASCII digits")
    return validate({"key": key, "status": status, "minutes": int(raw)})</code></pre>
<p>Check width before unpacking. The CSV field <code>"007"</code> in the key column must remain that exact string. In the minutes column the same characters represent seven. The ASCII test restricts the alphabet. The decimal test requires one or more decimal digits. Together they select ordinary digits 0 through 9. The length bound rules out long fields even if they contain only zeros. This is a narrower input grammar than the exploratory parser in 2.5. We reject signs, spaces and fractional strings here because the exporter agreed to a specific interchange format. The downloadable version performs the checks inside its reader to include the failing record number. The separator and quoting conventions make up the CSV <strong>dialect</strong>. Use the same dialect when writing. Try one round trip without changing the practice file.</p>
<pre><code>import csv
from io import StringIO

fields = ['A,"1"', "queued", "7"]
with StringIO(newline="") as target:
    csv.writer(target).writerow(fields)
    print(target.getvalue().rstrip())
    target.seek(0)
    print(next(csv.reader(target)) == fields)</code></pre>
<p>The first print shows <code>"A,""1""",queued,7</code>. The outer quotes protect the comma and each internal quote is doubled. <code>seek(0)</code> returns to the beginning of the stream. The reader then recovers the three original fields, so the comparison prints True.</p>

<h2 id="files-validate">Reconcile the shift under one contract</h2>
<p>A <strong>schema</strong> describes the expected structure, types and constraints. The report represents each ticket once at a single observation time. Both inputs must produce the same Python types after parsing. A JSON minutes field must already be an integer. A CSV minutes field must first follow the explicit text conversion rule. Validate immediately, before counting.</p>
<pre><code>STATUSES = ("queued", "done")

def validate(row):
    if not isinstance(row, dict) or set(row) != set(FIELDS):
        raise ValueError("expected key, status and minutes")
    key = row["key"]
    if not isinstance(key, str) or not key or key != key.strip():
        raise ValueError("expected a nonempty trimmed key")
    if row["status"] not in STATUSES:
        raise ValueError("unknown status")
    if type(row["minutes"]) is not int or not 0 &lt;= row["minutes"] &lt;= 10080:
        raise ValueError("minutes must be an integer from 0 to 10080")
    return row</code></pre>
<p>Set equality on dictionary keys ignores field order but rejects unexpected or missing names. Key comparison uses exact text. The check rejects surrounding whitespace and allows internal punctuation. An empty key cannot identify a case. The exact integer test excludes a Boolean, because True could otherwise act like one in arithmetic. The upper limit is a local agreement for this export. Sixty minutes in an hour times 24 hours gives 1,440 minutes in a day. Multiply by seven to get 10,080 minutes. A longer wait would need investigation or a changed contract. This example allows an empty JSON Lines file or a CSV header with no data rows. A CSV with no header fails. An empty export might represent a quiet shift or a failed extraction, so check it against the source before drawing any staffing conclusion. A valid JSON value such as null or an array can still fail this record check.</p>
<pre><code>def aggregate(rows):
    seen = set()
    counts = {status: 0 for status in STATUSES}
    total = 0
    for position, row in enumerate(rows, start=1):
        if row["key"] in seen:
            raise ValueError(f"duplicate ticket at record {position}")
        seen.add(row["key"])
        counts[row["status"]] += 1
        total += row["minutes"]
    return {"counts": counts, "tickets": len(seen), "total_minutes": total}</code></pre>
<table>
  <caption>Trace either fixture after parsing</caption>
  <thead><tr><th scope="col">Key</th><th scope="col">Queued</th><th scope="col">Done</th><th scope="col">Total minutes</th><th scope="col">Distinct keys</th></tr></thead>
  <tbody>
    <tr><td>A,1</td><td>1</td><td>0</td><td>0 + 7 = 7</td><td>1</td></tr>
    <tr><td>B</td><td>1</td><td>1</td><td>7 + 0 = 7</td><td>2</td></tr>
    <tr><td>Cé</td><td>2</td><td>1</td><td>7 + 12 = 19</td><td>3</td></tr>
  </tbody>
</table>
<p>Reconcile 2 queued plus 1 done with 3 distinct keys. Now append B again with status queued. A counter without the set would report four tickets and show B in both categories. This input has no timestamp or authoritative ordering for resolving conflicts. Reject the snapshot. Two independent copies of the same export are alternative feeds for comparison. Concatenating both would count the same shift twice.</p>
<p>The generator keeps at most the current record and parser state as it streams. The set keeps all distinct keys. With n bounded-size records and k distinct bounded-size keys, parsing and expected set work scale with n. Additional storage scales with k plus the largest record and input buffers. For one million unique keys the set holds a million entries even if each record is discarded immediately. For larger jobs a database uniqueness constraint can move this responsibility to storage. A full snapshot must either pass or leave the previous report in place. In an exploratory report like 2.5, skipping a bad record may be acceptable if the boundary is known, rejects are counted and consumers see the loss. A broken CSV quote can obscure later boundaries. Skipping one physical line could manufacture records, so stop that file.</p>

<h2 id="files-publish">Publish one complete file</h2>
<p>Opening a destination in <code>"w"</code> mode truncates an existing file immediately. If writing then fails, readers may see an empty or partial report. Stage the new contents in a uniquely named temporary file in the destination directory. Finish and close it. Only then replace the destination in one filesystem operation.</p>
<pre><code>from pathlib import Path
from tempfile import NamedTemporaryFile
import json
import os

def publish(report, destination):
    temporary = None
    try:
        with NamedTemporaryFile(
            mode="w", dir=destination.parent, encoding="utf-8", delete=False
        ) as target:
            temporary = Path(target.name)
            json.dump(report, target, sort_keys=True, allow_nan=False)
            target.write("\\n")
        os.replace(temporary, destination)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)</code></pre>
<p>The directory choice keeps both paths on the same filesystem. <code>delete=False</code> retains the temporary name after close for the replacement. Sorting keys gives a predictable display. <code>allow_nan=False</code> prevents writing nonstandard numeric markers such as NaN, an undefined numeric value. The context manager closes the handle before replacement. The finally block removes an abandoned temporary file. After a successful move the old temporary name no longer exists, and <code>missing_ok=True</code> accepts that case. A permissions failure during cleanup can still surface, as in 2.5. [<a href="https://docs.python.org/3.14/library/tempfile.html#tempfile.NamedTemporaryFile">Named temporary files</a>] [<a href="https://docs.python.org/3.14/library/os.html#os.replace">File replacement semantics</a>]</p>
<p>On a local filesystem supporting atomic replacement, a reader opening the report path sees the previously published file or the completed replacement. This guarantee concerns visibility at one path. An already-open reader can continue using an earlier file. Two successful writers can still overwrite one another, so assign one publisher or coordinate versions. Surviving sudden power loss may require further filesystem-specific synchronisation. Here the operator chooses a separate output path, with permission to replace its existing contents.</p>
<h3>Keep the file open until its consumer finishes</h3>
<pre><code>from contextlib import closing
from pathlib import Path
from ticket_files import aggregate, csv_rows, json_rows

def read_rows(path):
    readers = {".csv": csv_rows, ".jsonl": json_rows}
    if path.suffix not in readers:
        raise ValueError("use .csv or .jsonl")
    with path.open("r", encoding="utf-8", newline="") as source:
        yield from readers[path.suffix](source)

with closing(read_rows(Path("queue.csv"))) as rows:
    report = aggregate(rows)</code></pre>
<p>This excerpt uses the complete <code>csv_rows</code> and <code>json_rows</code> from the download. The readers dictionary stores functions. Selecting the function by suffix and calling it creates a stream. Replacing <code>yield from</code> with <code>return</code> here would hand the caller a deferred reader and close its file before the first record was read. Keeping the generator suspended inside the with block makes the resource lifetime match its use.</p>
<h3>Run and break the pipeline</h3>
<p>Download <a href="./examples/phase-02/ticket_files.py" download>ticket_files.py</a> and <a href="./examples/phase-02/test_ticket_files.py" download>test_ticket_files.py</a>. Run the first two commands from their folder. The demo creates and reads its own temporary files. For the next two commands, use the text fixtures above and choose fresh report names in a practice directory.</p>
<pre><code>python3 ticket_files.py
python3 -m unittest -v test_ticket_files
python3 ticket_files.py queue.csv from-csv.json
python3 ticket_files.py queue.jsonl from-lines.json</code></pre>
<p>Expect eight passing tests. The demo prints the following single JSON document. When paths are supplied the script saves the result to the destination. Open both reports and compare their values.</p>
<pre><code>{"counts": {"done": 1, "queued": 2}, "tickets": 3, "total_minutes": 19}</code></pre>
<p>In the complete program <code>read_rows</code> chooses a reader by the file suffix. <code>yield from</code> forwards its individual records while keeping the source file open inside the with block. The caller uses <code>closing</code> on that generator so an early stop during duplicate detection closes the suspended stream. Only a completed aggregate reaches publish. The tests simulate a failed replacement and an invalid output number and check the old file and temporary directory directly.</p>
<ol>
  <li>Replace B with B,2 in both fixtures. Predict the CSV quoting required and check that the totals agree. Replace the CSV reader with a naive split in a copy to reproduce the original disagreement.</li>
  <li>Append a repeated key to the JSON Lines fixture. Run it against the previously produced practice report. Check the failing record number and compare the destination before and after. First change the repeated key to an unused key and verify that the row now passes. Then change only its JSON minutes to true. Which layer now stops the run?</li>
  <li>Write a test for an extra column arriving after three correct CSV records. Require an explicit failure and preservation of a known earlier report. Explain what the reader would observe if you opened the destination for writing before the loop.</li>
</ol>
<details><summary>Check the investigation and add a regression test</summary>
<p>The new key B,2 must appear as <code>"B,2"</code> in the CSV. The two numeric counts and 19 total minutes stay the same. A repeated ticket at position four reaches the aggregate and fails uniqueness. A Boolean wait fails validation before reaching that step. Add this method to TicketFileTests, which creates fresh source and destination paths in a temporary directory for each test.</p>
<pre><code>def test_late_extra_field(self):
    self.source.write_text(SAMPLE + "D,done,5,extra\\n", encoding="utf-8")
    self.destination.write_bytes(b"old")
    with self.assertRaisesRegex(ValueError, "record 4"):
        build(self.source, self.destination)
    self.assertEqual(self.destination.read_bytes(), b"old")</code></pre>
<p>An early open for writing could erase the old bytes even if no new report ever completed. The byte comparison tests this consequence independently of the raised exception.</p></details>
<h2 id="files-revision">Revision sheet</h2>
<ul>
  <li>Resolve the intended path and name the encoding. Trace bytes, characters, records and typed fields separately.</li>
  <li>Agree on document boundaries. Parse JSON Lines by line and CSV by logical record. Check repeated names, header order, column counts and field values.</li>
  <li>Define the unit being counted. Reconcile counts with unique keys and budget memory for retained state.</li>
  <li>Choose the failure policy before calculating. Stage and close a complete result before replacing its path. Test the last good output after a failed run.</li>
</ul>`
};
