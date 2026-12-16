export function addItems({ concept, choice, number, truth }) {
  const keys = concept("sql-keys", "Keys, bound values and transaction boundaries",
    "E7 and E8 can both belong to T4. Make event_id the key. If a new batch adds E9 and then repeats E7, rolling the batch back leaves just E7 and E8.");
  keys("snapshots", choice("Three updates to T6 carry event IDs A, B and C. Each event ID is unique across this feed. Which single-column primary key admits the whole history and rejects a second delivery of event B?", 2, [
    ["ticket_id", "T6 repeats for every genuine update."],
    ["event_id", "A, B and C are distinct. A second B would violate the key."],
    ["queue", "All three observations may belong to the same queue."]
  ], "The table stores one row per observation. Choose a key at that grain.", { difficulty: "beginner" }));
  keys("rollback", { ...number("A database holds 9 committed observations. The next transaction inserts 4 new ones, then hits a duplicate key. The loader rolls back the whole transaction. A fresh transaction successfully commits 2 new observations. How many rows are now stored?", 11,
    "The first attempt temporarily reaches 9 + 4 = 13. Rollback returns it to 9. The later commit brings it to 9 + 2 = 11."),
    difficulty: "intermediate" });
  keys("binding", choice("A standalone SQLite directory accepts ticket IDs containing apostrophes. Which call binds the entire ID as a single lookup value?", 3, [
    ["db.execute(query, key)", "The driver would treat the string as a sequence of separate characters."],
    ["db.execute(query, (key))", "Parentheses alone still leave a string."],
    ["db.execute(query, (key,))", "The comma creates a tuple with one value for the placeholder."]
  ], "Keep the SQL fixed and pass one value in a one-item tuple.", {
    scenarioType: "code", code: "key = \"R'27\"\nquery = 'SELECT event_id FROM observations WHERE ticket_id = ?'"
  }));
  keys("connections", choice("A pool of fresh SQLite connections imports observations. Orphan queue values appeared after a migration. Which checks directly enforce the relationship on every writer? Select all that apply.", [1, 3], [
    ["Require a non-null queue that references the unique directory key.", "This names the parent and requires every observation to supply the link."],
    ["Ensure each event has a distinct event_id.", "Observation identity cannot tell whether a queue exists."],
    ["Enable and verify foreign key enforcement on each connection before beginning a transaction.", "A setting made on one connection does not configure the others."]
  ], "Test a missing parent on every connection configuration. A declaration and active enforcement work together.", { scenarioType: "design" }));
  keys("strict", truth("An SQLite STRICT table accepted the decimal text '23' in an INTEGER column and stored 23. This alone proves that the importer initially received a Python integer.", false,
    "The stored representation loses evidence of a conversion.", "A lossless conversion from text is possible.",
    "Inspect the input type before binding if the producer promises a specific type."));
  keys("required", choice("In a STRICT SQLite table, an INTEGER duration column currently has only CHECK (duration >= 0). An import with SQL NULL succeeds. What minimal schema change enforces both presence and range?", 1, [
    ["Keep the check and add NOT NULL.", "Presence and the numeric boundary are now enforced."],
    ["Change >= 0 to > 0.", "NULL still gives an unknown comparison and valid zeroes would fail."],
    ["Add an index on duration.", "An ordinary index helps access the values without imposing presence."]
  ], "A check fails on false. The comparison with NULL returns unknown, which passes this check.", { scenarioType: "debugging" }));
  keys("sources", choice("Two independent sources each assign their own event IDs beginning at 1. A replay must be rejected within a source, and both sources must retain their event 1. Which design enforces that rule?", 2, [
    ["Make both columns individually unique.", "This would also restrict each source to a single record."],
    ["Use a primary key on the pair (source, event_id), with both fields required.", "A different source changes the pair. Replaying the same pair collides."],
    ["Use an increasing database row number as the only constraint.", "Each replay could acquire a new row number."]
  ], "Check the keys (east, 1), (west, 1), (east, 1). Only the third conflicts with a previous observation.", { scenarioType: "design", difficulty: "professional" }));

  const joins = concept("sql-joins", "Outer joins, missing matches and row multiplication",
    "One queue has two contacts and three observations. Matching by queue produces six pairs. A second queue with one observation and no contacts adds one padded row if observations are on the left.");
  joins("padded", number("There is one directory row per queue. A directory LEFT JOIN to visible events finds 4 events in red, none in blue and 2 in gold. How many output rows appear before grouping?", 7,
    "Red contributes 4 matches, blue contributes one padded row and gold contributes 2 matches. Add 4 + 1 + 2 = 7."));
  joins("predicate", choice("A queue has events, all arriving after the cutoff. Its row disappears from the query below. Which repair keeps every directory queue while admitting only visible matches?", 3, [
    ["Use an INNER JOIN.", "A queue with no eligible partner would be lost."],
    ["Extend WHERE with OR o.event_id IS NULL.", "The later events already matched by queue, so the join never supplied a padded row for this queue."],
    ["Move the availability condition into ON alongside the queue equality.", "The left join then supplies a padded row when no visible event matches."]
  ], "The join must determine eligibility before deciding whether the directory row is unmatched.", {
    scenarioType: "debugging", difficulty: "advanced",
    code: "SELECT d.queue, o.event_id\nFROM directory d LEFT JOIN observations o\n  ON d.queue = o.queue\nWHERE o.available_minute <= ?"
  }));
  joins("missing", choice("After a directory LEFT JOIN, a row shows o.wait_minutes as NULL. Which condition proves that an event matched but its wait is unknown? event_id is required in observations.", 1, [
    ["o.event_id IS NOT NULL AND o.wait_minutes IS NULL", "The required event ID distinguishes a real observation from padding."],
    ["o.wait_minutes = NULL", "An equality comparison with NULL gives unknown."],
    ["o.event_id IS NULL", "This detects an unmatched directory row."]
  ], "Test presence with the required right-hand key. Then inspect the optional measurement."));
  joins("sum", truth("Two distinct tickets each waited 5 minutes. Each is repeated twice by a contacts join. SUM(DISTINCT wait_minutes) restores the original 10-minute total.", false,
    "Distinct acts on the values being summed. Only one copy of 5 survives.", "The result is 5, even though two tickets contributed.",
    "Aggregate the two tickets before expanding their contacts. The correct sum is 5 + 5 = 10."));
  joins("history", choice("Replaying a month-old shift attaches today's owner to every observation. The report requires the owner at the event minute. What does the replacement join need? Select all that apply.", [2, 3], [
    ["The alphabetically first name for each queue", "Name order has no connection to the assignment date."],
    ["An ownership history with effective intervals and a match on queue and event time", "The correct historical assignment depends on both queue and time."],
    ["A check for missing or overlapping matches for each event", "Either defect breaks the promised one-owner relationship."]
  ], "Require one assignment covering the event time. Verify the matched event IDs and counts before releasing the historical report.", { scenarioType: "design", difficulty: "professional" }));
  joins("multiplicity", choice("After matching events to contacts, distinct event count agrees but the sum of waits rises. Which diagnostic directly identifies the events causing multiplication?", 2, [
    ["Order joined rows by wait_minutes.", "This could put unrelated events with equal waits together."],
    ["Group the joined rows by event_id and retain groups with COUNT(*) > 1.", "Each output group identifies an event repeated by the join."],
    ["Count distinct queue names before and after the join.", "Both results can have the same queues with different numbers of pairs."]
  ], "Count partners for each intended event row. Inspect the contact keys for the events with more than one result.", { scenarioType: "debugging" }));
  for (const [a, b, partnersA, partnersB] of [[3, 4, 0, 2], [2, 5, 3, 0], [7, 1, 2, 4], [5, 3, 1, 0]]) {
    const contributionA = a * Math.max(1, partnersA);
    const contributionB = b * Math.max(1, partnersB);
    const matches = (label, count, partners) => partners
      ? `${label} contributes ${count} × ${partners} = ${count * partners} matches.`
      : `${label} contributes ${count} padded rows, one per unmatched event.`;
    joins(`contacts-${a}-${b}`, {
      ...number(`There are ${a} events in A and ${b} in B. A has ${partnersA} contacts and B has ${partnersB}. How many rows does an events LEFT JOIN contacts on queue produce?`,
        contributionA + contributionB, `${matches("A", a, partnersA)} ${matches("B", b, partnersB)} Together that is ${contributionA} + ${contributionB} = ${contributionA + contributionB} rows.`),
      difficulty: "intermediate"
    });
  }

  const groups = concept("sql-groups", "Group filters, counts and denominators",
    "For waits 0, NULL and 14, COUNT(*) is 3, COUNT(wait_minutes) is 2, and AVG is (0 + 14) ÷ 2 = 7 minutes. A missing mean needs its coverage counts.");
  groups("known", number("A queue's seven matched waits are NULL, 0, 6, NULL, 8, 0 and NULL. What does COUNT(wait_minutes) return?", 4,
    "The known values are 0, 6, 8 and 0. Count all four, including both zeroes."));
  groups("having", choice("A report should admit only observations available by a given cutoff, then display queues with at least five known waits. Which clauses fit those two stages?", 2, [
    ["WHERE wait_minutes >= 5 GROUP BY queue", "This applies a duration threshold to individual rows."],
    ["WHERE available_minute <= ? GROUP BY queue HAVING COUNT(wait_minutes) >= 5", "First restrict individual observations, then test the measured count per queue."],
    ["WHERE available_minute <= ? GROUP BY queue HAVING COUNT(*) >= 5", "Five rows can include unknown waits."]
  ], "Filtering before aggregation changes the population. Filtering afterwards decides which summaries to display.", { scenarioType: "design" }));
  groups("empty", choice("A queue summary uses a directory LEFT JOIN and reports COUNT(*) = 1, COUNT(event_id) = 1, COUNT(wait_minutes) = 0. The right-side event ID is required. What can you conclude?", 3, [
    ["The queue had no matching observations.", "Padding would have made the event ID count zero."],
    ["An immediate reply was recorded.", "A measured zero would increase the wait count."],
    ["One observation matched and its wait was unknown.", "The ID is present and its duration is missing."]
  ], "The mean is NULL. Preserve both counts so the operator can distinguish missing data from an empty queue."));
  groups("weight", { ...number("A queue with two known waits averages 15 minutes. A second with six known waits averages 3 minutes. What is AVG over the eight original measurements?", 6,
    "Recover the sums. The first contributes 2 × 15 = 30 minutes, the second 6 × 3 = 18. Divide 30 + 18 = 48 by 8 to get 6 minutes.", "Enter whole minutes"), difficulty: "intermediate" });
  groups("coverage", truth("A job replaces all unknown waits with zero. The known waits in this batch are already all zero, and there are also missing waits. The average can stay the same even while the measured count becomes misleading.", true,
    "The sum remains zero while additional rows enter the denominator.", "Changing the denominator can leave a zero average unchanged.",
    "For [0, NULL], the mean is zero from one observed value. Replacing NULL with 0 produces the same mean from two reported values."));
  groups("owner", choice("The same owner covers three queues. Management requests a row per queue with owner and average. Which grouping preserves the requested grain?", 1, [
    ["GROUP BY queue, owner", "One owner per queue gives one group per queue."],
    ["GROUP BY owner", "This combines the three queues."],
    ["GROUP BY queue, owner, event_id", "This separates observations that should contribute to the same summary."]
  ], "State the intended unit before selecting grouping columns. Here all three assignments belong on separate lines."));
  groups("audit", choice("An analyst grouped the observation history by queue and now wants to label the result ‘mean per current ticket’. Which checks can expose an incorrect denominator? Select all that apply.", [1, 3], [
    ["Compare visible snapshot counts with counts of distinct visible ticket IDs before grouping.", "Repeated ticket IDs can contribute more than once."],
    ["Ensure all returned averages are nonnegative.", "A wrongly weighted average can still be nonnegative."],
    ["Compare the result with a fixture where one ticket receives a correction and another does not.", "Changing update frequency can reveal which observations have been counted."]
  ], "If ticket P changes from 1 to 7 and Q stays at 3, the history mean is 11 ÷ 3. The current-ticket mean is (7 + 3) ÷ 2 = 5.", { scenarioType: "design" }));

  const windows = concept("sql-windows", "Visibility and window ranking",
    "At cutoff 8, a ticket with (event, available) pairs (3, 4) and (6, 9) has one visible observation. Filter before ranking so (3, 4) gets position 1. At cutoff 9 the second observation wins.");
  windows("partitions", number("A visible result contains ticket IDs K, K, L, M, M, M. ROW_NUMBER starts at 1 within each ticket partition. How many rows receive position 1?", 3,
    "The three partitions K, L and M each supply a first row."));
  windows("moved", choice("A single ticket was recorded first in billing and then transferred to access. Both are visible. The query below counts the ticket twice after retaining r = 1. What repairs it?", 2, [
    ["Order by event_minute ASC.", "The number of partitions stays at two."],
    ["Partition by ticket_id alone, keeping the stated order.", "Only one row now wins, with the new queue attached."],
    ["Partition by queue alone.", "That also merges the histories of different tickets in each queue."]
  ], "The partition defines who competes for one position. A transfer must compete with earlier states of the same ticket.", {
    scenarioType: "debugging", difficulty: "advanced",
    code: "ROW_NUMBER() OVER (\n  PARTITION BY ticket_id, queue\n  ORDER BY event_minute DESC, available_minute DESC, event_id DESC\n) AS r"
  }));
  windows("tie", { ...number("Rows for one ticket are (ID, event minute, available minute, wait). At cutoff 12, what wait wins under the window below?", 4,
    "E5 is hidden until 13. E2 and E3 tie at event minute 8 and availability 11. E3 sorts first by descending text ID, giving 4 minutes. E4 has an earlier event minute.", "Enter whole minutes"),
    code: "E2  8  11  9\nE3  8  11  4\nE4  6  12  7\nE5  9  13  3\n\nROW_NUMBER() OVER (\n  PARTITION BY ticket_id\n  ORDER BY event_minute DESC, available_minute DESC, event_id DESC\n)\n-- Input already filtered by availability at the cutoff",
    difficulty: "advanced", scenarioType: "code" });
  windows("missing", choice("One ticket has an older row visible at 4 and a newer row visible at 14. The minute-9 report numbers all rows by descending event time and filters for position 1 and visibility afterwards. What goes wrong?", 3, [
    ["Both rows contribute.", "Only one can have position 1."],
    ["The older row becomes position 1 after filtering.", "The outer filter cannot renumber earlier rows."],
    ["The ticket disappears.", "The new row wins and then fails visibility. The older row already has position 2."]
  ], "Filter inside the query that computes the window, then select the first position outside it."));
  windows("display", truth("A window orders events by descending time inside each partition. A final SELECT without its own ORDER BY is therefore guaranteed to list tickets alphabetically.", false,
    "Window ordering determines positions inside a partition.", "The outer result has no promised order.",
    "Specify the display order in the outer SELECT and keep the ranking order inside OVER."));
  windows("paired", choice("An event at minute 3 carries a wait of 11. A later one at minute 5 carries a corrected wait of 2. A ticket summary selects MAX(event_minute) and MAX(wait_minutes). What does this produce?", 1, [
    ["A synthetic pair (5, 11)", "The first maximum comes from the second observation and the other from the first."],
    ["The corrected pair (5, 2)", "The independent wait maximum still chooses 11."],
    ["The earlier pair (3, 11)", "Minute 3 is smaller than 5."]
  ], "Rank the observations and take both fields from the winning row."));
  windows("tied-source", choice("Two source versions disagree on queue and share both clock values. IDs are random strings. Which actions can establish or preserve an honest interpretation? Select all that apply.", [1, 2], [
    ["Request a producer-defined revision sequence.", "A guaranteed sequence can establish the intended order."],
    ["Flag the ambiguity until a correction policy is agreed.", "This avoids claiming a chronological winner without evidence."],
    ["Declare the alphabetically largest random ID to be the actual last correction.", "A repeatable choice does not establish real-world chronology."]
  ], "Use a deterministic tie-break where the reporting contract permits it. Confirm the business meaning before treating it as recency.", { scenarioType: "design", difficulty: "professional" }));

  const plans = concept("sql-plans", "Query plans and index trade-offs",
    "For queue = 'red' and availability through 9, an index ordered by queue, available_minute and event_id groups the eligible entries together. Check the boundary, read the plan and measure elapsed time separately.");
  plans("range", number("An index lists (queue, available minute) entries (A,1), (A,6), (A,6), (A,9), (B,4). How many events satisfy queue A and available_minute <= 6?", 3,
    "Count the A event at 1 and both at 6. The A event at 9 comes later, and B is outside the requested queue."));
  plans("order", choice("The lookup fixes one queue, restricts availability through a cutoff, and orders by available_minute then event_id. Which index places one queue's requested range together in that order?", 3, [
    ["(event_id, queue, available_minute)", "Event IDs split the queue into scattered entries."],
    ["(queue, event_id, available_minute)", "Within a queue the IDs take precedence over time."],
    ["(queue, available_minute, event_id)", "Equal queue values are together, ordered by time with the ID as a tie-break."]
  ], "Match the equality field first. Follow it with the range field and then the tie-break key.", { scenarioType: "design" }));
  plans("cover", choice("A lookup uses only queue, available_minute and event_id from a covering index on those three fields. What changes if it also selects wait_minutes from the table?", 2, [
    ["The index is automatically extended with each selected column.", "A projection cannot redefine the index."],
    ["That index alone lacks the wait value.", "A separate table lookup or a different access path is needed."],
    ["The extra output field changes which events qualify.", "The same filter applies to the same events."]
  ], "Coverage depends on all fields needed by the query. This index may still help locate matching events."));
  plans("timing", truth("EXPLAIN QUERY PLAN changed from SCAN to SEARCH after an index was added. The change alone measures how many milliseconds the request saved.", false,
    "Plan labels describe access strategies.", "Milliseconds require timing actual runs.",
    "Compare repeated measurements for the same result, inputs and environment."));
  plans("small", choice("A report reads almost every row of a small table. SQLite uses a scan despite a new index. Which evidence should guide the decision to keep the index? Select all that apply.", [1, 3], [
    ["Read timings across representative cutoffs with result checks", "A scan can be competitive for broad ranges."],
    ["Whether the new plan text exactly matches the tutorial's sample", "Planner choices and wording can vary."],
    ["Write overhead and storage consumed", "Maintaining the index has a cost on each affected write."]
  ], "Measure the actual read and write workload. A plan is evidence about access, while adoption depends on the measured trade-off.", { scenarioType: "design", difficulty: "professional" }));
  plans("boundary", choice("An abbreviated plan prints available_minute<? for a query written with <= ?. An operator thinks exact-cutoff rows have vanished. Which check settles the output question?", 1, [
    ["Run the query on rows just below, exactly at and just above the cutoff, with and without the index.", "This checks the boundary against the actual SQL result."],
    ["Subtract one from the bound.", "Changing the cutoff changes the requested population."],
    ["Look for a particular substring in the plan after each SQLite update.", "A description can abbreviate the comparison."]
  ], "The contractual result includes equality. Assert the expected IDs in both runs.", { scenarioType: "debugging" }));
  plans("ranking", truth("A queue-first index that helps one queue's event lookup can still leave SQLite with sorting work for a window partitioned by ticket and ordered by event time.", true,
    "Queue order and availability fail to supply the requested ticket order.", "A useful lookup index need not fit a second query.",
    "Inspect the plan for each query separately. Partition keys and ranking keys describe a different access pattern."));
}
