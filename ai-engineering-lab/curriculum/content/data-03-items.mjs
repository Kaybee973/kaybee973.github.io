export function addItems({ concept, choice, number, truth }) {
  const grain = concept("ingest-grain", "Deliveries, distinct observations and ticket history",
    "A feed sends A for ticket K twice unchanged, then B for K. Count three delivery positions, two distinct observations and one ticket. Check all six fields before accepting a repeat of A.");
  grain("ledger", number("An empty ledger receives event and ticket pairs (R,K), (S,L), (R,K), (T,K), (T,K), (U,M). Repeated event IDs have identical values. How many observations does the ledger store?", 4,
    "The first R, S, T and U add one observation each. The repeated R and T add none. Six deliveries minus two replays give four observations."));
  grain("batch", choice("A nightly file has a fixed end. The importer reads one line at a time. Which description fits the input?", 3, [
    ["An unbounded stream because the reader yields individual lines", "The reader can yield individual lines from a finite export."],
    ["A continuous feed because the importer runs again tomorrow", "Tomorrow's file belongs to a separate run."],
    ["A bounded batch because the file already has a final line", "The end of this input is defined before reading starts."]
  ], "A reader can limit memory use independently of the decision to process a batch or a stream.", { difficulty: "beginner" }));
  grain("correction", choice("An event already in the ledger has wait 8. Another delivery uses the same event ID and reports 6. The feed promises immutable observations. Which action preserves that agreement?", 2, [
    ["Replace 8 with 6 because the smaller wait is better for the queue.", "This silently changes an observation without evidence that the replacement is correct."],
    ["Stop the page and ask the source to resolve the conflict.", "The repeated key describes two different payloads."],
    ["Ignore the second row as an exact replay.", "The measured waits differ."]
  ], "A legitimate new observation can be delivered under a fresh event ID. Retain the evidence already committed."));
  grain("increment", truth("A worker adds each delivered wait to a running total. Starting from zero, applying a page of waits 4 and 7 twice leaves a total of 11 even without checking event IDs.", false,
    "Adding each delivery repeats both increments.", "The second pass adds another 11.",
    "The first pass produces 4 + 7 = 11. The next produces 11 + 4 + 7 = 22. Sum waits from a ledger of distinct observations when the intended total counts each observation once."));
  grain("validation", choice("The code below accepts a malformed repeat. The producer originally supplied the integer 0. Which change catches the problem while still allowing exact replays?", 1, [
    ["Validate incoming types against the field contract before comparing the tuples.", "The contract rejects a Boolean in the wait field."],
    ["Run int() on both waits before comparison.", "Both would become 0, concealing the wrong type."],
    ["Check the tuple lengths first.", "Both tuples contain six values."]
  ], "False compares equal to zero in Python. The application needs a stronger type check than tuple equality alone.", {
    scenarioType: "debugging", difficulty: "advanced",
    code: "stored = ('A', 'K', 'billing', 4, 5, 0)\nincoming = ('A', 'K', 'billing', 4, 5, False)\nif stored == incoming:\n    print('replay')"
  }));
  grain("memory", choice("The paper-ledger implementation calls committed.copy() for every page. Page size stays at two while stored history grows. Which operations or costs grow with the full history? Select all that apply.", [1, 3], [
    ["Copying the existing dictionary entries", "Every stored key and its value reference must be copied."],
    ["Validating the two fixed-size incoming observations", "The size of these two inputs stays fixed."],
    ["Extra dictionary space held until the candidate replaces the original", "The candidate starts with a separate mapping for the entire history."]
  ], "Even a replay-only page starts by copying the history. Immutable tuples can be shared, but the new mapping still has one entry per stored event.", { scenarioType: "design" }));
  grain("rebuild", choice("Every night a small signed export replaces yesterday's entire history. Old rows may disappear and there is no list of changes. Reports must match the latest export exactly and a full rebuild fits the window. Which plan meets the requirement?", 3, [
    ["Read only the rows beyond yesterday's final line number.", "A deletion or replacement can occur anywhere in the file."],
    ["Insert unseen IDs into yesterday's table and retain all older rows.", "A withdrawn ID would remain in the report."],
    ["Validate the whole new export, build a replacement table, then switch readers in one transaction.", "The replacement reflects withdrawals as well as additions without exposing a partial rebuild."]
  ], "A saved position is useful only when the producer guarantees a stable prefix. Test a replacement containing a deletion and no change in row count.", { scenarioType: "design", difficulty: "professional" }));
  grain("overload", choice("A live feed delivers 120 entries per minute for an hour. The worker can examine 90 per minute, including replays. Every valid observation must be retained. Which actions help the team recover without silently losing evidence? Select all that apply.", [2, 3], [
    ["Skip every fourth delivery before checking its identity.", "Skipped entries might be unique observations."],
    ["Track the gap between delivered and committed positions and protect unread history from expiry.", "This makes the backlog visible and preserves the ability to catch up."],
    ["Test enough processing capacity to exceed the arrival rate while preserving replay checks.", "A rate above arrivals allows the worker to clear accumulated work."]
  ], "The gap grows by 120 − 90 = 30 positions per minute, or 30 × 60 = 1,800 in an hour. At 120 per minute the gap would stop growing but stay open while arrivals continued at that rate.", { scenarioType: "design", difficulty: "professional" }));

  const pages = concept("ingest-pages", "Stable positions and bounded page traversal",
    "Resume after committed position 4 through fixed position 9 with pages of two. Read (5, 6), (7, 8), then (9). A replay at 6 still consumes a position. A new entry at 10 belongs to the next run.");
  pages("start", number("Positions start at 1. A worker has committed through position 18. Its next read asks for entries after 18 through 27. What is the first requested position?", 19,
    "Position 18 has already been processed. The next position is 18 + 1 = 19."));
  pages("slice", choice("The bounded source uses the slice below. Which positions does this fetch return?", 2, [
    ["6, 7 and 8", "The list index 6 holds position 7 because the positions start at 1."],
    ["7 and 8", "The slice selects indices 6 and 7."],
    ["7, 8 and 9", "Position 9 is beyond the fixed upper bound."]
  ], "The stop index is min(6 + 3, 8) = 8. The slice excludes index 8 while including position 8.", {
    difficulty: "beginner", scenarioType: "code",
    code: "after, through, page_size = 6, 8, 3\npositions = list(range(1, 13))\nstop = min(after + page_size, through)\nprint(positions[after:stop])"
  }));
  for (const [after, through, size] of [[4, 17, 5], [8, 20, 4], [13, 13, 3]]) {
    const remaining = through - after;
    const full = Math.floor(remaining / size);
    const tail = remaining % size;
    const tailStep = tail ? "The remaining " + tail + " positions need one more page." : "There is no partial page.";
    pages(`reads-${after}-${through}`, {
      ...number(`A job resumes after ${after} through ${through}. Each read returns up to ${size} consecutive deliveries, filling the page whenever possible. How many data pages does it fetch without failures? Exclude the upper bound lookup.`,
        full + Number(tail > 0), `There are ${through} − ${after} = ${remaining} positions to consume. Complete pages account for ${full} × ${size} = ${full * size} positions. ${tailStep} Total reads equal ${full + Number(tail > 0)}.`),
      difficulty: "intermediate"
    });
  }
  pages("gaps", choice("After position 10 through 14, this source must return a nonempty consecutive prefix of at most three entries. Which replies require stopping before committing any of that reply? Select all that apply.", [1, 2], [
    ["11 and 13", "Position 12 is missing between the two deliveries."],
    ["An empty list", "The bound says four positions remain and the contract requires forward progress."],
    ["11 and 12", "These form a valid shorter prefix. The next request can start after 12."]
  ], "Check the source's guarantees before treating a short page as the end. Continue until the saved position reaches the fixed bound.", { scenarioType: "debugging", difficulty: "advanced" }));
  pages("replayed", choice("The worker starts after 31 and commits deliveries 32, 33 and 34. All three are identical replays of stored events. Which update prevents reading them forever?", 1, [
    ["Save position 34 with zero new events.", "The page has consumed three source positions."],
    ["Keep position 31 until a distinct observation appears.", "The same page could be returned on every request."],
    ["Save position 3 because three repeats were detected.", "This moves the checkpoint back into the old history."]
  ], "Advance by the length of the committed consecutive page. The count of inserted events measures a different effect.", { scenarioType: "debugging", difficulty: "advanced" }));
  pages("generation", choice("A producer restarts with an entirely different log of exactly the old length. A worker stores only the final position. Which change lets it detect the replacement even when both lengths match?", 3, [
    ["Compare the new length to the old length twice.", "Both reads can return the old value."],
    ["Increase the page size.", "The worker thinks there are no unread positions."],
    ["Include a source identifier and a producer-supplied generation that changes on replacement in the checkpoint, then verify both before resuming.", "The generation distinguishes two different histories of equal size."]
  ], "If the generation changes, reconcile or rebuild from the new source under a deliberate recovery policy. Reusing the old offset could skip every new observation.", { scenarioType: "design", difficulty: "professional" }));
  pages("retention", choice("A vendor deletes entries older than one day and renumbers the remaining offsets. A job can be offline for three days. Which source guarantees would together make position-based recovery safe across that outage? Select all that apply.", [1, 3], [
    ["Keep unread data available through the outage and catch-up period.", "Recovery needs access to every uncommitted delivery."],
    ["Return the current list length with each page.", "A total cannot reconstruct deleted entries or identify shifted positions."],
    ["Preserve stable delivery positions and the meaning of the fixed upper bound throughout the run.", "The next request can then resume the same sequence without shifts."]
  ], "An immutable position helps only while its delivery remains available. Test recovery with both new arrivals and expiry pressure during an outage.", { scenarioType: "design", difficulty: "professional" }));

  const retry = concept("ingest-retry", "Retry limits, deadlines and safe recovery",
    "A read after 6 through 10 times out. With a limit of two attempts, repeat that exact read once. On a second timeout, raise the error and leave the checkpoint at 6.");
  retry("budget", number("A single data page succeeds on its last permitted call. The job allows four attempts including the first. How many retries did it make for this page?", 3,
    "Separate the initial call from the four calls made. The remaining 4 − 1 = 3 calls are retries."));
  retry("same", choice("A read-only fetch after 7 through 15 times out. Meanwhile the source grows to 18. Which call repeats the failed read exactly?", 1, [
    ["fetch(7, 15)", "The committed position and the bound both stay fixed."],
    ["fetch(8, 15)", "The first unread position, 8, would be skipped."],
    ["fetch(7, 18)", "The upper bound would include arrivals outside this run."]
  ], "Keep the page size fixed too. Save the new position only after a successful page commit.", { difficulty: "beginner" }));
  retry("calls", { ...number("A job needs three successful data pages. The first page times out once before succeeding, the second succeeds immediately and the third times out twice before succeeding. How many fetch calls were made?", 6,
    "The first page uses 1 + 1 = 2 calls, the second uses 1 and the third uses 2 + 1 = 3. Add 2 + 1 + 3 = 6 calls."), difficulty: "intermediate" });
  retry("limit", truth("The worker has a separate limit of two attempts per page. Page one times out once and then succeeds. Page two can still use two attempts.", true,
    "The outer loop starts a fresh attempt counter for each page.", "This would confuse a per-page limit with a run-wide limit.",
    "Trace the attempt indices. Page one uses 0 and 1. Page two starts again at 0, with index 1 available if needed."));
  retry("remaining", { ...number("A refresh starts with 940 milliseconds. Two calls each consume 240 milliseconds, with a delay of 90 between them. Reserve 70 for cleanup and 120 for the next delay. How many milliseconds remain for one final call?", 180,
    "The first two calls and their delay consume 240 + 90 + 240 = 570 milliseconds. That leaves 940 − 570 = 370. Reserve 70 + 120 = 190, leaving 370 − 190 = 180 milliseconds.", "Enter whole milliseconds"),
    difficulty: "advanced" });
  retry("loop", choice("A page contains a malformed wait that raises ValueError. The source returns the same bytes on every read of this range. Which change avoids masking that error while still permitting timeout recovery?", 2, [
    ["Advance the checkpoint in the exception handler.", "The worker would skip a page that never committed."],
    ["Catch only TimeoutError around fetch, with a finite limit. Let validation errors reach the caller.", "This separates transient read failures from a reproducible contract failure."],
    ["Increase the limit for all exceptions.", "More identical reads cannot fix the malformed input."]
  ], "On a bad record, stop at the last successful checkpoint and investigate the source before resuming.", {
    scenarioType: "debugging", difficulty: "advanced",
    code: "while True:\n    try:\n        page = source.fetch(after, through)\n        save_page(conn, after, page)\n        break\n    except Exception:\n        continue"
  }));
  retry("fleet", choice("Hundreds of workers encounter the same temporary outage on a read-only feed. The server asks them to wait at least four seconds. Which changes help reduce another surge while respecting each job's deadline? Select all that apply.", [2, 3], [
    ["Have every worker retry exactly one second later.", "This ignores the requested delay and synchronises the workers."],
    ["Allow increasing delays with small random additions, honouring the four-second minimum.", "Spreading the calls reduces the chance of another simultaneous burst."],
    ["Stop when the delay, a useful call and cleanup no longer fit the remaining time.", "A retry count alone cannot enforce a time deadline."]
  ], "Combine the server's instructions with a bounded retry policy. When a retry cannot fit, record the failure and retain the committed checkpoint.", { scenarioType: "design", difficulty: "professional" }));
  retry("remote", choice("A new vendor endpoint removes the next page from its queue as soon as the request arrives. There is no replay token. A timeout leaves the worker uncertain whether that removal occurred. What should the team require before enabling automatic retries?", 3, [
    ["A longer timeout alone", "A lost response is still possible after removal."],
    ["A unique event key on the receiving table alone", "A local key can prevent duplicate inserts but cannot recover a page that never reached the table."],
    ["A way to reread the same deliveries until the consumer confirms a durable commit", "This allows recovery even if a response disappears after the server acts."]
  ], "The lesson's retry loop assumes a repeatable read. For a consuming endpoint, test a lost response and prove that the original page can still be recovered.", { scenarioType: "design", difficulty: "professional" }));

  const commit = concept("ingest-commit", "Page transactions and recovery after a crash",
    "At checkpoint 8, a transaction inserts delivery 9 then rejects a conflicting 10. Roll back the page. The new row disappears and progress stays at 8. Resume with 9 after resolving the conflict.");
  commit("rollback", number("The checkpoint starts at 12. A page containing positions 13 to 15 commits. The next page inserts 16 but encounters an invalid wait at 17 and rolls back. What position does a fresh connection read as the checkpoint?", 15,
    "The first page advances 12 + 3 = 15. The next page contributes zero committed positions, leaving 15."));
  commit("together", choice("An importer commits position 26 and then crashes before inserting the new event at 26. Which change prevents that exact gap?", 2, [
    ["Record position 27 in advance as well.", "The worker could skip two missing observations."],
    ["Put the event and checkpoint updates in the same database transaction.", "A crash leaves either both effects committed or neither."],
    ["Add an index on the event minute.", "An access path cannot make two separate transactions commit together."]
  ], "The saved position promises that all effects through that delivery are durable.", { difficulty: "beginner" }));
  commit("reopen", { ...number("A page of three new events commits through position 11 in an on-disk database, but the caller never receives the success response. No deliveries arrive after 11. How many events does ingest add on a restart against the same database?", 0,
    "The database already holds the three events and position 11. The run finds 11 − 11 = 0 unread positions, so it adds zero events."), difficulty: "intermediate" });
  commit("save", truth("An importer finds a duplicate event ID. Its INSERT uses ON CONFLICT(event_id) DO NOTHING. The skipped insert alone proves that all six fields match the stored event.", false,
    "The conflict target identifies only the repeated key.", "The other five values may differ.",
    "A repeated ID could have a wait of 6 where the original had 0. Fetch the stored fields, compare the validated tuples and reject any mismatch before committing progress."));
  commit("peak", choice("A database has four events, checkpoint 6 and peak event minute 40. A page adds two distinct observations, one at minute 59. The feed_state update fails and the transaction rolls back. Which state survives?", 3, [
    ["Six events, checkpoint 6 and peak 40", "This would leave the new rows visible after a rollback."],
    ["Four events, checkpoint 8 and peak 59", "The checkpoint and peak would describe events no longer stored."],
    ["Four events, checkpoint 6 and peak 40", "All three values still describe the last successful commit."]
  ], "Inject a failure at the final state update and compare the events, position and peak with the pre-page snapshot.", { scenarioType: "debugging", difficulty: "advanced" }));
  commit("origin", choice("Delivery 3 first stored event A on time. Delivery 41 repeats A exactly after the watermark has moved beyond its event minute. What should survive a successful page ending at 41? Select all that apply.", [1, 2], [
    ["The first position of A remains 3.", "The repeat supplies no new evidence about first arrival."],
    ["The checkpoint reaches 41.", "A replay still consumes its delivery position."],
    ["The stored late flag of A changes to 1.", "That would describe the replay's timing instead of the original arrival."]
  ], "Compare the payload and keep the original insert unchanged. The position saved for the feed and the position recorded for an observation serve different purposes.", { scenarioType: "design" }));
  commit("race", choice("Worker A fetches positions 9 and 10 after reading checkpoint 8. Worker B commits through 12 before A starts its transaction. Which action prevents A from moving progress backwards?", 1, [
    ["Read the checkpoint again under the write lock, reject the stale page and resume from current state.", "The saved 12 differs from A's expected 8."],
    ["Commit position 10 because all the repeated events match.", "A match on payload cannot justify moving the checkpoint back."],
    ["Trust A's first read because it finished before B's commit.", "That read describes an earlier database state."]
  ], "Fetch outside the transaction to shorten lock time. Once the write transaction begins, verify that the page continues from the currently committed position.", { scenarioType: "design", difficulty: "professional" }));
  commit("alert", choice("The service must notify a lead when an event is committed. A remote notification could succeed just before a local rollback or its acknowledgement could be lost. Which paired controls address both failures? Select all that apply.", [1, 3], [
    ["Save a pending notification with the event and checkpoint in the same local transaction.", "Only committed work becomes visible to a separate sender."],
    ["Send before committing and rely on the database rollback to retract the notification.", "The local transaction cannot undo an external delivery."],
    ["Use a stable notification key and a receiver that recognises repeats of that key.", "The sender can retry an uncertain delivery without causing another notification."]
  ], "A separate worker delivers committed requests. Test both failure before local commit and loss of the remote acknowledgement after a successful delivery.", { scenarioType: "design", difficulty: "professional" }));

  const time = concept("ingest-time", "Watermarks, late arrivals and historical decisions",
    "A peak event minute of 31 gives a watermark of 31 − 5 = 26. A new event at 26 meets the boundary. One at 25 is late. Keep both, and use their availability times to reconstruct an earlier decision.");
  time("delay", number("An observation occurs at minute 42, becomes available at 51 and is processed at 58. How many minutes pass between the event and first availability?", 9,
    "Subtract the event minute from first availability. The delay is 51 − 42 = 9 minutes. The extra 58 − 51 = 7 minutes belong to consumer lag.", "Enter whole minutes"));
  time("peak", number("Three events arrive in order with event minutes 22, 35 and 29. The watermark is the largest event minute seen so far minus five minutes. What is the watermark after all three?", 30,
    "The peak rises from 22 to 35 and stays there when 29 arrives. Subtract 5 from 35 to get minute 30.", "Enter the minute as a whole number"));
  time("boundary", truth("The peak event minute is 62 and the allowance is five minutes. Under a rule that flags event times strictly below the previous watermark, a new event at 57 avoids the late flag.", true,
    "The event lies exactly on the boundary.", "Equality fails the strict less-than test.",
    "The previous watermark is 62 − 5 = 57. The comparison 57 < 57 is false, so the observation is on time under this rule."));
  time("silent", choice("A worker last saw peak event minute 60. The policy subtracts five from the largest event minute seen. After 30 minutes without a new event, what watermark does the worker report?", 2, [
    ["85", "Adding 30 to the earlier watermark would advance it using elapsed time."],
    ["55", "The peak stays at 60, so the watermark stays at 60 − 5 = 55."],
    ["60", "This is the peak before the allowance."]
  ], "A quiet source can stall event-time progress. Monitor silence separately from the watermark."));
  for (const minutes of [[20, 15, 14, 27, 21], [8, 19, 14, 16, 17], [13, 28, 22, 24, 23], [25, 18, 33, 26, 28]]) {
    let peak = minutes[0];
    let late = 0;
    const trace = [`The first event sets peak ${peak}.`];
    for (const minute of minutes.slice(1)) {
      const boundary = peak - 5;
      const flagged = minute < boundary;
      if (flagged) late++;
      trace.push(`At ${minute}, the previous watermark is ${peak} − 5 = ${boundary}. ${minute} ${flagged ? "<" : "≥"} ${boundary}, so this event is ${flagged ? "late" : "on time"}.`);
      peak = Math.max(peak, minute);
    }
    time(`late-${minutes[0]}`, {
      ...number(`An empty feed receives distinct observations with event minutes ${minutes.join(", ")} in delivery order. Flag each event strictly below the largest previously seen event minute minus 5. How many observations are flagged late?`,
        late, `${trace.join(" ")} Late count = ${late}.`),
      difficulty: "advanced"
    });
  }
  time("correction", choice("An event at minute 11 first becomes available at 39. Yesterday's provisional report grouped events from minutes 10 through 19. A separate audit reconstructs the staffing decision at minute 20 using only then-available records. What should happen? Select all that apply.", [2, 3], [
    ["Add the event to the minute-20 decision because 11 is earlier than 20.", "The event was still unavailable when staff made that decision."],
    ["Issue a new version of the report for minutes 10 through 19.", "The arrival changes the historical event count for that interval."],
    ["Exclude the arrival from the reconstruction of the minute-20 decision.", "Availability at 39 falls after the decision."]
  ], "An event-time report can change with late evidence. A reconstruction of what staff knew at 20 must enforce availability at that cutoff.", { scenarioType: "design", difficulty: "professional" }));
  time("progress", choice("A collector stores the maximum event minute as its only cursor. A delayed observation has an earlier event minute but a new delivery position. Which design can recover this observation and avoid losing other valid late arrivals?", 1, [
    ["Resume by stable, committed delivery position and use the watermark to identify reports that might need correction.", "The new delivery is still read even when its event time is older."],
    ["Fetch only observations newer than the maximum event minute.", "The delayed observation fails that condition."],
    ["Replace the cursor with maximum event time minus five and discard everything older.", "An arrival more than five minutes behind the peak could still be a valid new observation."]
  ], "A watermark estimates progress under an arrival policy. Use a separate delivery cursor for completeness and audit the counts of late events.", { scenarioType: "design", difficulty: "professional" }));
}
