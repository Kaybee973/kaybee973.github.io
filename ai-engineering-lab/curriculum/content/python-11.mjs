export const lesson = {
  id: "python-async",
  title: "APIs and Asynchronous Programming",
  prerequisites: [
    "Recall how a function returns a value and a generator yields one record at a time in 2.3. Use the exception and cleanup rules from 2.5 and the JSON checks from 2.6.",
    "Run Python 3.11 or newer. The examples use only the standard library. Every request goes to a local script."
  ],
  objectives: [
    "Read an HTTP exchange and distinguish an unsuccessful request, an invalid page and a bad ticket.",
    "Trace a cursor through empty and repeated pages, and decide when a report is complete.",
    "Schedule independent work, calculate when it finishes and explain when concurrency would give the wrong result.",
    "Set deadlines, handle cancellation and test that worker limits and output order hold during failures."
  ],
  html: `
<h2 id="api-contract">What crossed the service boundary?</h2>
<p>The morning report shows one access ticket and no billing tickets. The export service has a limit on how many tickets it returns at once. Did billing have a quiet shift, did the client stop too soon, or did a later request fail? Each explanation calls for a different response. Start by recording what the client asked for and what came back.</p>
<p>An <strong>application programming interface</strong> (API) is an agreement about operations, accepted inputs, results and failures. The client asks for an operation. The server handles that request and sends a response. Here the messages follow HTTP, the Hypertext Transfer Protocol. A resource is the thing being addressed, such as the tickets for a shift. An endpoint is where the client can perform a particular operation. Here is a simplified exchange written as HTTP/1.1 text. Our examples simulate it without sending traffic.</p>
<pre><code>Client → server
GET /tickets?cursor=B HTTP/1.1
Host: support.example
Accept: application/json

Server → client
HTTP/1.1 200 OK
Content-Type: application/json

{"items":[{"ticket":"T2","queue":"billing","wait":5}],"next":null}</code></pre>
<ul>
  <li><code>GET</code> is the method. It requests a representation of a resource. The path <code>/tickets</code> selects the collection. The query after <code>?</code> identifies a position inside it. Omit that query on the first request.</li>
  <li>Headers carry extra information. The client names the host and asks for JSON with Accept. The response announces its actual format with Content-Type. A blank line separates headers from the body. In a real client, pass the cursor as a query parameter so the library can encode special characters.</li>
  <li>The status code describes the outcome of the HTTP request. The body carries bytes. Our contract requires 200, a JSON media type and a UTF-8 body encoding a page. A page has exactly two fields. The list <code>items</code> holds objects and <code>next</code> holds a nonblank string or JSON null. Null becomes Python None.</li>
  <li>The reporting layer checks each ticket. Here T2 is an identifier, billing is the queue and 5 is the number of whole minutes the customer waited. A page can be well formed yet contain a negative wait or a duplicate ticket. A parser that only checks whether JSON can be decoded would miss both.</li>
</ul>
<table>
  <caption>How this client treats familiar HTTP outcomes</caption>
  <thead><tr><th scope="col">Observation</th><th scope="col">Reasoning</th><th scope="col">Action</th></tr></thead>
  <tbody>
    <tr><td>200 with HTML</td><td>The format differs from the agreed JSON page.</td><td>Stop and check the URL and service configuration.</td></tr>
    <tr><td>204 No Content</td><td>HTTP reports success but supplies no page to inspect.</td><td>Reject this response for this endpoint. Require a final page even for an empty shift.</td></tr>
    <tr><td>400 Bad Request or 404 Not Found</td><td>The request appears invalid or the server cannot supply the addressed resource.</td><td>Inspect parameters, route and resource identity before another attempt.</td></tr>
    <tr><td>429 Too Many Requests</td><td>The caller has sent too many requests in a time window.</td><td>Reduce the rate. If the response includes Retry-After, account for its delay in the job budget.</td></tr>
    <tr><td>503 Service Unavailable</td><td>The service may be temporarily unable to respond normally.</td><td>Withhold the report. Consider a limited retry only if safe and time permits.</td></tr>
  </tbody>
</table>
<p>Read the <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-15">HTTP status definitions</a> and the <a href="https://www.rfc-editor.org/rfc/rfc6585.html#section-4">429 specification</a>. To see what happens on the other side of the connection, compare the local GET and POST routes in <a href="../#lesson/http-api">HTTP APIs with FastAPI</a>.</p>
<h3>Build a check in layers</h3>
<p>Save <a href="./examples/phase-02/ticket_api.py" download>ticket_api.py</a> and <a href="./examples/phase-02/test_ticket_api.py" download>test_ticket_api.py</a> in one folder. Save the following short experiments beside them. A Response holds the numeric status, body bytes and media type. Predict which check will fail for each input.</p>
<pre><code>from ticket_api import Response, decode_page

for reply in [
    Response(503, b"busy"),
    Response(200, b'{"items": []}'),
    Response(200, b'{"items": [{"wait": -1}], "next": null}')
]:
    try:
        print(decode_page(reply))
    except (RuntimeError, ValueError) as error:
        print(type(error).__name__, error)</code></pre>
<details><summary>Trace the three replies</summary>
<p>The first raises RuntimeError for status 503. Parsing the text “busy” as JSON first would hide that useful status. The second raises ValueError because next is missing. The third prints <code>([{'wait': -1}], None)</code>. It satisfies the page checks but the application still has to reject this ticket.</p>
<p>Open <code>decode_page</code>. It separates the media type from optional parameters at the first semicolon and compares the lower-case name. It decodes UTF-8 and uses two hooks in <a href="https://docs.python.org/3/library/json.html#json.loads">json.loads</a>. The first rejects duplicate keys before the last value can overwrite an earlier one. The second rejects special numeric constants such as NaN. Only then does it check the page fields and each item's structure. A real transport should also bound response size before loading a page into memory.</p></details>

<h2 id="api-pages">Follow the cursor all the way to the end</h2>
<p><strong>Pagination</strong> divides a result across responses. In this API a cursor is a token that the server gives us to request the next page. Treat it as opaque. Echo the exact value without interpreting, incrementing or trimming it. This server could switch from “B” to “x+9” without changing our algorithm. Another API might use page numbers and different stopping rules.</p>
<pre><code>Initial request       cursor A           cursor B
  T1, next A  ─────→  [], next B  ─────→  T2, next null  ─────→  stop
  2 minutes           no rows             5 minutes</code></pre>
<p>Read from left to right. The middle page has zero rows and still points forward. Sketch two small pieces of state on paper, the tokens already requested and the rows accepted so far. Assume for this trace that both tickets pass validation.</p>
<table>
  <caption>State immediately after accepting each page</caption>
  <thead><tr><th scope="col">Request</th><th scope="col">Visited positions</th><th scope="col">Accepted ticket IDs</th><th scope="col">Running wait, minutes</th><th scope="col">Decision</th></tr></thead>
  <tbody>
    <tr><td>Start</td><td>Start</td><td>T1</td><td>0 + 2 = 2</td><td>Ask for A.</td></tr>
    <tr><td>A</td><td>Start, A</td><td>T1</td><td>2 + 0 = 2</td><td>Ask for B.</td></tr>
    <tr><td>B</td><td>Start, A, B</td><td>T1, T2</td><td>2 + 5 = 7</td><td>Finish on null.</td></tr>
  </tbody>
</table>
<p>Three requests yielded two tickets. Divide seven minutes by two tickets to get a mean wait of 3.5 minutes per ticket. Dividing by three would give minutes per page. Stopping on the empty page would lose T2 and leave the misleading mean of 2 minutes.</p>
<h3>Start with a plain loop</h3>
<p>For a trusted, finite fixture we can read from a dictionary. The key None represents the initial request. We handle the final None immediately after reading a page so the loop never mistakes it for a request to restart.</p>
<pre><code>from ticket_api import PAGES

def walk(pages):
    cursor = None
    seen = set()
    while True:
        if cursor in seen:
            raise ValueError("cursor cycle")
        seen.add(cursor)
        page = pages[cursor]
        yield from page["items"]
        cursor = page["next"]
        if cursor is None:
            return

print([row["ticket"] for row in walk(PAGES)])  # ['T1', 'T2']</code></pre>
<p>The invariant is that each position is requested at most once. Change the last token from null to A. The next pass finds A in seen and fails before another request. A broken server could also keep returning fresh tokens forever. The full implementation adds a positive page limit. If the last permitted page points ahead, fail the operation. Returning normally would suggest a complete report.</p>
<p>Cycle detection protects positions. It cannot detect T1 appearing on two different pages. Track ticket IDs separately and decide what to do with duplicate or conflicting values. A changing service could also skip tickets while returning unique IDs. Ask for a stable snapshot or reconcile the export against the source. Stage results until every required check passes. A generator may already have delivered rows when a later request fails.</p>

<h2 id="api-scheduling">When does an asynchronous operation run?</h2>
<p>Most of the time spent fetching a page may be spent waiting for the network. During that interval the interpreter could work on a different operation. A function defined with <code>async def</code> and no <code>yield</code> in its body is a <strong>coroutine function</strong>. Calling it creates a coroutine object, even if the function has no explicit return statement. That object describes a computation that can pause and resume. Calling it alone does not run the body. A <strong>task</strong> manages the execution of a coroutine. An <strong>event loop</strong> gives ready tasks turns and watches for events such as timers and incoming data.</p>
<p>Use <code>await</code> inside an asynchronous function to get the result of an operation that can be awaited. If it needs to wait, the calling task can suspend so another ready task can run. If the result is immediately available, execution may continue without a switch. Directly awaiting a coroutine runs it as part of the current task. To overlap two independent waits, schedule both before waiting for either result.</p>
<pre><code>import asyncio

async def label(name, delay):
    print("start", name)
    await asyncio.sleep(delay)
    print("done", name)
    return name

async def compare():
    first = label("A", 0.08)
    print("created")
    await first
    await label("B", 0.03)
    async with asyncio.TaskGroup() as group:
        a = group.create_task(label("A", 0.08))
        b = group.create_task(label("B", 0.03))
    print(a.result(), b.result())

asyncio.run(compare())</code></pre>
<p>Run this as a script. <code>asyncio.run</code> sets up the loop, runs compare and closes the loop. In a notebook that already runs a loop, use <code>await compare()</code> instead. The first print is “created”. A starts and finishes before B starts in the first pair. In the second pair, the group schedules both jobs and waits for them when the block ends. B normally finishes first, but the final print reads A then B by variable name. Rely on the recorded results because the order of diagnostic messages can vary. See <a href="https://docs.python.org/3.14/library/asyncio-task.html#coroutines">coroutines and tasks</a>.</p>
<pre><code>Ideal elapsed time in milliseconds
sequential  A [0 ───────────── 80] B [80 ── 110]
overlapped  A [0 ───────────── 80]
            B [0 ── 30]</code></pre>
<p>One second contains 1,000 milliseconds, so 0.08 seconds × 1,000 gives 80 milliseconds and 0.03 seconds × 1,000 gives 30. With negligible overhead and no contention, sequential waiting takes 80 + 30 = 110 milliseconds. When both start together the longer wait determines completion at 80 milliseconds. The saving is 110 − 80 = 30 milliseconds. Measurements will include scheduling time and may differ. Operations that overlap in time are concurrent. Executing instructions simultaneously is parallelism. Our example needs only one loop thread.</p>
<p>Choose the schedule from the dependencies. B's cursor in the page trace is unknown until A returns. Those requests must run sequentially even with async code. Once the two queue names are known, their owner lookups can overlap. For a small in-memory dictionary, a normal loop is simpler and usually faster. The sleep here models a remote lookup. Calling a blocking function such as <code>time.sleep</code> on the loop thread would hold up every task there, including timers. See the <a href="https://docs.python.org/3.14/library/asyncio-dev.html#running-blocking-code">guidance on blocking work</a>.</p>
<h3>Make the dependency replaceable</h3>
<p>In the downloaded example, ScriptedAPI accepts a dictionary of planned responses. Calling get_page records the cursor once the coroutine starts. The call to <code>await asyncio.sleep(0)</code> yields control so other tasks can run. A dictionary supplies a page to encode as JSON. An integer supplies a status, a Response supplies the exact body bytes and an exception simulates a failed call. It models the transport boundary while keeping the real parser and traversal in the test.</p>
<pre><code>import asyncio
from ticket_api import PAGES, ScriptedAPI, iter_tickets

async def inspect_shift():
    api = ScriptedAPI(PAGES)
    stream = iter_tickets(api)
    print(api.calls)
    async for row in stream:
        print(row["ticket"], list(api.calls))

asyncio.run(inspect_shift())</code></pre>
<p>An async def containing yield creates an <strong>asynchronous generator</strong>. Use <code>async for</code> to request one value at a time, allowing a wait before that value arrives. To advance by just one row inside a coroutine, write <code>row = await anext(stream)</code>. Once all rows are exhausted, a further call to <code>anext</code> without a default raises StopAsyncIteration when awaited. The empty call log becomes <code>[None]</code> at T1 and <code>[None, 'A', 'B']</code> at T2. No ticket was yielded for A, so the next request for a row crossed two pages. The iterator awaits each response, decodes it, checks the next token against visited positions and yields the rows. A cyclic page fails before its rows are delivered. If you deliberately stop early, use <code>async with contextlib.aclosing(stream)</code> around the loop to close the generator promptly.</p>

<h2 id="api-deadlines">Limit waiting and decide what can be repeated</h2>
<p>A <strong>timeout</strong> limits how long an operation may wait. A <strong>deadline</strong> specifies when the allowed time ends. A transport can have separate allowances for opening a connection and reading a response. This example wraps the full wait for each scripted reply in <code>asyncio.timeout(timeout)</code>. Decoding and downstream processing happen outside that per-request block. Even if every page arrives within two seconds, four pages taking 1.5 seconds each would take 1.5 + 1.5 + 1.5 + 1.5 = 6 seconds. A report due in five seconds needs a separate budget across the job.</p>
<pre><code>import asyncio
from ticket_api import PAGES, ScriptedAPI, iter_tickets

async def read_all(api):
    try:
        async with asyncio.timeout(5):
            return [row async for row in iter_tickets(api, timeout=2)]
    except TimeoutError:
        print("Incomplete shift")
        raise

api = ScriptedAPI({**PAGES, "A": TimeoutError()})
try:
    asyncio.run(read_all(api))
except TimeoutError:
    print("Report withheld", api.calls)</code></pre>
<p>The script injects a timeout without waiting. Expect “Incomplete shift” then <code>Report withheld [None, 'A']</code>. The list was never returned. For a real expiry the timeout context requests cancellation of the current task. At a suspension point, Python can raise <code>asyncio.CancelledError</code> inside it. Keep resource release in finally or a context manager. If you catch cancellation for cleanup, re-raise it. On exit the timeout context converts cancellation that it initiated into TimeoutError, caught outside the block. Cancellation initiated by a caller should propagate as cancellation. A task blocked in ordinary Python code may delay delivery. Cleanup can also take time. These are cooperative budgets. See <a href="https://docs.python.org/3.14/library/asyncio-task.html#timeouts">timeouts</a> and <a href="https://docs.python.org/3.14/library/asyncio-task.html#task-cancellation">task cancellation</a>.</p>
<h3>The response was lost. Did the server act?</h3>
<p>Imagine sending a request to create a ticket. The server writes T8, then the response is lost. Sending another create request could produce T9 for the same incident. An operation is <strong>idempotent</strong> if repeating it has the same intended effect on the server as doing it once. GET is intended for reading. A second GET can show changed data without violating that rule. A PUT that sets a known record to a specified value is idempotent by HTTP semantics. A POST to create a fresh record carries no such general promise. See <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2">HTTP method semantics</a>.</p>
<p>If a service supports an idempotency key, send the same key and payload for retries of one logical operation within the documented retention window. A fresh key indicates another operation. Without such support, reconcile the original outcome first. Even when reading is safe to repeat, adding a repeated page to local totals twice is an error. The reference client deliberately stops on failures. A production retry policy must bound attempts and delay, respect the remaining budget and distinguish temporary failures from broken request or data contracts.</p>
<details><summary>Budget exercise. A GET has 900 milliseconds total. The first attempt used 350 and a required delay costs 400. Can a second attempt use its full 300 millisecond allocation?</summary>
<p>After the first attempt, 900 − 350 = 550 milliseconds remain. Waiting takes that to 550 − 400 = 150. A full 300 would exceed the budget by 150. If a shorter attempt is useful, allow at most the remaining time with room for cleanup. Otherwise stop and report failure.</p></details>

<h2 id="api-workers">Keep independent requests within capacity</h2>
<p>A report needs four independent lookups. The service allows two active requests for this job. One worker handles one lookup at a time. As soon as a worker finishes, it takes the next available input. Use the order A, B, C, D with durations 70, 30, 20 and 40 milliseconds. Assume no scheduling overhead.</p>
<pre><code>worker 1    A [0 ─────────────── 70]
worker 2    B [0 ── 30] C [30 ─ 50] D [50 ───── 90]</code></pre>
<p>A and B start at zero. B finishes at 30, freeing its worker. C finishes at 30 + 20 = 50. D starts at 50 and finishes at 50 + 40 = 90. A finishes at 70. The entire job ends at the later of 70 and 90, which is 90 milliseconds. Sequentially it would take 70 + 30 + 20 + 40 = 160. Dividing by two gives 80, an optimistic lower bound because one worker is idle from 70 to 90. A policy that waited for each pair to finish before starting the next would take 70 + 40 = 110.</p>
<h3>Read bounded_map in the download</h3>
<p>The next block is the function body after validating the limit. Read it inside <code>async def bounded_map(fetch, values, *, limit)</code> in the downloaded file. The asterisk makes <code>limit</code> a keyword-only argument.</p>
<pre><code>results = [None] * len(values)
pending = enumerate(values)

async def worker():
    for index, value in pending:
        results[index] = await fetch(value)

async with asyncio.TaskGroup() as group:
    tasks = [group.create_task(worker()) for _ in range(min(limit, len(values)))]
for task in tasks:
    task.result()
return results</code></pre>
<ol>
  <li>The function first rejects nonpositive or noninteger limits. For four inputs, make four output slots and one shared iterator over pairs (0, A), (1, B), (2, C), (3, D). Each worker claims a pair before suspending. On this one event loop the ordinary list iterator advances without an intervening await. Making a separate iterator in each worker would repeat the work.</li>
  <li>With a limit of two, the smaller of two and four is two. Create only two worker tasks. Each worker waits for one fetch to finish before taking another. A request limit of two does not imply two requests per second. Four 10-millisecond requests could all finish in 20 milliseconds. Enforce time-based quotas separately.</li>
  <li>B completes first and fills slot 1. C fills 2, A fills 0 and D fills 3. Reading by index gives A, B, C, D. Appending by completion would associate results with the wrong tickets.</li>
  <li>If a lookup raises an ordinary error, <a href="https://docs.python.org/3.14/library/asyncio-task.html#task-groups">TaskGroup</a> requests cancellation of unfinished siblings, waits for cleanup and reports failures together in an ExceptionGroup. This exception holds the underlying errors. A child that ends by cancellation alone can leave a group normally. Calling result on every completed task also surfaces that cancellation so the caller cannot receive unfilled slots.</li>
</ol>
<p>For n input names we store n results and schedule at most the smaller of n and the limit in workers. That bounds simultaneous calls provided each fetch performs at most one request at a time. It still costs memory proportional to n for the result list. For a very large stream, process limited batches or use a bounded queue that makes the producer wait when full. The page iterator itself remembers visited tokens and materialises one decoded page at a time. The sample script collects all rows for clarity.</p>
<h3>Run and challenge the implementation</h3>
<pre><code>python3 ticket_api.py
python3 -m unittest -v test_ticket_api</code></pre>
<p>In an activated environment use python, or use py -3 on Windows. Expect <code>Calls: [None, 'A', 'B']</code>, <code>Assignments: [('T1', 'Ada'), ('T2', 'Ben')]</code> and 17 passing tests. The tests use an Event, a signal that starts unset. A waiting task suspends until another task sets it. This forces a known overlap and completion order without asserting fragile elapsed times. IsolatedAsyncioTestCase runs asynchronous tests with their own event loops.</p>
<ol>
  <li>In a copy, replace the final cursor check in iter_tickets with <code>if not rows:</code>. Predict the request log. Run the suite, find the first missing ticket and restore the condition.</li>
  <li>Add a test for a response that returns its own cursor. Check the exception and exact call log. Then inject a 429 and confirm that the job makes no automatic retry.</li>
  <li>Change the worker limit to one for the four jobs in the timing trace. Explain why a test that makes A wait for B to signal would now stall. Write a separate single-worker test that checks call order without that dependency.</li>
  <li>Design a release rule for a shift where all pages succeeded but one owner lookup failed. State what the downstream user sees, how running work finishes and how to prove that no partial report escaped.</li>
</ol>
<details><summary>Compare your repair, boundary tests and release rule</summary>
<p>The incorrect exit test stops at A, leaving calls [None, 'A'] and only T1. Stop only on a null next token. For the self-loop add the following method inside PaginationTests. For the status case, use 429 instead of the page at A and check for RuntimeError containing 429.</p>
<pre><code>async def test_self_loop(self):
    api = ScriptedAPI({**PAGES, "A": {"items": [], "next": "A"}})
    with self.assertRaisesRegex(ValueError, "cycle"):
        await collect(api)
    self.assertEqual(api.calls, [None, "A"])</code></pre>
<p>One worker must finish A before starting B. If A awaits a signal from B the jobs cannot progress. Give each fetch an independent response, append the input to a log on entry, and assert the log and results both follow A, B, C, D. The ideal total is 160 milliseconds.</p>
<p>A defensible release rule requires all expected assignments. Keep the prior report with its original timestamp, display the failed refresh separately and alert the owner. Let the task group cancel and join siblings. Inject one failed lookup while another waits. Assert that its cleanup signal is set, the job reports failure and the publish function was never called. Award one point each for a visible freshness decision, a cleanup plan and an observable publication check.</p></details>
<h2 id="async-revision">Revision sheet</h2>
<ul>
  <li>Inspect status, media type, encoding, JSON, page structure and business rules in order.</li>
  <li>Follow each cursor once through empty pages. Require a final null token. Protect ticket identity separately.</li>
  <li>Schedule independent waits together. Keep dependent requests sequential. Budget both the individual call and the entire job.</li>
  <li>Release resources during cancellation. Check the intended effect before repeating a request.</li>
  <li>Bound worker count, preserve input order and verify completion before publishing.</li>
</ul>`
};
