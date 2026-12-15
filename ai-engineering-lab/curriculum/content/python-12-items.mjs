export function addItems({ concept, choice, truth, number }) {
  const contract = concept("report-contract", "Shift membership, field rules and setup",
    "A shift has IDs 07 and 7, both in billing, with waits 0 and 6. Keep both text IDs and the zero. Two tickets share six minutes, giving a mean of three. A repeated 07 invalidates this run.");
  contract("id-count", number("Four billing rows have IDs A7, a7, 007 and 7, all supplied as text. Their waits are 0, 1, 2 and 3 minutes. How many distinct tickets satisfy the project's case-sensitive ID rule?", 4,
    "A7 and a7 differ in case. 007 and 7 differ in length. Keep all four, including the immediate reply."));
  contract("amended", choice("A corrected export includes an earlier ticket twice with different waits. The feed makes no ordering guarantee and supplies no revision field. What should the staffing run do?", 2, [
    ["Take the final appearance in the file.", "File order cannot establish which value supersedes the other."],
    ["Withhold the report and request one authoritative record for that ID.", "The agreed unit is one observation per ticket."],
    ["Retain the larger value to avoid underestimating waits.", "This invents a resolution policy that can bias the mean."]
  ], "Conflicting observations require a producer rule or a corrected snapshot before publication.", { scenarioType: "design" }));
  contract("typed", choice("A new supplier sends decoded JSON objects with valid ticket and queue fields. Which wait values pass the project contract? Select all that apply.", [1, 4], [
    ["0", "Immediate replies are observed waits."],
    ["true", "This is a Boolean flag even though Python can add it as one."],
    ["3.0", "This decodes as a float."],
    ["9999", "The upper boundary is inclusive."]
  ], "Check both the decoded type and the inclusive range from 0 to 9,999.", { difficulty: "beginner" }));
  contract("whitespace", choice("One export contains queue “billing ” with a trailing space. The agreed vocabulary is exactly access and billing. How should this run respond?", 3, [
    ["Create a third queue before grouping.", "The unknown value violates the vocabulary."],
    ["Trim all field values and lower-case all ticket IDs.", "This rewrites identities and can collapse distinct records."],
    ["Reject the run and investigate a possible producer change.", "If approved later, an explicit normalisation rule can be tested."]
  ], "Apply the current contract consistently across sources and treat proposed repairs as changes to the contract."));
  contract("unknown", truth("An analyst proposes filling unknown waits with zero before computing a shift mean. This preserves the distinction between missing measurements and immediate replies.", false,
    "Both states would produce the same value in the report.", "A missing duration provides no evidence of an immediate reply.",
    "With waits 8 and unknown, filling in zero yields (8 + 0) ÷ 2 = 4. A true second wait of 12 would have yielded 10."));
  contract("offline", choice("A teammate needs to rerun the CLI with the same packages on a disconnected machine. Which handoff supports a credible reproduction? Select all that apply.", [2, 3], [
    ["Copy the activated terminal prompt into the run log.", "A prompt alone establishes neither versions nor availability of installable files."],
    ["Supply the exact snapshot and compatible wheels for the target Python and platform.", "The offline installer needs local distributions matching the requested versions."],
    ["Record the input and code versions and verify the fresh environment against the expected output.", "The same libraries can produce different results for a changed fixture or script."]
  ], "Build a fresh environment, check dependencies and run the acceptance case on the same materials.", { scenarioType: "design" }));
  contract("event", choice("A replacement feed now emits a row per reply, including follow-ups. Each row passes the individual field checks, but IDs repeat. Which change preserves the metric of wait to first reply?", 1, [
    ["Ask the owner for an authoritative first-reply record per ticket before aggregation.", "This restores the measured unit and event meaning."],
    ["Give every reply a new ticket ID.", "The resulting average weights tickets with many replies more heavily."],
    ["Use the smallest duration from each ticket without checking what the duration measures.", "A quick follow-up could be shorter than the first wait."]
  ], "A unique synthetic key cannot repair a change in what one row represents.", { scenarioType: "design", difficulty: "professional" }));
  contract("bounds", choice("A queue has one ticket with wait 10000. The operator points out that the run permits 10000 tickets. Is this a valid shift?", 2, [
    ["Yes, the row count and maximum wait both use 10000.", "The wait contract stops one minute earlier."],
    ["No, the wait exceeds 9999 even with one row.", "Field limits and run limits apply independently."],
    ["No, the shift must contain both queues.", "A nonempty shift may observe only one queue."]
  ], "Check the measurement in minutes separately from the input budget in rows."));

  const ingestion = concept("report-ingestion", "Adapters, pagination and ingestion bounds",
    "Read two tickets from page one, follow its cursor through an empty page to one final ticket. The count is three after three calls. A cap of two must fail on the third ticket, even when the earlier rows look complete.");
  ingestion("calls", number("Four pages contain 2, 2, 3 and 1 distinct valid tickets. Each nonfinal page points to the next one. How many requests does the CLI make before it fails with --max-rows 5?", 3,
    "Two requests supply 2 + 2 = 4 tickets. The third supplies rows 5 through 7. Row 5 fits, but row 6 exceeds the budget, so the fourth request never starts."));
  ingestion("surplus", choice("A CSV reader yields 101 valid tickets and the operator sets --max-rows 100. How should a streaming implementation detect oversize without silently returning a partial report?", 3, [
    ["Publish once the hundredth ticket is accepted.", "The reader has yet to distinguish exactly 100 from more than 100."],
    ["Count 100 records and inspect the last wait for a special value.", "Every legal wait can occur in the middle or at the end."],
    ["Attempt the next read and fail if a 101st row arrives.", "The first surplus row is evidence that the input exceeds the budget."]
  ], "Stop with an error as soon as the first extra candidate arrives. An exhausted iterator at the boundary would permit completion.", { scenarioType: "design" }));
  ingestion("cli", choice("An operator passes --api --json shift.json --out t. Which part of the CLI first rejects this invocation?", 2, [
    ["The per-ticket ID set", "No rows have entered the accumulator."],
    ["The mutually exclusive argument group", "Two different source options were selected."],
    ["The JSON array decoder", "Argument validation runs before opening the file."]
  ], "Requiring exactly one source makes an ambiguous invocation fail before any work is done.", { difficulty: "beginner" }));
  ingestion("hook", choice("A raw JSON object contains two wait fields. A validator called after ordinary decoding sees just one. Which change detects the conflict at the right boundary?", 1, [
    ["Check each ordered pair for a repeated name using object_pairs_hook.", "The duplicate is still present during this callback."],
    ["Compare set(row) against the three required field names afterwards.", "The first value may already have been lost."],
    ["Reject only if the surviving wait is negative.", "Two distinct valid waits can still conflict."]
  ], "Preserve evidence until the contract check. The field set of a finished dictionary cannot reveal an overwritten key.", { scenarioType: "debugging" }));
  ingestion("closed", choice("The first read fails with a closed-file error. The caller only needs the final aggregate. Which redesign lets the caller print that result directly and still processes one CSV row at a time?", 3, [
    ["Return csv_records(source) immediately after leaving the block.", "The handle is already closed."],
    ["Call list(csv_records(source)) inside the block and return the list.", "The file stays usable but all parsed rows are retained."],
    ["Call aggregate(csv_records(source)) within the block and return its result.", "Each row is read while the owner holds the handle."]
  ], "The generator delays the first read until iteration. Finish the traversal inside the resource lifetime. Rename the function get_report and replace the caller's two lines with print(get_report(path)).", {
    scenarioType: "debugging", code: 'def get_rows(path):\n    with path.open(encoding="utf-8", newline="") as source:\n        return csv_records(source)\n\nrows = get_rows(path)\nprint(next(rows))'
  }));
  ingestion("seconds", { ...number("Three dependent pages take 1, 2 and 3 seconds to fetch in that order. For this run the per-request limit has been raised to 4 seconds. Ignoring processing and scheduling, how many seconds pass before the final response?", 6,
    "All three requests fit their individual deadlines. Each later request needs the prior cursor. Add 1 + 2 + 3 = 6 seconds.", "Enter whole seconds"), difficulty: "intermediate" });
  ingestion("memory", choice("The source can send an unexpectedly large JSON array. Using json.load and a 100-row cap, what else would reduce exposure to excess memory use? Select all that apply.", [1, 3], [
    ["Check the byte size of a stable local file before decoding.", "This rejects oversized input before the full load."],
    ["Check len(rows) after the entire array is decoded.", "Memory for the oversized list has already been allocated."],
    ["Negotiate a streaming record format and enforce per-record size limits before parsing.", "This permits a bound on each parsing step."]
  ], "A cap on accepted rows controls the accumulator. The decoder needs its own input budget.", { scenarioType: "design" }));
  ingestion("replacement", truth("The independent register has five distinct IDs. A paginated job also returns five distinct IDs. Checking only the count and internal uniqueness proves both sets match.", false,
    "One missing ticket can be replaced by another unique ticket.", "The tests constrain cardinality and repetition, leaving membership unchecked.",
    "Compare {A, B, C, D, E} with {A, B, C, D, F}. A comparison against the trusted ID set would expose both differences."));

  const aggregate = concept("report-aggregate", "Totals, denominators and cross-checks",
    "Queue A waits 0, 3 and 9 minutes. Queue B waits 8. Totals are 12 and 8. Overall use (12 + 8) ÷ (3 + 1) = 5 minutes. Averaging the two queue means equally gives 6 and weights the single B ticket too heavily.");
  aggregate("overall", number("Access has 3 tickets averaging 4 minutes exactly. Billing has 1 ticket averaging 12 minutes. What is the mean across tickets?", 6,
    "Recover totals of 3 × 4 = 12 and 1 × 12 = 12. Divide 24 minutes by 4 tickets to get 6 minutes.", "Enter whole minutes"));
  aggregate("invariant", choice("A report has 17 distinct IDs. Its two queue counts are 10 and 8. Each ticket must enter exactly one queue. Which conclusion follows?", 1, [
    ["Withhold it because queue counts sum to 18.", "There is one more group assignment than distinct IDs."],
    ["Use 17 as the denominator and retain both reported group totals without investigation.", "Those totals may also include the extra assignment."],
    ["Publish if the two means happen to match.", "Equal averages can conceal extra tickets."]
  ], "The invariant requires exactly one group assignment per distinct accepted ticket. Isolate the first step where it fails.", { scenarioType: "debugging" }));
  aggregate("loop", { ...number("What total in minutes is stored for access after the loop?", 12,
    "Access starts at (0, 0), changes to (1, 9), then (2, 9), then (3, 12). The billing row changes a different entry. Index 1 selects the total.", "Enter whole minutes"),
    code: 'groups = {}\nfor key, wait in [("access", 9), ("billing", 7), ("access", 0), ("access", 3)]:\n    count, total = groups.get(key, (0, 0))\n    groups[key] = count + 1, total + wait\nprint(groups["access"][1])' });
  aggregate("collision", choice("Every page is individually valid. Ticket R appears on pages 1 and 3 with identical values. How should the accumulator enforce the project contract?", 2, [
    ["Clear the ID set at every page boundary.", "This discards the only evidence of the earlier R."],
    ["Keep one set per shift and reject the second R before updating totals.", "The duplicate must fail the complete run."],
    ["Silently keep one copy because the total would then look reasonable.", "This hides evidence of an invalid export."]
  ], "Identity is defined across the shift. Validate first, then mutate the state once.", { scenarioType: "design" }));
  aggregate("empty", truth("Only access tickets arrive in an otherwise valid shift. Publishing billing with mean zero accurately represents the observations.", false,
    "Zero describes measured instant service, which requires observed tickets.", "Billing has no denominator for its mean.",
    "A total of zero divided by zero tickets is undefined. Omit the absent queue under the project contract."));
  aggregate("check", choice("A loop accidentally swaps the access and billing labels. The groups have different mean waits. Which independent checks can expose this bug? Select all that apply.", [1, 3], [
    ["Compare each named group's mean with a pandas calculation using the original valid records.", "The lookup binds each mean to its own source label."],
    ["Check the overall ticket count and total minutes only.", "Both survive an exchange of names."],
    ["Hand-trace a fixture with unequal group means and check the named output values.", "The expected mapping differs from the swapped result."]
  ], "Tests should detect an error even when it preserves overall totals.", { scenarioType: "design" }));
  aggregate("lost", { ...number("A job should report four access tickets averaging 6 minutes exactly. Three of their waits are 0, 5 and 8 minutes. What wait must the fourth record contain to reconcile?", 11,
    "The total required is 4 × 6 = 24 minutes. The first three contribute 0 + 5 + 8 = 13. The remainder is 24 − 13 = 11.", "Enter whole minutes"), difficulty: "intermediate" });
  aggregate("merge", choice("Two teams each computed local counts and sums from files that may overlap. Only these summaries remain. What additional evidence is needed before pooling them for an exact unique-ticket mean?", 3, [
    ["The local means rounded to two decimals.", "Rounding adds no information about shared identities."],
    ["The larger of the two file sizes.", "File size cannot establish membership."],
    ["Proof the inputs are disjoint or access to individual records for reconciliation.", "Duplicate contributions must be ruled out or corrected before combining totals."]
  ], "A repeated ticket could increase both numerator and denominator. Totals alone cannot identify that event.", { scenarioType: "design", difficulty: "professional" }));

  const publication = concept("report-publication", "Consistent artifacts and safe interpretation",
    "With means 4 and 5 minutes, bars from zero have heights 4 and 5. With a baseline of 3.5 the visible lengths become 0.5 and 1.5, suggesting a threefold gap. Publish a zero-based chart and JSON from the same totals only after both writes succeed.");
  publication("axis", choice("A shift chart compares 6.1 and 6.3 minutes using bars starting at 6.0. How can you preserve the meaning of relative bar lengths?", 3, [
    ["Increase the lower bound to 6.05.", "This exaggerates the visual difference further."],
    ["Join the two queue names with a line.", "These are categories without a time sequence."],
    ["Draw bars from zero and label the unit and sample counts.", "The lengths now encode the actual means and identify their support."]
  ], "The truncated bars show 0.1 and 0.3 minutes above the cutoff. Their threefold visible difference misrepresents the two means.", { difficulty: "beginner" }));
  publication("late-write", choice("JSON creation succeeds and saving the chart runs out of disk. Readers only inspect the final directory. Which actions belong in the single-writer project? Select all that apply.", [1, 2, 4], [
    ["Keep the incomplete bundle away from the final path.", "Readers should see neither file until the pair is ready."],
    ["Close the figure even when saving raises an exception.", "The failed run still owns plotting resources."],
    ["Reuse yesterday's PNG beside today's JSON.", "The chart could now describe different observations."],
    ["Report failure and clean up the temporary directory.", "The scheduler must be able to distinguish this from a valid release."]
  ], "Stage both files together. Rename only after both writes finish. Use cleanup that also runs on exceptions.", { scenarioType: "design" }));
  publication("delta", number("A shift's means are 4.75 and 4.25 minutes. How many seconds separate these two observations?", 30,
    "Subtract 4.75 − 4.25 = 0.5 minute. Multiply by 60 seconds per minute to obtain 30 seconds.", "Enter whole seconds"));
  publication("mapping", choice("An engineer sorts queue names but leaves heights in insertion order. Billing was inserted first and has a larger mean. What fault will a viewer see?", 2, [
    ["An extra bar will appear.", "Sorting the names preserves the length of the sequence."],
    ["The larger mean will appear under access.", "Access sorts first and receives the first height, which came from billing."],
    ["The numeric total in the input dictionary will change.", "Building new lists leaves the original mapping intact."]
  ], "Derive both names and heights from the same sequence of pairs. Test labels and heights together.", {
    scenarioType: "debugging", code: 'means = {"billing": 9, "access": 2}\nlabels = sorted(means)\nheights = list(means.values())\naxis.bar(labels, heights)'
  }));
  publication("reuse", truth("The last run's final directory already exists. Rerunning the reference CLI with that same output path will refuse to replace it.", true,
    "publish checks for an existing name before staging a new bundle.", "The reference command requires a fresh destination.",
    "Use a different run directory and check the new process status before directing a reader to it."));
  publication("competition", choice("Two schedulers can now target the same output path at the same time. Why should the original existence check be revisited?", 1, [
    ["Both can observe the name as absent before either publishes.", "A check and a later rename are separate operations."],
    ["Opening two temporary directories changes the two means.", "The aggregation is separate from output directory allocation."],
    ["The file extension makes the chart unsafe to rename.", "The issue concerns simultaneous writers to one destination."]
  ], "Give runs independently reserved names or coordinate writers with an appropriate storage mechanism. The project assumes a single writer.", { scenarioType: "design", difficulty: "professional" }));
  publication("action", choice("Two access tickets averaged 8 minutes. Fifty billing tickets averaged 6. Which statement can the report support on its own?", 2, [
    ["Transferring one billing agent will remove exactly two minutes of wait.", "No intervention has been evaluated."],
    ["The observed access mean was two minutes higher on this shift.", "8 − 6 = 2 minutes for these observations."],
    ["Access will be slower on all future shifts.", "Two observed access tickets cannot establish that forecast."]
  ], "Report the observed difference alongside group sizes. Check comparable shifts and workload before proposing a change."));
  publication("readers", choice("Consumers occasionally see a new JSON file alongside an older chart. Both files are currently replaced one after another. Which plan addresses this gap on a local filesystem supporting atomic directory rename?", 3, [
    ["Replace the PNG first.", "That reverses the possible mismatch."],
    ["Use the same date in the two filenames and retain separate writes to the final directory.", "The time gap remains between writes."],
    ["Stage both under one new bundle and rename that directory to a fresh final path.", "Readers using only the final path observe the pair together."]
  ], "A single-writer publication boundary should cover every artifact needed to interpret that run.", { scenarioType: "design" }));

  const verification = concept("report-verification", "Failure tests and measured trade-offs",
    "For a timer batch of four trials lasting 0.08 seconds, one trial takes 0.08 ÷ 4 = 0.02 seconds, or 20 milliseconds on average. Keep the input and output contract fixed. Track memory separately because the ID set grows even with lazy reads.");
  verification("batch", number("A benchmark repeats CSV ingestion five times per timed batch. The smallest batch time is 0.085 seconds. What average milliseconds per trial does that batch represent?", 17,
    "Divide 0.085 seconds by 5 for 0.017 seconds. Multiply by 1,000 for 17 milliseconds.", "Enter whole milliseconds"));
  verification("test", choice("A shortcut accidentally drops every wait of zero. Which regression test most directly exposes the fault even when total minutes still match?", 1, [
    ["Submit a single valid zero-wait ticket and require one ticket and mean zero.", "A dropped record either leaves an empty shift or yields the wrong count."],
    ["Check only total minutes on waits 0 and 7.", "The sum is seven with or without the zero."],
    ["Verify the PNG file signature on a shift of positive waits.", "This input never reaches the faulty case."]
  ], "Use a boundary value and an assertion that changes when that value disappears.", { scenarioType: "debugging" }));
  verification("retained", number("An accepted CSV has 420 distinct tickets in two queues. After consuming the last record, how many ID entries must the current Shift.seen contain?", 420,
    "One ID is retained per distinct ticket. The two queue summaries do not replace the 420 identity checks.", "Enter a whole number of IDs"));
  verification("fair", choice("The generator path is timed from CSV text and the list path starts from parsed dictionaries. Which revisions make a comparison of total parsing and aggregation cost meaningful? Select all that apply.", [2, 3], [
    ["Count only the time to create the generator object.", "The body that reads and parses rows has yet to run."],
    ["Give each trial a fresh reader over the same input text and include parsing.", "Both paths now pay for conversion."],
    ["Consume each source fully and compare outputs before interpreting timings.", "A fast path that skipped work would be a different task."]
  ], "Match both endpoints, validation work and data. Time several equivalent runs.", { scenarioType: "design" }));
  verification("peak", { ...number("Keeping all row dictionaries peaks at 3,145,728 traced bytes. Streaming peaks at 1,048,576 traced bytes. How many KiB of peak traced allocations are saved?", 2048,
    "Subtract 3,145,728 − 1,048,576 = 2,097,152 bytes. Divide by 1,024 bytes per KiB to obtain 2,048 KiB.", "Enter whole KiB"), difficulty: "intermediate" });
  verification("growth", truth("A streaming path keeps every distinct ticket ID for duplicate detection. Its working storage stays constant as the number of distinct tickets increases and the row budget is scaled up.", false,
    "The identity set grows even when parsed records are promptly released.", "Each new ID needs another entry.",
    "With two queues the number of group counters stays fixed. Raising the permitted row count from 500 to 5,000 can multiply the number of saved IDs by ten."));
  verification("trace", choice("A memory trace begins after constructing the input and stops before rendering. The operator wants a limit on total process memory for the whole CLI. What can you claim?", 2, [
    ["The measured peak covers the complete process because both paths generated equivalent summaries.", "Equivalent answers give no information about omitted allocations."],
    ["The trace compares allocations within the measured step. Measure the full process separately for capacity planning.", "The original input and rendering are outside the trace."],
    ["Multiplying the measured peak by the number of trials gives the process peak.", "Sequential trials may reuse or release memory."]
  ], "Account for startup, loaded libraries, input, native memory and rendering before setting a whole-process limit.", { scenarioType: "design", difficulty: "professional" }));
  verification("late", choice("A test suite only simulates failure before the first API response. Which additional test most directly checks that the CLI avoids publishing a plausible partial shift?", 3, [
    ["Supply a second successful response with a new ID.", "This verifies the success path."],
    ["Use an unknown command-line flag.", "The job exits before any remote data enter the accumulator."],
    ["Return a valid first page and a 503 on the next request, then check for failure and no final directory.", "The run has real intermediate state that must remain unpublished."]
  ], "Exercise the point where the program has useful-looking data and is still missing later records.", { scenarioType: "design" }));
}
