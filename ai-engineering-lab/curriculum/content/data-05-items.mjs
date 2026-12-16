export function addItems({ concept, choice, truth, number }) {
  const cutoff = concept("pipeline-cutoff", "Visible history and selection order",
    "At cutoff 17 a snapshot observed at 15 but received at 18 is unavailable. Of two others observed at 10 and 12, both received at 16, select the one from 12. Its age is 17 − 12 = 5 minutes. Both visible snapshots contribute to the count.");
  cutoff("count", number("A decision occurs at the end of minute 21. Its ticket has snapshots (observed, available, wait) of (7, 8, 0), (9, 21, unknown), (11, 23, 4) and (18, 19, 5). What visible_count should the job assign?", 3,
    "The arrivals at 8, 21 and 19 qualify. Both 0 and unknown are legitimate snapshot values. Exclude the arrival at 23, leaving three events."));
  cutoff("sampling", choice("To predict escalation within ten minutes, an analyst samples only tickets that later escalated and sets the decision time ten minutes before each escalation. Which redesign supports the intended live decision?", 2, [
    ["Keep the sampled rows and drop the escalation column.", "The outcome still determines admission to the sample and the cutoff."],
    ["Draw cutoffs from a log of actual review opportunities and attach outcomes separately.", "The log identifies decisions that occurred without knowledge of the eventual outcome."],
    ["Use the escalation time as the cutoff for all selected cases.", "This still selects by outcome and moves the forecast to the point of escalation."]
  ], "Recover decisions made at the time, including those that never escalated. Only then can the outcome represent a future event.", { scenarioType: "design" }));
  cutoff("tied", choice("Two eligible observations describe minute 12. ID Z9 became readable at 13 and ID B1 at 15. Which supplies the queue at cutoff 15 under the lesson's ranking rule?", 3, [
    ["Z9 because it has the larger text ID", "IDs break ties only after both clocks tie."],
    ["Z9 because B1 entered on the boundary", "The job includes arrivals through the end of the cutoff minute."],
    ["B1 because both describe minute 12 and B1 became readable later", "The second ordering field resolves this tie."]
  ], "Compare (12, 13, Z9) with (12, 15, B1). Their first components tie. The second component selects B1."));
  cutoff("clock", truth("An arrival and a decision share a minute stamp. The source cannot establish which happened first. Including every such arrival can give the replay information that the operator lacked.", true,
    "An event might have arrived in the final seconds after the decision.", "Equal coarse timestamps alone provide no ordering guarantee.",
    "Establish the ordering contract or choose a conservative earlier boundary. An end-of-minute cutoff is safe only under the stated ordering assumption."));
  cutoff("carry", choice("An eligible access snapshot reports a wait of 7. A newer eligible billing snapshot explicitly reports an unknown wait. What should the feature row contain?", 1, [
    ["Billing with an unknown wait", "Both values come from the winning snapshot."],
    ["Billing with 7", "This silently carries forward a prior wait."],
    ["Access with 7", "The newer eligible snapshot would be ignored."]
  ], "Select one complete row even when it has missing fields. If a last-known measurement is needed, define it as a separate feature."));
  cutoff("ties-policy", choice("Two events agree on both clocks and conflict on queue. The producer assigns random IDs and requires the authoritative correction to win. Which responses protect that requirement? Select all that apply.", [1, 3], [
    ["Require a producer revision order and test the rule on both permutations.", "The producer supplies the missing ordering evidence."],
    ["Use the lexicographically last ID because sorting is repeatable.", "A random ID has no authority to resolve a correction."],
    ["Withhold unresolved conflicts until the producer can establish the state.", "This prevents a fabricated decision from reaching the dataset."]
  ], "A tie rule must agree with the business meaning of a correction. Repeatability alone cannot provide that meaning.", { scenarioType: "design", difficulty: "professional" }));
  for (const [end, pairs] of [
    [14, [[4, 14], [10, 11], [12, 15]]],
    [25, [[19, 26], [11, 23], [22, 25]]],
    [33, [[33, 33], [29, 32], [25, 34]]],
    [50, [[31, 42], [48, 51], [39, 41], [44, 52]]]
  ]) {
    const eligible = pairs.filter(([event, available]) => event <= end && available <= end);
    const latest = Math.max(...eligible.map(([event]) => event));
    const ages = eligible.map(([event]) => event).join(", ");
    cutoff("age-" + end, {
      ...number("One ticket has (observed, available) minute pairs " +
        pairs.map(pair => "(" + pair.join(", ") + ")").join(", ") +
        ". At the end of minute " + end + ", what age in minutes does the latest visible observation contribute?",
        end - latest, "Visible observation minutes are " + ages + ". The largest is " + latest +
        ". Subtract it from the cutoff. " + end + " − " + latest + " = " + (end - latest) + " minutes.",
        "Enter whole minutes"),
      difficulty: "intermediate"
    });
  }

  const equivalents = concept("pipeline-equivalence", "Equivalent Python, SQL and pandas results",
    "Ticket Q has three visible events with waits 0, unknown and 4. COUNT(*) gives 3. COUNT(wait_minutes) gives 2. Calculate the first count before retaining the winning event. Otherwise a group reduced to one event would return 1.");
  equivalents("trace", { ...number("One ticket's visible history has waits [None, 0, 8, None, 5]. What count does this SQL expression attach to each event for that ticket?", 3,
    "COUNT of a column skips the two nulls. The remaining 0, 8 and 5 give three measured waits. The feature requires five visible observations."),
    code: "COUNT(wait_minutes) OVER (PARTITION BY ticket_id)", scenarioType: "code", difficulty: "intermediate" });
  equivalents("two-decisions", choice("A service begins taking two decisions per ticket, each with a different cutoff. Which changes keep both feature rows valid? Select all that apply.", [2, 3], [
    ["Keep the existing one-decision check and deduplicate the decision input by ticket.", "This would drop a legitimate decision."],
    ["Give each decision a unique key, join histories by ticket and filter by each decision's cutoff.", "A single observation may be eligible for more than one decision."],
    ["Count and rank within each decision key and check that every requested decision survives once.", "This keeps the histories and output coverage distinct."],
    ["Partition by event ID alone after the join.", "That mixes decisions referencing the same event."]
  ], "The revised unit is one decision. Revisit uniqueness, merge cardinality, windows and coverage together.", { scenarioType: "design" }));
  equivalents("work", number("The plain Python implementation scans 140 events for each of 12 decisions. How many ticket-ID comparisons occur in the nested scan?", 1680,
    "Each pass examines all 140 entries. Ten passes take 1,400 comparisons and two more take 280. Add 1,400 + 280 = 1,680."));
  equivalents("sort", choice("The table already contains only eligible snapshots. The pandas result chooses the oldest observation per ticket. Which edit restores the required largest tuple?", 2, [
    ["Keep the first row in the original export for each ticket.", "File order does not establish the time order."],
    ["Change keep to 'last' while preserving the ascending sort.", "The largest tuple for each ticket is last."],
    ["Reverse the sort and change keep to 'last'.", "Descending order puts the smallest tuple last."]
  ], "Check the combination of order and kept position. Ascending with last matches descending with first.", {
    code: "visible.sort_values(['event_minute', 'available_minute', 'event_id']).drop_duplicates('ticket_id', keep='first')",
    scenarioType: "debugging"
  }));
  equivalents("window", choice("SQL produces the correct event IDs but every visible_count is 1. Each ticket has multiple eligible events. What explains the discrepancy?", 3, [
    ["COUNT(*) skips unknown waits.", "COUNT(*) counts rows regardless of which fields are null."],
    ["The final ORDER BY reordered ticket IDs.", "Final output order cannot alter the size of a partition."],
    ["The count runs in the outer query after position = 1 has removed all other events.", "The window sees only the winning event for each ticket."]
  ], "Calculate the count inside ranked beside ROW_NUMBER, before filtering to one record per ticket.", {
    code: "SELECT ticket_id, event_id, COUNT(*) OVER (PARTITION BY ticket_id) AS visible_count\nFROM ranked WHERE position = 1",
    scenarioType: "debugging", difficulty: "advanced"
  }));
  equivalents("precision", truth("An importer converts a large integer wait to a rounded floating-point value beside a missing cell. Casting the rounded column to nullable Int64 afterwards always restores the exact original integer.", false,
    "A cast has no record of which original digits were rounded away.", "Conversion can preserve the rounded number and still lose the original.",
    "Build the nullable integer array directly from the source values and test a large integer alongside a missing wait."));
  equivalents("comparison", choice("All three engines return 500 rows and the same sum of waits. Which check would expose two distinct waits being assigned to the opposite tickets?", 1, [
    ["Compare complete fields by the ordered decision keys.", "The first changed association now appears as a mismatch."],
    ["Count how many waits are present.", "Swapping two measurements leaves that count unchanged."],
    ["Compare the sorted list of wait values alone.", "Sorting the measurements separately loses their associations."]
  ], "Check each decision's source event and measured values together. Summaries can conceal compensating errors."));
  equivalents("merge", choice("Each of 20 tickets can have several events. Five tickets have exactly one decision each and the remaining tickets have none. Which merge validation matches an events-left, decisions-right inner join?", 3, [
    ["one_to_one", "Event-side ticket IDs may repeat."],
    ["one_to_many", "This would require unique tickets on the events side."],
    ["many_to_one", "Each right-side ticket must be unique and the left side can repeat."]
  ], "Matching several events to one decision is expected. Check the requested decisions separately after filtering for visibility."));

  const split = concept("pipeline-split", "Chronological splits and training evidence",
    "Validation starts at 40 and test at 60. A decision at 40 lands in validation even when its latest observation is from 38. A training decision at 39 with a five-minute outcome window requires evidence through 44, too late for a freeze at 40.");
  split("validation", number("Decisions have cutoffs [10, 20, 22, 29, 30, 33]. Validation starts at 20 and test starts at 30. How many rows enter validation?", 3,
    "Keep cutoffs at least 20 and strictly below 30. The qualifying values are 20, 22 and 29, giving three rows."));
  split("freeze", choice("The dataset uses an outcome window of eight minutes after each decision. Training freezes at minute 70. Each review takes three more minutes after the window closes. Which cutoffs have labels available by the freeze, including at 70? Select all that apply.", [1, 3], [
    ["59", "59 + 8 + 3 = 70. Equality qualifies."],
    ["61", "61 + 8 + 3 = 72, after the freeze."],
    ["55", "55 + 8 + 3 = 66, before the freeze."],
    ["69", "69 + 8 + 3 = 80. The decision alone falls before the freeze."]
  ], "The complete delay is 8 + 3 = 11 minutes. The latest eligible decision is 70 − 11 = 59.", { difficulty: "advanced", scenarioType: "calculation" }));
  split("fitted", { ...number("Measured training waits are 0, 4 and 8 minutes. Validation contains one missing wait. Test contains a measured wait of 20. What replacement value should a training-mean transformation use for validation?",
    4, "Use the three training measurements. Add 0 + 4 + 8 = 12 minutes and divide by 3 to get 4. Save this training value for later use.", "Enter whole minutes"), difficulty: "intermediate" });
  split("cutoff", choice("A ticket's latest snapshot occurred at 32 and arrived at 35. Its decision happens at 41. Validation starts at 36 and test starts at 40. Where does the job assign this row?", 2, [
    ["Training, by observation time", "The time of a selected feature does not decide the partition."],
    ["Test, by decision time", "41 falls at or after 40."],
    ["Validation, because a period boundary lies between arrival and decision", "No rule assigns a row by the period it crosses."]
  ], "Use the decision cutoff in the split rule. Both event clocks matter earlier in feature selection."));
  split("incidents", choice("A supplier outage creates tickets in both training and test. The evaluation should measure performance on unseen outages. Which policy retains fixed time windows and protects that goal?", 3, [
    ["Check that each ticket appears only once.", "Distinct tickets can describe the same underlying outage."],
    ["Copy one example of every outage into training.", "A test outage would already be familiar."],
    ["Identify outage groups that cross boundaries, set them aside under a declared rule and report lost coverage.", "The kept outages can stay in a single time period and the exclusions become visible."]
  ], "Verify separation at the level the system must generalise to. Investigate whether the exclusions skew the remaining cases.", { scenarioType: "design", difficulty: "professional" }));
  split("invariant", truth("A job assigns split membership solely from fixed decision cutoffs and fixed thresholds. Permuting the input decisions preserves each ticket's assigned split.", true,
    "The same cutoff still meets the same condition.", "The position in the file is absent from the rule.",
    "A deterministic rule based on the decision and fixed thresholds can be checked by replaying a reversed export."));
  split("leak", choice("The exported rows include event IDs, a split name, cutoff, observed queue and a later escalation result. Which fields should the proposed feature list exclude to keep the lesson's audit metadata and target out of the model? Select all that apply.", [1, 2, 4], [
    ["Event ID and cutoff", "The lesson retains these as provenance and decision metadata."],
    ["Split name", "This is an evaluation assignment."],
    ["Observed queue recorded before the decision", "This is a candidate feature, subject to the operational review described in the lesson."],
    ["Later escalation result", "This supplies the future target."]
  ], "Use an explicit list of permitted model inputs. Preserve other fields for joining, review and evaluation under the approved access policy.", { scenarioType: "design" }));

  const manifest = concept("pipeline-manifest", "Reproducible bundles and input evidence",
    "An event first available at 24 cannot contribute to its ticket's only decision at 22. Correct its wait in the frozen input copy. The event digest changes. The feature rows and their digest stay fixed. The bundle changes because its manifest records the revised input.");
  manifest("missing", number("The winning snapshots for six tickets have waits [0, None, 9, 0, None, 1]. How many missing waits should the manifest record?", 2,
    "Count just the two None values. Both zeroes are present observations."));
  manifest("future", choice("An operator appends one valid observation with a new ID. It became available after its ticket's only decision. The code, configuration, runtime and decisions stay fixed. Which results should the operator expect? Select all that apply.", [1, 4], [
    ["The event count increases by one and the input event fingerprint changes.", "The frozen event collection now includes an extra observation."],
    ["The selected row stays fixed but its visible_count increases.", "The late observation cannot enter the count."],
    ["The entire bundle stays byte-for-byte identical.", "The input evidence in the manifest changes."],
    ["The ordered feature rows and their digest remain the same.", "The additional data are ineligible for every decision."]
  ], "Check the input and output fingerprints separately. A change in the first can legitimately preserve the second.", { scenarioType: "design" }));
  manifest("raw", truth("Two CSV files with different record order decode to identical event dictionaries after sorting by event ID. Their matching events_sha256 in this job establishes that the incoming files had identical bytes.", false,
    "The job sorts the decoded collection before hashing it.", "Different record order can still yield the same logical collection digest.",
    "Preserve an additional digest computed directly from the bytes received if the original transfer matters."));
  manifest("key-order", choice("The same event dictionaries arrive in several orders and with their property names inserted in different orders. Which recipe makes both changes irrelevant to the digest?", 2, [
    ["Sort the object keys in the JSON writer only.", "Object key order becomes stable but the list order still changes."],
    ["Sort records by unique event ID, serialise object keys in sorted order and fix encoding and separators.", "Both the record sequence and each record's byte representation become deterministic."],
    ["Sort by the queue only and then serialise with the original key order.", "Many events can share a queue, and object key order can still change."]
  ], "Specify how to order both collections and fields before computing a digest."));
  manifest("threshold", choice("The decision cutoffs are 8, 26, 50 and 80. The run moves validation_start from 20 to 21 and keeps test_start at 40. What should a comparison find?", 1, [
    ["The rows digest stays fixed and the manifest records a different boundary.", "No decision crosses the changed threshold."],
    ["Every validation row gets a different split name.", "26 still falls between 21 inclusive and 40 exclusive."],
    ["The decisions fingerprint changes because the validation boundary changed.", "The decisions contain ticket IDs and cutoffs. The boundary is a separate setting."]
  ], "Both runs assign train, validation, test, test. A setting can change even when the chosen dataset rows stay the same.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  manifest("run-log", choice("A reviewer needs a timestamp for every execution and a byte-identical dataset bundle for unchanged inputs and software. Which change supports both?", 3, [
    ["Add the current timestamp to each feature row.", "The output content would change on each rerun."],
    ["Write the timestamp inside the manifest and exclude it only from the rows digest.", "The digest would match but the manifest in the bundle would differ."],
    ["Link a separate execution log with timestamps to the stable dataset fingerprint.", "Execution metadata can vary independently of released content."]
  ], "Record which release each run produced. Put volatile run facts outside the reproducible payload.", { scenarioType: "design" }));
  manifest("recover", choice("An audit team has all three collection digests and the code, but the input snapshots have expired. What can it establish using only those digests and the code?", 2, [
    ["Recover the two original input collections by reversing their digests.", "A fingerprint cannot reconstruct discarded data."],
    ["Check a subsequently recovered candidate collection against its recorded fingerprint using the agreed encoding.", "A candidate can be sorted, encoded and hashed again for comparison."],
    ["Determine which individual ticket caused a mismatch just from the differing digest characters.", "A collection fingerprint cannot identify a particular changed record."]
  ], "A credible rerun also needs the permitted source versions and the original settings and runtime. Explain any retention limit on reproducibility."));

  const gates = concept("pipeline-gates", "Validation gates and release decisions",
    "A request for decisions A, B and C produces rows A, A and C. A count of three conceals the loss of B. Compare each requested ticket and cutoff with the actual keys. Withhold the replacement, investigate the join and rerun the fixture.");
  gates("coverage", number("A pipeline requests one decision each for P, Q, R, S and T. A broken join returns output tickets P, R, P, T and R. How many requested tickets have no output row?", 2,
    "Only P, R and T appear. Q and S are missing, giving two omissions. Five output rows conceal them."));
  gates("failure", choice("A deployment first writes a new manifest to the live folder and then fails while generating the corresponding rows. How should a single local writer prevent this combination in future?", 2, [
    ["Replace the manifest first and write the rows in smaller batches.", "A failure can still expose evidence for rows that were never released."],
    ["Build and validate both parts together, write one temporary bundle on the same filesystem and replace the live file once.", "With atomic replacement a reader can observe a complete old or new bundle."],
    ["Check that a live manifest and a live rows file both exist after each run.", "An old rows file can exist alongside a new manifest."]
  ], "The publication unit must match what readers consume as one release. Test failure before the replacement and inspect the previous bundle.", { scenarioType: "design" }));
  gates("history", choice("The first snapshot for ticket M arrived a minute after its decision. The other tickets each have eligible histories. How should the current lesson job handle M?", 1, [
    ["Block the build and investigate the missing visible history.", "Every requested decision needs an eligible snapshot under this contract."],
    ["Silently drop M from all three engines.", "This hides a requested decision and may exclude slow deliveries systematically."],
    ["Use M's first recorded snapshot because it is the closest in time.", "The service could not have seen it at the cutoff."]
  ], "Verify each requested decision against the output. A policy for tickets with no history requires its own design and tests."));
  gates("agreement", truth("All three implementations accidentally filter by event time alone. A hand-checked fixture with a newer observation delivered after the cutoff can expose the common error even if all engines agree.", true,
    "An independently specified expected row can differ from every implementation.", "Agreement between implementations cannot catch every shared mistake.",
    "Give the ticket one visible snapshot and a second one with a later eligible event time but a delivery after the decision. The first must win with count one."));
  gates("replay", choice("The current dataset builder rejects duplicate event IDs. An upstream retry has repeated the same ID. Which actions are appropriate before rerunning the build? Select all that apply.", [2, 3], [
    ["Assign a new event ID to every repetition.", "The duplicated observation would improperly increase visible_count."],
    ["Compare the two payloads under the source contract.", "The same ID could signal an exact replay or a conflicting revision."],
    ["Reconcile an exact retry upstream and withhold a conflict pending resolution.", "This restores the one-event-per-key guarantee."],
    ["Take whichever copy appears last in the file.", "The export order carries no correction authority."]
  ], "Check delivery history before changing row identity or removing evidence.", { scenarioType: "design" }));
  gates("warning", choice("Under the lab contract every decision has visible history, all splits are populated and all three engines agree. Two chosen snapshots have unknown waits. Which response follows the release rule?", 3, [
    ["Reject every snapshot with an unknown wait.", "The feature contract explicitly permits missing waits."],
    ["Change each unknown to a zero-minute measurement.", "This fabricates an immediate reply."],
    ["Record two missing waits, preserve the markers and apply any stricter model requirements separately.", "This retains the raw evidence and documents the coverage."]
  ], "Separate the dataset's required fields from a later model's input needs."));
  gates("empty", choice("The scheduled build reports an empty test split after a partner changed its export schedule. What should the release owner do first?", 2, [
    ["Randomly move one earlier training row into test.", "A fabricated later sample would break the chronological evaluation."],
    ["Keep the last good release and check extraction coverage, units and cutoff boundaries against the intended period.", "A missing date range or a clock mismatch can explain the failed gate."],
    ["Move the test threshold each time until one row qualifies.", "A changing rule makes evaluations depend on the observed batch."]
  ], "A failed gate identifies an investigation. Recover the intended input before publishing a replacement.", { scenarioType: "design", difficulty: "professional" }));
  gates("concurrency", choice("Two scheduled writers build different versions and atomically replace the same destination. The older run finishes last. Which risk remains even when both files are well formed?", 1, [
    ["The older result can overwrite a newer release.", "Atomic replacement has no knowledge of source recency."],
    ["The final file must combine half of each bundle.", "The local atomic operation presents a complete file."],
    ["Identical schemas force both datasets to have the same contents.", "The batches can differ within a single schema."]
  ], "Coordinate writers and check release ordering. Atomic visibility alone cannot enforce freshness.", { scenarioType: "design", difficulty: "professional" }));
}
