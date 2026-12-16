export function addItems({ concept, choice, number, truth }) {
  const profile = concept("quality-profile", "Coverage, missingness and misleading comparisons",
    "From [0, None, 6, 3, None], count three measured waits and two unknowns. Coverage is 3 ÷ 5 × 100 = 60%. The measured mean is (0 + 6 + 3) ÷ 3 = 3 minutes. Investigate the two gaps before generalising.");
  profile("known", number("At close of shift the latest visible waits are [None, 0, 0, 7, None, 5]. How many tickets contribute to the measured mean?", 4,
    "Two immediate replies and two positive waits contribute. Exclude the two unknowns to get 6 − 2 = 4 measurements."));
  profile("empty", choice("No ticket is visible for billing yet. How should the dashboard describe its coverage?", 2, [
    ["0% measured", "Zero percent would describe an existing population with nothing measured."],
    ["No tickets, rate undefined", "There are zero measurements and zero tickets, so division has no defined result."],
    ["100% measured", "No known gaps does not give a valid denominator."]
  ], "Show the population size alongside the rate. Distinguish an empty queue from one where every wait is missing.", { difficulty: "beginner" }));
  profile("truthiness", { ...number("By how many tickets does this Python counter overstate the number of missing waits?", 3,
    "The test counts None twice and 0 three times, returning 5. Only the two None values are missing, so the excess is 5 − 2 = 3. Use w is None."),
    difficulty: "intermediate", scenarioType: "debugging",
    code: "waits = [0, 1, None, 0, None, 8, 0]\nmissing = sum(1 for w in waits if not w)" });
  profile("points", { ...number("At noon, 6 of 20 tickets lack measurements. At the next review, 2 of those same 20 still lack measurements. By how many percentage points did the missing rate fall?", 20,
    "At noon the rate is 6 ÷ 20 × 100 = 30%. Later it is 2 ÷ 20 × 100 = 10%. Subtract the rates to get 30 − 10 = 20 percentage points.", "Enter the decrease in whole percentage points"),
    difficulty: "intermediate" });
  profile("reversal", choice("Queue A has measured waits 2 and 4 with one wait missing. Queue B has measured waits 5, 6 and 7 with none missing. Which eventual waits in A would make its complete mean strictly higher than B’s? Select all that apply.", [3, 4], [
    ["9 minutes", "The mean becomes (6 + 9) ÷ 3 = 5 minutes."],
    ["12 minutes", "The resulting 18 ÷ 3 = 6 minutes ties B."],
    ["15 minutes", "The resulting 21 ÷ 3 = 7 minutes exceeds B."],
    ["18 minutes", "The resulting 24 ÷ 3 = 8 minutes exceeds B."]
  ], "B averages (5 + 6 + 7) ÷ 3 = 6. A needs a total above 18 for three tickets. With 6 recorded minutes, the remaining wait must exceed 12.", { difficulty: "advanced", scenarioType: "calculation" }));
  profile("stall", { ...truth("A tracker records a duration only when a reply arrives. A slow incident could lower the measured mean at noon even while some unresolved customers have already waited longer than anyone yesterday.", true,
    "The longest ongoing waits can be absent from the measured group.", "The mean describes only the tickets with recorded replies.",
    "Yesterday two waits of 8 averaged 8. Today a completed wait of 1 and an ongoing wait of 20 yield a measured mean of 1 at noon. Report the unresolved population too."), difficulty: "advanced" });
  profile("shift", choice("After a migration, overall coverage holds at 96%. One small queue uses the new exporter. Which checks directly investigate a failure specific to that exporter? Select all that apply.", [1, 3], [
    ["Compare measured and total counts by queue and exporter version on similar shifts.", "This can locate gaps hidden by a busier queue."],
    ["Compare the overall averages of positive waits only.", "This excludes both missing observations and immediate replies, obscuring coverage."],
    ["For a sample of missing waits, check whether a first reply had already been recorded upstream by the cutoff.", "This helps distinguish delivery failures from genuinely pending work."],
    ["Set missing values to zero before profiling each version.", "This erases the signal under investigation."]
  ], "An unchanged overall rate can hide offsetting changes across queues. Separate the groups and trace missing values back to the source at the same time boundary.", { difficulty: "professional", scenarioType: "troubleshooting" }));
  profile("tail", choice("A measured wait of 1,440 minutes passes the contract. A release manager wants to drop it because it dominates the daily average. What evidence should guide the decision?", 3, [
    ["Remove the maximum on every run to keep comparisons stable.", "That would suppress real service failures even on a healthy feed."],
    ["Keep it without investigation because it is an integer.", "A unit mistake can still give a valid integer."],
    ["Check the source timestamps, units and ticket history, then document any correction.", "These checks can distinguish a day-long delay from a conversion error."]
  ], "A day has 24 × 60 = 1,440 minutes. If the source actually meant 1,440 seconds, the wait would be 24 minutes. Establish the unit before acting.", { difficulty: "professional", scenarioType: "decision" }));
  for (const [label, a, measuredA, b, measuredB] of [
    ["early", 15, 12, 5, 1], ["late", 30, 27, 10, 3], ["weekend", 8, 2, 12, 9]
  ]) {
    const known = measuredA + measuredB;
    const total = a + b;
    const percent = 100 * known / total;
    profile(`pooled-${label}`, { ...number(`On the ${label} shift, access has ${a} tickets with ${measuredA} waits measured. Billing has ${b} other tickets with ${measuredB} ${measuredB === 1 ? "wait" : "waits"} measured. What percentage of tickets across both queues has a measured wait?`, percent,
      `Count ${measuredA} + ${measuredB} = ${known} measurements for ${a} + ${b} = ${total} tickets. Coverage is ${known} ÷ ${total} × 100 = ${percent}%. Averaging the two queue rates equally would ignore their different sizes.`, "Enter a whole percentage without the % sign"),
      difficulty: "intermediate" });
  }

  const quarantine = concept("quality-quarantine", "Reconciling the delivery and holding conflicts",
    "Six positions include three exact copies of E, one valid F and two malformed rows. Accept E and F once each. Account for 2 accepted + 2 repeats + 2 held = 6 positions. Withhold the lead’s view pending resolution.");
  quarantine("balance", number("An internal audit covers 43 input positions. It accepts 31 distinct events and holds 5 positions for review. How many positions must be exact repeats if all positions reconcile?", 7,
    "The accepted and held positions total 31 + 5 = 36. The remaining 43 − 36 = 7 are extra copies."));
  quarantine("null", choice("A complete, otherwise valid version 2 observation has a new event ID and an explicit null wait. How does screen classify it?", 1, [
    ["Accept it as an observation.", "The contract permits a missing measurement expressed as null."],
    ["Hold it for a missing field.", "The field is present."],
    ["Treat it as a replay of the last null wait.", "A shared wait value says nothing about event identity."]
  ], "Count the row in the history. If selected, it contributes to the ticket count and the missing count.", { difficulty: "beginner" }));
  quarantine("bool", choice("Position 1 carries integer wait 0. Position 2 has the same event ID and identical fields except that its wait is the Boolean False. Which classification follows the lesson’s screen function?", 2, [
    ["One accepted and one exact repeat", "Python equality would hide the type error if used before validation."],
    ["One accepted and one schema failure", "The Boolean fails the integer rule before grouping."],
    ["Two held for a conflicting event", "Only valid rows participate in conflict detection."]
  ], "The exact type check excludes False even though False == 0. Position 1 remains the only valid observation for this ID.", { scenarioType: "debugging" }));
  quarantine("late", truth("A validated observation arrives after the decision cutoff. The audit can retain it in accepted history and still omit it from the historical profile.", true,
    "A valid delivery may only become eligible for a later decision.", "Eligibility for a particular cutoff is separate from schema validity.",
    "For example, an event at minute 7 available at 11 belongs in the history. At cutoff 9 it is still unavailable."));
  quarantine("conflict", { ...number("Read (event ID, wait) pairs in delivery order. Every row passes schema checks and other fields match within each ID. Under screen, how many positions end up in quarantine?", 5,
    "A has two matching copies followed by a different wait, so hold all 3. B has two matching copies, so accept one and count one repeat. C has two different waits, so hold both. D is unique. Total held is 3 + 2 = 5."),
    scenarioType: "code", difficulty: "advanced", code: "A 3\nB 0\nA 3\nC 2\nB 0\nC 8\nD 4\nA 7" });
  quarantine("premature", choice("A rewrite streams a group’s first valid observation directly into the published report. A later valid row with that ID conflicts. Which change implements the file-wide conflict rule?", 3, [
    ["Accept the last row as a correction.", "Delivery order provides no authority to overwrite the event."],
    ["Hold the later row and keep the published value.", "The first value belongs to the same disputed group."],
    ["Stage the group with its positions until the file is complete, then classify before publication.", "The final decision can account for every member of a disputed group."]
  ], "A conflicting final row can change the status of every earlier copy. Keep the group provisional until the delivery boundary is known.", { scenarioType: "design" }));
  quarantine("diagnostic", choice("A rejected row includes an unexpected contact field. Which pieces belong in the restricted triage index if its purpose is to locate and classify this failure with minimal duplication? Select all that apply.", [1, 2, 4], [
    ["Fixed delivery version", "Position numbers can be reused across deliveries."],
    ["Original input position", "This identifies the row within that version."],
    ["A complete copy of the rejected payload", "A controlled locator allows authorised investigation without duplicating the unexpected data."],
    ["Schema failure code", "The code distinguishes a shape problem from a valid event conflict."]
  ], "Store enough to find the failure in the approved source. Govern access to that source separately from access to the index.", { difficulty: "professional", scenarioType: "design" }));
  quarantine("clearance", choice("Two rows remain in quarantine. The Python and SQL profiles agree for accepted rows. The lead needs a report today under the lesson’s release policy. Which response respects the gate?", 2, [
    ["Publish immediately because both profiles agree.", "Both calculations can omit the same unresolved tickets."],
    ["Keep the diagnostic restricted, obtain a reviewed replacement from the producer and rerun the checks.", "This addresses the held positions and records a fresh result for the new version."],
    ["Clear the hold list manually and keep the old version ID.", "This misrepresents what happened to the rejected positions."]
  ], "Agreement checks the calculation on accepted events. Release also requires a cleared delivery and a nonempty visible population.", { difficulty: "professional", scenarioType: "decision" }));

  const lineage = concept("quality-lineage", "Following a result back through versions and digests",
    "Run the same code twice on the same delivery, varying the cutoff from 4 to 5. If a ticket first appears at 5, delivery and accepted digests stay equal while selection and counts change. Record both cutoffs.");
  lineage("schema", choice("Two exports both declare contract version 2. One includes a corrected duration. What additional identifier lets an analyst request the exact earlier collection?", 3, [
    ["The field name wait_minutes", "Both exports use the same field."],
    ["The current queue name", "Many collections can describe the same queue."],
    ["A dataset version tied to the earlier fixed content", "This can identify the earlier collection even under an unchanged schema."]
  ], "The contract explains how to interpret a row. A dataset version identifies which rows a particular run used.", { difficulty: "beginner" }));
  lineage("impact", { ...number("The only dependencies are listed below. Each line goes from an input to a result. If delivery D changes, how many distinct downstream results need review, counting both direct and indirect dependencies?", 4,
    "D feeds S and R directly. S feeds P and Q. R also feeds Q, which is already counted. Review S, R, P and Q once each. X depends only on U."),
    code: "D → S\nD → R\nS → P\nS → Q\nR → Q\nU → X" });
  lineage("spacing", truth("A producer adds indentation to a JSON file. The decoded list and all its values stay identical. The lesson’s delivery fingerprint of decoded rows can stay unchanged.", true,
    "The code serialises decoded values with fixed separators.", "The original spacing is no longer present in the decoded rows.",
    "Keep a separate digest of the original bytes if preserving exact file formatting matters."));
  lineage("order", choice("Two distinct valid observations trade places in a file, with no other changes. The job sorts accepted rows by event ID before hashing. Which pair of results should you expect, assuming no digest collisions?", 2, [
    ["Both fingerprints stay the same.", "The delivery fingerprint preserves the positions."],
    ["The delivery fingerprint changes and the accepted fingerprint stays the same.", "Sorting accepted observations restores a common order."],
    ["Both fingerprints change.", "The accepted sequence after sorting is identical."]
  ], "Moving B ahead of A changes the ordered delivery. Sorting both accepted collections by ID restores A followed by B."));
  lineage("trace", { ...number("One selected ticket changes from a recorded 4 minutes to a recorded 9 in a new delivery. All IDs, other fields, parameters and code stay fixed. The event appears once and passes screening in both runs. Of the four fingerprints for delivery, accepted events, selected events and queue counts, how many change? Assume no collisions.", 3,
    "The value changes in the delivery, accepted and selected sequences. The queue still has one measured wait for that ticket. Three fingerprints change while the counts stay fixed."),
    difficulty: "advanced" });
  lineage("difference", choice("A rerun gives the same accepted-event digest but a different selected-event digest. Both runs sorted accepted events by ID. Which differences could explain this under the lesson’s selection rules? Select all that apply.", [1, 3], [
    ["A later cutoff admitted a previously hidden update.", "The same history can support several decisions."],
    ["A new exact copy was added, leaving accepted rows and all selection settings unchanged.", "An extra delivery copy cannot change the winning observation after screening."],
    ["A change in the ranking code reversed a tie-break between eligible events.", "This can change which event wins for a ticket."],
    ["Someone reformatted a chart after the selected rows were saved.", "Chart formatting cannot change the earlier selection."]
  ], "Inspect the cutoff and the code between accepted history and the selected rows. Changes restricted to input duplication or later presentation cannot explain this difference.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  lineage("rebuild", choice("An authorised auditor has a queue-count digest and a contract version. Which additions together allow a reconstruction of this deterministic job and a comparison with the recorded result? Select all that apply.", [1, 2, 4], [
    ["A retrievable, verified copy of the exact input version", "This supplies the observations."],
    ["The runnable job and contract code revisions with their software environment", "These restore the transformations and their implementation."],
    ["A copy of today’s dashboard using its current settings", "A later presentation cannot supply the original rows or rules."],
    ["The original time origin, cutoff and other run parameters", "These identify the historical boundary used to select inputs."]
  ], "Rebuild from the controlled input with the recorded code and settings. Compare the new digest with the retained one. A digest alone cannot supply the input.", { difficulty: "professional", scenarioType: "design" }));
  lineage("membership", choice("A report must contain exactly the same selected tickets after a refactor. Queue totals, measured counts and missing counts already match. What additional test detects a one-for-one substitution within a queue?", 1, [
    ["Compare the ordered lists of selected ticket IDs after sorting by ticket ID.", "A replacement changes the membership even if every queue count agrees."],
    ["Check that known plus missing equals total for every queue.", "A replacement with the same missingness preserves that identity."],
    ["Compare only the total number of distinct selected IDs.", "A lost ID and a new ID can cancel in the count."]
  ], "Replacing ticket A by ticket B in the same queue with the same measurement status can preserve every summary. Check identity at the grain the requirement specifies.", { difficulty: "professional", scenarioType: "troubleshooting" }));

  const cutoff = concept("quality-cutoff", "Testing historical visibility and avoiding leakage",
    "At minute 11, a correction that occurred at 9 but first arrived at 12 is invisible. Use the latest eligible earlier event. Changing only the correction’s wait must leave the minute 11 result intact.");
  cutoff("visible", number("Three different tickets each have one observation. Their (event minute, available minute) pairs are (1, 9), (5, 7), (8, 8). How many are visible at minute 8?", 2,
    "The first is unavailable until 9. The second passes both checks. The third equals the cutoff and is included. Two tickets qualify."));
  cutoff("purpose", choice("A correction arrived in the afternoon after a morning routing decision. Which analysis may legitimately use the correction for that ticket?", 2, [
    ["Reconstructing the morning inputs to the router", "The correction was unavailable that morning."],
    ["A retrospective service report explicitly incorporating afternoon corrections", "This report uses the later information boundary."],
    ["Evaluating a morning prediction with the correction as a morning feature", "That would supply information the live system could not yet observe."]
  ], "State the purpose and cutoff together. A valid retrospective update can leak future information into a replay.", { difficulty: "beginner" }));
  cutoff("rank", choice("A ticket has two observations with (event, available) pairs (2, 4) and (7, 14). This code returns no observation at cutoff 10. How should it change?", 1, [
    ["Filter eligible rows first and choose the latest among those, handling an empty group.", "The first observation is eligible and survives."],
    ["Keep the code and replace <= with <.", "The winning row is still unavailable."],
    ["Remove the availability condition.", "The later event would be used four minutes before it was observable."]
  ], "Ranking first lets an ineligible event displace a valid one. Check both clocks before selecting the winner.", {
    scenarioType: "debugging", code: "winner = max(rows, key=lambda r: r['event_minute'])\nresult = winner if winner['available_minute'] <= 10 else None"
  }));
  cutoff("decrease", { ...number("At cutoff 15, 5 of 8 visible tickets have no measured wait. Three of those five receive measured updates that first become available at 16. No other observations change and no tickets are added. What percentage of visible tickets is missing a wait at cutoff 16?", 25,
    "Three of the five gaps close. Two of the original eight tickets remain unmeasured. Divide 2 by 8 and multiply by 100 to get 25%.", "Enter a whole percentage without the % sign"),
    difficulty: "intermediate" });
  cutoff("transfer", { ...number("The rows are (ticket, queue, event minute, available minute, wait). At cutoff 9, how many billing tickets contribute to the measured wait count after choosing the latest visible observation for each ticket?", 1,
    "A has transferred to access by 9. B’s update is still hidden, so B has no recorded duration. C’s immediate reply counts. D first appears at 10. Only C contributes."),
    code: "A billing 2  2  5\nA access  5  9  5\nB billing 3  3  None\nB billing 7 10  2\nC billing 8  9  0\nD billing 9 10  3",
    difficulty: "advanced", scenarioType: "calculation" });
  cutoff("directory", { ...truth("A pipeline filters both ticket clocks before ranking. It attaches an owner from the latest directory, which overwrote last week’s assignments. Filtering ticket clocks alone guarantees a correct replay of last week’s owner features.", false,
    "The directory introduces another time-dependent value.", "An owner assigned today may appear in last week’s replay.",
    "Keep the assignment history and its availability times. Apply the same decision boundary to each source."), difficulty: "advanced" });
  cutoff("future", choice("A test changes a valid future correction from a 3-minute to an 11-minute wait. It is the sole update after the decision, and it wins at a later cutoff. Which assertions check that the change is invisible early and observable later? Select all that apply.", [2, 3], [
    ["Both runs have the same delivery fingerprint.", "The input changed, so its fingerprint should reflect that change."],
    ["At the decision cutoff, selected rows are identical across runs.", "This checks that the future value stayed out of the earlier result."],
    ["At the later cutoff, the selected wait changes from 3 to 11.", "This positive check proves the altered field can reach selection."],
    ["At the later cutoff, the measured counts differ.", "Both values are measured. Their change need not affect counts."]
  ], "Test both sides of the availability boundary. Comparing counts alone could miss a wrong selected value.", { difficulty: "professional", scenarioType: "design" }));
  cutoff("overwritten", choice("A source overwrote a ticket’s historical wait with a correction and retained only the original event time. No original observation, correction time or alternate history survives. How should an evaluation team handle a proposed replay before that correction?", 3, [
    ["Use the corrected wait because the event time is early.", "That clock cannot show when the new value became visible."],
    ["Assign the correction to the first minute after the replay cutoff.", "An invented timestamp cannot restore the original value."],
    ["Document that exact reconstruction is unavailable and limit the analysis to supported data.", "The evidence needed to recover the old value is absent."]
  ], "Preserve versioned history and availability times for future runs. Explain any exclusions and the resulting limits on evaluation.", { difficulty: "professional", scenarioType: "decision" }));

  const scope = concept("quality-scope", "Release conditions, minimal views and expiry",
    "A cleared report with visible tickets issued at minute 17 is available to the authorised shift lead through minute 46. At 17 + 30 = 47 the view expires. Check downloaded copies separately under the retention policy.");
  scope("last", number("A cleared, nonempty report is issued at minute 38. The lead’s window includes the issue time and ends just before 30 minutes have elapsed. What is the last whole minute when an authorised shift lead may read it?", 67,
    "The first denied minute after issue is 38 + 30 = 68. The last permitted whole minute is 68 − 1 = 67.", "Enter a whole minute"));
  scope("fields", choice("A shift lead needs only coverage by queue for an approved cutoff. Which output matches the lesson’s lead_view?", 2, [
    ["Cutoff, ticket IDs and individual wait values", "This exposes observations the lead does not need."],
    ["Cutoff and each queue’s total, measured and missing counts", "The lead can calculate coverage from the approved fields."],
    ["Cutoff and counts plus rejected payloads", "Rejected payloads belong to a separate restricted investigation."]
  ], "Define the allowed fields explicitly so that a new source column cannot appear in the report by accident.", { difficulty: "beginner" }));
  scope("origin", choice("An authorised lead asks for a cleared, nonempty report at minute 55. Its data cutoff was minute 18 and it was issued at 35. What does the 30-minute access rule do?", 3, [
    ["Deny because 55 exceeds 18 + 30.", "The data cutoff governs which observations appear."],
    ["Deny because the report is about an earlier time.", "The policy allows historical reports."],
    ["Allow because 35 ≤ 55 < 65.", "The window runs from issue until just before minute 65."]
  ], "The report describes minute 18. Its access window starts later, at 35, and expires at 35 + 30 = 65."));
  scope("copies", truth("A team downloaded two copies before a link expired. A denied request to the link after expiry proves both downloaded copies were deleted.", false,
    "The failed request says nothing about previously saved files.", "Access expiry and copy removal require separate evidence.",
    "Track each approved copy, its owner and its expiry action. Verify the action for each copy when due."));
  scope("requests", { ...number("Each row is (role, now, held positions, visible tickets) for a separate report issued at minute 70. How many requests succeed under lead_view with a 30-minute window?", 2,
    "Minute 69 precedes issue. The cleared, nonempty reports at 70 and 99 pass. The steward lacks the required role. A hold at 81 and an empty population at 82 each block release. Minute 100 is the excluded endpoint."),
    code: "shift_lead  69  0  2\nshift_lead  70  0  2\nsteward     80  0  2\nshift_lead  81  1  2\nshift_lead  82  0  0\nshift_lead  99  0  1\nshift_lead 100  0  2",
    difficulty: "advanced", scenarioType: "code" });
  scope("single", choice("An authorised audience knows exactly which single ticket entered a small queue since the previous report. No other ticket changed. The measured count rose by one. What could the audience infer from the two views?", 1, [
    ["The new ticket has a measured wait.", "It is the only possible source of the extra measurement."],
    ["The exact number of minutes that ticket waited.", "A count does not give the duration."],
    ["Nothing about an individual ticket because the reports contain only aggregates.", "Knowledge of membership lets the audience isolate the difference."]
  ], "Review what recipients already know and what repeated releases reveal together. Combine or withhold small groups when needed.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  scope("trusted", choice("A prototype accepts the role and current minute from editable form fields. What should the production service do to enforce the same read policy? Select all that apply.", [1, 3, 4], [
    ["Obtain the caller’s permissions from a trusted service.", "The caller should not assign their own role."],
    ["Hide the button after expiry and leave the underlying export freely readable.", "The file would remain available outside the view."],
    ["Check scope and expiry on each read using trusted issue and current times.", "This enforces both boundaries even if a form is stale."],
    ["Restrict access to the source and generated files.", "Direct reads must respect the intended scope too."]
  ], "A policy function relies on the context it receives. Enforce the rule where the service controls access to the data.", { difficulty: "professional", scenarioType: "design" }));
  scope("retention", choice("A project’s approved retention period ends today. A researcher would like exact reruns next year. Which plan respects the approved expiry while explaining what can still be verified?", 2, [
    ["Keep one private copy indefinitely for reproducibility.", "A convenient copy still falls under the retention decision."],
    ["Verify the scheduled action for governed copies, retain only permitted evidence and record any limit on reruns.", "This accounts for derived files and makes the remaining evidence explicit."],
    ["Delete the inputs and promise full reconstruction from a retained digest.", "A fingerprint can compare a supplied copy, but it cannot reconstruct the removed rows."]
  ], "Name the owner of each copy and check the action taken at expiry, including the policy for backups and logs. Describe which results can still be compared or recomputed.", { difficulty: "professional", scenarioType: "decision" }));
}
