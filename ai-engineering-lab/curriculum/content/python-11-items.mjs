export function addItems({ concept, choice, truth, number }) {
  const contract = concept("api-contract", "HTTP outcomes and page validation",
    "A reply marked 200 with JSON {\"items\":[]} still lacks next. Check status, type, bytes, JSON and page fields before validating individual records. Reject incomplete pages.");
  contract("format", choice("A report request sends Accept: application/json. The reply is 200 with Content-Type: text/html and a maintenance page. What should this client do?", 2, [
    ["Use the status as proof that a page of tickets arrived.", "HTTP success alone gives no evidence of the page structure."],
    ["Reject the media type and check the endpoint.", "The actual format differs from the one the client requires."],
    ["Treat the absence of visible tickets in HTML as an empty shift.", "The service must supply a valid final page even for an empty shift."]
  ], "Accept expresses what the client wants. Check the response's Content-Type before decoding its body.", { difficulty: "beginner" }));
  contract("bad-request", choice("Every request with a new date parameter returns 400. Other clients still work. Which first investigation is most informative?", 1, [
    ["Compare the failing parameter name and encoding with the contract.", "The server sees an apparent client error after this input change."],
    ["Double the number of workers.", "More workers would send more copies of the questionable request."],
    ["Increase the waiting budget.", "A response has already arrived and indicates a request problem."]
  ], "Reproduce one request and compare it with a known good input before attempting it again.", { scenarioType: "troubleshooting" }));
  contract("ticket", choice("A 200 JSON page decodes to the object shown. Which checks still belong to the reporting layer? Select all that apply.", [1, 3], [
    ["Check for a repeated ticket identifier.", "Both objects identify T4."],
    ["Reject the page because its next token is null.", "Null marks a valid final page."],
    ["Check wait values against the permitted nonnegative range.", "The second object contains a negative duration."]
  ], "Both items are objects, so the page structure passes. Ticket identity and duration still need validation.", {
    code: '{"items":[{"ticket":"T4","queue":"ops","wait":2},{"ticket":"T4","queue":"ops","wait":-1}],"next":null}',
    difficulty: "advanced", scenarioType: "debugging"
  }));
  contract("unavailable", choice("decode_page receives Response(503, b'busy'). Which failure should a test expect?", 3, [
    ["A successful empty response", "An outage gives no evidence of an empty result."],
    ["A JSON syntax error", "The body parser runs only after the status check passes."],
    ["RuntimeError containing 503", "The client checks the status first."]
  ], "Checking the status first preserves the service error even if the diagnostic body contains plain text.", { scenarioType: "code" }));
  contract("no-content", truth("A service now returns 204 on an empty collection. Our unmodified client can use this as proof it visited a page with next equal to null.", false,
    "There is no body carrying the terminal marker.", "The client expects a 200 page with explicit fields.", "An endpoint may define 204 separately. Change and test both sides of the agreement before relying on it."));
  contract("rate", choice("The service sends 429 and a Retry-After delay longer than the report's remaining budget. The release requires a complete result. What action respects both constraints?", 2, [
    ["Retry immediately with a different worker.", "Changing workers ignores the rate limit advice."],
    ["Withhold the report and arrange a later run at a lower request rate.", "The required delay cannot fit in this run."],
    ["Return the rows received so far as a completed report.", "The missing page would silently change coverage."]
  ], "The service is limiting the caller. Respect the delay and expire the current job if necessary.", { scenarioType: "design" }));
  contract("untrusted", choice("All replies below have status 200 and the required JSON media type. Which bodies must decode_page reject? Select all that apply.", [2, 3], [
    ['{"items":[],"next":"K"}', "An empty list with a continuation is permitted."],
    ['{"items":[],"next":"K","next":null}', "The decoder checks for duplicated field names."],
    ['{"items":[42],"next":null}', "A number is not a ticket object."],
    ['{"items":[{}],"next":null}', "The empty object passes this structural check. The ticket validator still has work."]
  ], "The page decoder checks field uniqueness and item shape. Keep business validation in a separate step.", { difficulty: "advanced", scenarioType: "debugging" }));

  const pages = concept("api-pages", "Cursor traversal and completeness",
    "Start points to Z, empty Z points to Y and Y ends on null. That takes three requests. A second Z token would invalidate the traversal. Unique positions alone cannot establish unique tickets.");
  pages("empty", number("Start returns two rows and next Q. Q returns no rows and next R. R returns three rows and null. How many requests does a successful traversal make?",
    3, "Count the three requested positions, Start, Q and R. A page without rows still counts as one request."));
  pages("cycle", choice("The start page points to M. M returns next N. N returns next M. What should this lesson's client do on inspecting N?", 1, [
    ["Raise a cycle error before yielding the rows of N.", "M is already in the visited set when N is decoded."],
    ["Fetch M again to decide whether it has changed.", "A second visit violates the traversal contract."],
    ["Treat the repeated cursor as a normal end.", "Only a null token signals a complete traversal."]
  ], "The requested positions are Start, M, N. The next token M would repeat a position.", { scenarioType: "code" }));
  pages("cap", choice("An export allows exactly two requests. The first page points to A. A contains two tickets and points to B. What must a consumer requiring the complete export do?", 3, [
    ["Report success because two requests were allowed and made.", "The pointer to B says more of the export remains."],
    ["Fetch B regardless of the cap.", "This would exceed the authorised request count."],
    ["Reject the partial export when the iterator raises at the limit.", "Rows already yielded can be staged and discarded when completion fails."]
  ], "A page limit is a guard. Reaching the limit with a pending cursor does not establish completion.", { difficulty: "advanced", scenarioType: "design" }));
  pages("identity", truth("Every cursor in an export was unique, but T9 occurred on two pages. The visited cursor set alone cannot protect the count from duplication.", true,
    "The set contains positions and has no ticket IDs.", "Two positions can contain the same row.", "Check ticket identifiers across page boundaries and apply a defined duplicate policy."));
  pages("opaque", choice("A server changes its continuation token from a decimal string to the literal text a+b. Which request construction preserves that value?", 2, [
    ["Convert it to an integer and increment it.", "The token is not required to encode a number."],
    ["Pass the exact string as the cursor value to a query encoder.", "This preserves the plus sign as data when the query is encoded."],
    ["Strip punctuation and send ab.", "This alters the position identifier."]
  ], "The service defines the meaning of the cursor. Preserve its value through transport encoding."));
  pages("demand", {
    ...number("The first page has two tickets. A has one final ticket. How many calls have been recorded at print, before any further iteration?", 1,
      "The first anext fetches the first page. The second resumes the same row loop. It can deliver ticket two without requesting A."),
    code: 'api = ScriptedAPI({None: {"items": [{}, {}], "next": "A"},\n                   "A": {"items": [{}], "next": None}})\nrows = iter_tickets(api)\nawait anext(rows)\nawait anext(rows)\nprint(len(api.calls))',
    difficulty: "intermediate", scenarioType: "code"
  });
  pages("snapshot", choice("A changing export reaches a null cursor with unique ticket IDs but the count is below the shift ledger. What evidence would best separate source movement from a traversal bug? Select all that apply.", [1, 3], [
    ["Repeat against a stable snapshot and reconcile IDs with the matching ledger.", "This removes movement and identifies specific omissions."],
    ["Assume uniqueness proves all tickets were included.", "A missing ticket cannot duplicate another row."],
    ["Compare the sequence of requested positions with each returned continuation.", "A skipped continuation gives direct evidence of a client error."]
  ], "Completeness requires both correct traversal and evidence that the source view covers the intended shift.", { difficulty: "advanced", scenarioType: "troubleshooting" }));

  const schedule = concept("api-scheduling", "Coroutine execution and dependencies",
    "Calling an async function that returns a value creates a coroutine. Two directly awaited waits of 25 and 40 ms take 65 ms ideally. Scheduling both independent waits at zero makes the later finish, 40 ms, decisive.");
  schedule("created", choice("Which line prints first when a developer calls asyncio.run(run())?", 3, [
    ["fetching", "The call creates a coroutine but has not yet run its body."],
    ["done", "That line follows the await."],
    ["ready", "The enclosing task prints this before driving the coroutine."]
  ], "Execution reaches ready, then the await enters fetch and prints fetching. The caller finally prints done.", {
    code: 'async def fetch():\n    print("fetching")\n\nasync def run():\n    work = fetch()\n    print("ready")\n    await work\n    print("done")',
    difficulty: "beginner", scenarioType: "code"
  }));
  schedule("pipeline", {
    ...number("A page must arrive before two independent owner requests can start together. The page takes 35 ms. Owner waits take 45 and 65 ms. Ignoring overhead, how many milliseconds elapse until both owners are known?",
      100, "The first owner finishes at 35 + 45 = 80 ms. The second finishes at 35 + 65 = 100 ms. The later finish determines completion.", "Enter whole milliseconds"),
    difficulty: "advanced"
  });
  schedule("direct", {
    ...number("Each call waits for the specified number of milliseconds. With no overhead or other work, how many milliseconds does the caller spend in these lines?",
      95, "The first await completes at 75 ms. Only then can the second start. It finishes at 75 + 20 = 95 ms.", "Enter whole milliseconds"),
    code: "await wait_ms(75)\nawait wait_ms(20)", scenarioType: "code", difficulty: "intermediate"
  });
  schedule("token", choice("Only the first request URL is known. Every reply supplies the next position. Which operations can safely overlap once page one has arrived?", 1, [
    ["Two independent directory lookups for names from page one.", "Both inputs are known and neither uses the other's result."],
    ["Requests for pages two and three before seeing page two.", "Page three's token depends on page two."],
    ["The completed report publication and the still-required final page validation.", "Publication depends on successful validation."]
  ], "Draw an arrow from each prerequisite to its consumer. Start a job only after all of its inputs are available.", { scenarioType: "design" }));
  schedule("blocking", choice("Unrelated progress messages stop for a second each time a new async worker calls time.sleep(1) on the event loop thread. How should the simulated delay change?", 2, [
    ["Create more workers with the same sleep.", "Each blocking sleep still prevents the loop from scheduling other tasks."],
    ["Use await asyncio.sleep(1).", "The waiting worker suspends and the event loop can run ready work."],
    ["Add async to the outer function but leave the sleep unchanged.", "The worker is already asynchronous. The ordinary sleep remains blocking."]
  ], "Find the operation holding the loop thread. Replace this simulated wait with a cooperative timer.", { scenarioType: "debugging" }));
  schedule("switch", truth("A cache lookup coroutine returns immediately without suspending. Awaiting it guarantees another ready task will run before the caller continues.", false,
    "There may be no suspension when the value is ready.", "A direct await can finish in the current turn.", "Coordinate tasks with an explicit signal when ordering matters."));
  schedule("generator", choice("A developer writes rows = await iter_tickets(api) and gets TypeError. How can they collect all rows in an async function?", 3, [
    ["rows = list(iter_tickets(api))", "list asks for ordinary synchronous iteration."],
    ["rows = [await api.get_page(None)]", "This only requests one raw response."],
    ["rows = [row async for row in iter_tickets(api)]", "Asynchronous iteration can wait for successive yielded objects."]
  ], "An async generator is consumed through asynchronous iteration. Each next value can require more work.", { scenarioType: "debugging" }));

  const deadlines = concept("api-deadlines", "Deadlines, cancellation and safe repetition",
    "If a 700 ms budget has already spent 450 ms and must wait another 100 ms, at most 700 − 450 − 100 = 150 ms remain. A missing reply cannot establish that a remote write failed.");
  deadlines("remaining", number("An export has 800 ms in total. A GET fails after 260 ms and the client waits 140 ms before a possible retry. Ignoring overhead, how many milliseconds remain?",
    400, "The first call leaves 800 − 260 = 540 ms. Subtract the delay to get 540 − 140 = 400 ms.", "Enter whole milliseconds"));
  deadlines("create", choice("A POST to create a new ticket timed out after sending the body. The service provides no duplicate protection. What protects a customer against a second ticket?", 2, [
    ["Submit again with a different request identifier.", "Both creates could succeed."],
    ["Reconcile the original operation with the service before deciding on another create.", "The write may have committed before the response disappeared."],
    ["Assume the server rolled back when the client stopped waiting.", "A local timeout gives no such evidence."]
  ], "A lost response leaves the remote outcome uncertain. Check it before repeating a non-idempotent operation.", { scenarioType: "design" }));
  deadlines("total", truth("A job must finish within six seconds. It issues five sequential reads, each limited to two seconds. Those individual limits alone enforce the job deadline.", false,
    "Five waits of 1.5 seconds already take 7.5 seconds.", "Every individual wait can pass while the overall budget is exceeded.", "Apply an outer timeout to the whole operation as well as limits to individual calls."));
  deadlines("finally", choice("A parent cancels a worker while the worker awaits a reply and owns a local resource. Which actions preserve cleanup and cancellation? Select all that apply.", [1, 3], [
    ["Release the owned resource in finally.", "Cleanup runs as the exception unwinds the worker."],
    ["Replace cancellation with an empty page and return success.", "This can disguise incomplete work and confuse the caller."],
    ["Re-raise CancelledError if caught for cleanup.", "The controlling task can observe cancellation."]
  ], "An owner should release what it acquired and allow the cancellation signal to travel back to its caller.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  deadlines("handler", choice("A timer created by asyncio.timeout expires during a stalled await. No code suppresses cancellation. Where should the code catch the resulting TimeoutError?", 1, [
    ["Outside the async with asyncio.timeout block.", "The manager translates its own cancellation on exit."],
    ["Inside the block around the stalled await only.", "Cancellation reaches the stalled operation before translation."],
    ["Inside the JSON decoder after the await.", "No response is available for decoding."]
  ], "The context must first exit to translate the timeout it initiated. Catch TimeoutError around the context.", { scenarioType: "debugging" }));
  deadlines("changed", truth("The second GET for the same ticket shows its newly assigned owner. That difference alone is consistent with HTTP idempotency.", true,
    "The intended effect of each read can remain the same while the record changes.", "Identical response bytes are unnecessary.", "Reason about the intended effect of repeated operations on the server."));
  deadlines("key", choice("A create endpoint deduplicates requests with the same key and identical body for ten minutes. A confirmation was lost twenty seconds ago. Which retry uses that contract?", 3, [
    ["Generate a new key and reuse the payload.", "The new key can represent another operation."],
    ["Keep the key but edit the payload.", "The documented promise requires an identical body."],
    ["Resend the original key and body within the window.", "Both identity and content match while protection is active."]
  ], "Preserve the logical operation's key, payload and retention window. Reconcile if those conditions cannot be met.", { difficulty: "advanced", scenarioType: "design" }));

  const workers = concept("api-workers", "Bounded workers and ordered results",
    "For two workers and independent waits of 60, 20 and 30 ms, A and B start at zero. C starts at 20 and finishes at 50. A ends at 60, so the batch takes 60 ms. Save outputs by input index.");
  workers("count", number("bounded_map has a limit of six and only three input names. How many worker tasks does this implementation create?",
    3, "Use the smaller of the limit and input count. The smaller of six and three is three."));
  workers("slots", choice("The input order is X, Y, Z. Lookup results arrive in order Y, Z, X. The report pairs the returned list with the input by position. How can it preserve the correct owners?", 1, [
    ["Keep each input index and write its result to that slot.", "Y goes to slot 1, Z to 2 and X to 0."],
    ["Append each result as soon as it arrives.", "The first slot would contain Y's owner instead of X's."],
    ["Sort the completed owners by their names.", "Alphabetical owner order has no defined relation to ticket order."]
  ], "Use the original index as the association between each input and its output.", { scenarioType: "design" }));
  workers("shared", choice("A two-worker batch calls the lookup twice for every input. Each worker starts with its own enumerate(values). What repair addresses the cause?", 3, [
    ["Move the result list into each worker.", "Separate result lists would still receive duplicate requests."],
    ["Increase the timeout.", "The duplicated iteration is independent of waiting time."],
    ["Construct one shared enumerate(values) before launching the workers.", "Each worker claims the next available pair from the same iterator."]
  ], "On a single loop with a normal list each worker advances the shared iterator before the next suspension.", { scenarioType: "debugging" }));
  workers("rate", truth("A worker pool allows two simultaneous requests. Each request takes 100 ms. With no overhead and enough jobs, the pool can complete more than two requests in one second.", true,
    "Ten rounds of two can finish in one second.", "An active-request cap leaves the start rate unconstrained by a separate timer.", "Divide 1,000 by 100 to get ten rounds. Two per round gives twenty completions. Enforce a rate quota separately."));
  workers("siblings", choice("An owner lookup raises LookupError while another task in the same TaskGroup is suspended. Which observations should the ordinary failure test expect? Select all that apply.", [2, 3], [
    ["The caller receives a successful list with one blank slot.", "The ordinary child failure prevents the normal return."],
    ["The suspended sibling receives a cancellation request and can run its cleanup.", "TaskGroup asks unfinished siblings to stop and waits for them."],
    ["An ExceptionGroup reports the lookup failure.", "Ordinary child failures are grouped at exit."]
  ], "Assert the cause and observe cleanup. A failed group must not publish an incomplete assignment list.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  workers("cancelled", choice("One child ends by cancellation alone. Why does bounded_map inspect each worker's result after the task group exits?", 2, [
    ["To start the child again.", "Reading the result cannot restart completed work."],
    ["To surface cancellation before returning potentially unfilled slots.", "A child cancellation alone need not make group exit raise."],
    ["To trigger a second copy of every lookup.", "Task results report completed outcomes."]
  ], "A normally exited group still requires a check that no child was individually cancelled.", { difficulty: "advanced", scenarioType: "code" }));
  workers("memory", choice("The input grows to millions of records. Network concurrency is limited to four yet the result list exhausts memory. Which change targets the growth while retaining a bound?", 1, [
    ["Process limited batches and stage each result batch outside memory until final validation.", "Only one limited set of results must be held at a time."],
    ["Reduce to two workers and retain the full result list.", "The list still grows with the number of records."],
    ["Construct one task per input before processing the entire list.", "This adds task storage proportional to the input length."]
  ], "Bound both live requests and retained records. Stage results so a failure in a later batch cannot publish a partial report.", { scenarioType: "design" }));

  // Fixed cases give stable IDs. Cross-check the simulated schedule against hand traces.
  for (const [id, durations, limit, expected] of [
    ["refill", [80, 25, 35, 45], 2, 105],
    ["tail", [40, 60, 70, 90, 20], 3, 130],
    ["fast", [15, 50, 10, 20], 2, 50],
    ["long", [60, 40, 90, 35, 70], 2, 165]
  ]) {
    const free = Array(limit).fill(0);
    const trace = durations.map((duration, index) => {
      const start = Math.min(...free);
      const slot = free.indexOf(start);
      free[slot] = start + duration;
      return "Job " + (index + 1) + " finishes at " + start + " + " + duration + " = " + free[slot] + " ms.";
    });
    const finish = Math.max(...free);
    if (finish !== expected) throw new Error("Check worker schedule " + id);
    workers(id, {
      ...number("A pool of " + limit + " workers takes independent jobs in order, lasting " +
        durations.join(", ") + " ms respectively. Start at time zero, immediately refill each free worker and ignore overhead. After how many milliseconds is the whole batch finished?",
        finish, trace.join(" ") + " The latest finish is " + finish + " ms.", "Enter whole milliseconds",
        "Write down the next free time for each worker. Assign each new job to the earliest available worker."),
      difficulty: "advanced"
    });
  }
}
