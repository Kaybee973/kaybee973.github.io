export function addItems({ concept, choice, truth, number }) {
  const grain = concept("contract-grain", "Grain and identity",
    "A1 and A2 describe request X. B1 describes Y. Counting all three event keys answers how many observations were recorded. Counting the two request keys answers how many tickets were represented.");
  grain("tickets", number("A feed reports one row per observation. Unique event IDs map to ticket IDs ['A', 'A', 'B', 'A', 'C', 'B']. How many distinct tickets does this represent?", 3,
    "Keep the first appearance of A, B and C. The remaining observations repeat those tickets."));
  grain("merge", choice("Two independent exporters both issue event '42'. Each guarantees that its IDs never repeat locally. Which key preserves their distinct observations across reruns?", 2, [
    ["The event ID alone", "This would merge both occurrences of 42."],
    ["The stable exporter ID paired with its event ID", "The pair names the source scope and the event in it."],
    ["The row number after sorting by delivery time", "Different arrival order or a late row can change that number."]
  ], "Test that a repeated export from one producer maps to the same key while a different producer's event remains independent.", { scenarioType: "design" }));
  grain("lexical", truth("An export guarantees exactly four decimal digits per ID. Reading 0003 as an integer and writing it back as ordinary unpadded decimal text preserves its contractual spelling.", false,
    "Unpadded output drops the leading zeroes.", "The output would be 3.", "Keep identifiers in the original text representation. Numeric equality cannot verify that formatting survived."));
  grain("queue", choice("A chart labelled ‘unique tickets per queue’ counts every snapshot. One ticket moves from billing to access. Which decisions must the team make before correcting the query? Select all that apply.", [1, 3], [
    ["Which time or period the chart describes", "That determines which observations are eligible."],
    ["Whether to replace queue names with consecutive row numbers", "Changing labels cannot resolve membership."],
    ["Whether the question concerns current membership or every queue visited", "A moved ticket can contribute once overall or once to each queue."]
  ], "Define the reporting unit and membership rule. Then select the eligible records before counting distinct tickets.", { scenarioType: "design" }));
  grain("collision", choice("An event ID repeats in a single delivery with a different queue. The contract promises unique event IDs. What is the first defensible action?", 1, [
    ["Reject the delivery and identify the conflict for the producer.", "The file violates its declared uniqueness rule."],
    ["Keep the last line as a correction.", "Line order has no declared correction meaning."],
    ["Combine both queue strings.", "The resulting value is outside the queue vocabulary."]
  ], "The producer must distinguish corrections from conflicting reuse of an identifier.", { scenarioType: "troubleshooting" }));
  grain("density", { ...number("A file has 17 observations for 6 tickets. Keeping one latest observation per ticket removes how many rows from the current view?", 11,
    "The view keeps 6 rows. Subtract 6 from the original 17 to get 11 earlier observations."), difficulty: "intermediate" });
  grain("case", number("The producer treats IDs as case-sensitive ASCII text. A sequence contains B, b, 01, 1, 01, B. How many distinct IDs should survive an identity count?", 4,
    "B and b are distinct. So are 01 and 1. The last two repeat earlier spellings, leaving four."));

  const missing = concept("contract-missing", "Nullable values and denominators",
    "For [None, 0, 8] the known sum is 8 and two observations contribute. The mean is 8 ÷ 2 = 4. Unknown time remains separate from immediate service.");
  missing("count", number("A queue records measured waits [None, 0, 0, 5, None, 3]. What denominator belongs in the mean of known durations?", 4,
    "Two zeroes, 5 and 3 are known. The two missing values do not enter the denominator."));
  missing("loss", choice("An importer must distinguish an omitted wait key from an explicit null. Which changes preserve that distinction? Select all that apply.", [2, 3], [
    ["Replace row.get('wait_minutes') with row.get('wait_minutes') or 0.", "The replacement also folds the null into zero."],
    ["Test membership before reading the value.", "An absent key can now trigger a separate response."],
    ["Use a unique object as the default for get and compare by identity.", "No JSON input can contain that same Python object."]
  ], "The schema check needs evidence of field presence as well as its value.", { scenarioType: "design" }));
  missing("zero", truth("With an ordinary Python list of validated waits, filtering with if wait is safe for measuring how many immediate replies occurred.", false,
    "Every valid zero would disappear.", "Zero evaluates to false even though it is measured.", "Retain values that are not None and count the zeroes explicitly."));
  missing("empty", choice("A service has 20 observations and every duration is unknown. Which report accurately describes the mean of the measured waits?", 3, [
    ["0 minutes from 20 observations", "This treats all waits as observed zeroes."],
    ["20 minutes from one observation", "Record count supplies no duration."],
    ["Unavailable, with zero measured durations out of 20", "There is no valid denominator for the mean."]
  ], "Report coverage separately from the estimate. Dividing by zero is undefined."));
  missing("bias", { ...number("Among [0, 6, 12, None], a bug replaces the missing value with 0. By how many seconds does it reduce the mean of the known waits? Each original number is in minutes.", 90,
    "The known mean is (0 + 6 + 12) ÷ 3 = 6. The bug gives 18 ÷ 4 = 4.5. The decrease of 1.5 minutes is 1.5 × 60 = 90 seconds.", "Enter whole seconds"), difficulty: "advanced" });
  missing("meaning", choice("A late producer update can leave the wait unknown after someone has replied. Which dashboard label is justified for a count of unknown values?", 2, [
    ["Customers still waiting", "Some replies have yet to be reported."],
    ["Observations with unconfirmed wait", "This only asserts what is recorded."],
    ["Tickets with zero-minute replies", "An unknown duration supplies no zero measurement."]
  ], "Choose wording that stays true under a delay in recording actual replies."));
  missing("type", choice("The Python JSON decoder reads a wait. The lab accepts None or a nonnegative value of exact type int. Which inputs must fail validation? Select all that apply.", [1, 4], [
    ["false", "It becomes a Boolean in Python."], ["0", "An immediate reply is valid."],
    ["null", "Here it denotes an unknown wait."], ["2.0", "This number is decoded by Python as a float."]
  ], "After handling None, require an exact integer type and check its range."));

  const version = concept("contract-version", "Schema evolution and exact conversions",
    "For 181 seconds, three whole minutes consume 180 seconds. One second remains, so the whole-minute reader must reject or explicitly negotiate a precision change.");
  version("minutes", number("A v1 file supplies 540 seconds. What whole-minute value should the v2 converter write?", 9,
    "Divide 540 seconds by 60 seconds per minute. Nine groups use all 540 seconds.", "Enter whole minutes"));
  version("rollout", choice("A producer proposes adding an optional region field. Existing clients compare each key set to an exact list. Which rollout protects old deliveries and new readers?", 2, [
    ["Add it today because the field is optional.", "An unknown name breaks strict clients even when its value is missing."],
    ["Test both shapes in a version-aware reader, deploy it first, and retain replay support.", "Consumers can recognise both shapes before the producer switches."],
    ["Make old files use the new version label without inspecting them.", "Relabelling does not add a decoder."]
  ], "Compatibility depends on actual reader behaviour and the ability to reprocess stored deliveries.", { scenarioType: "design" }));
  version("wrong", truth("A producer changes elapsed minutes to seconds without renaming the field. A two-minute wait can pass the old integer check and appear as 120 minutes in a report.", true,
    "The type admits both representations.", "The old reader interprets the integer as a count of minutes.", "The producer writes 2 × 60 = 120 seconds. Add a unit-specific test fixture."));
  version("ambiguous", choice("An unversioned row contains duration=60. Earlier producers wrote seconds and later producers wrote minutes. Which action is justified before including it in a minute report?", 3, [
    ["Use 1 because 60 divides exactly by 60.", "Sixty minutes is equally representable."],
    ["Use 60 because the value is already integral.", "The same digits could represent seconds."],
    ["Obtain the producer's unit or reject the ambiguous delivery.", "The supplied value alone cannot disambiguate the two versions."]
  ], "Recover the unit from reliable source metadata before conversion."));
  version("bounds", choice("The destination is a signed 64-bit integer. The input passes Python's exact integer check but equals 2 raised to the power 63. What should happen under the lab contract?", 1, [
    ["Reject it before writing.", "It exceeds the maximum by one."],
    ["Accept it because Python holds the value.", "The destination has a smaller range."],
    ["Change it to the largest allowed value silently.", "That would alter the observed measurement."]
  ], "The maximum is 2 raised to 63 minus 1. Check the receiving representation as well as the source.", { scenarioType: "troubleshooting" }));
  version("valid", { ...number("A v1 batch supplies [0, 30, 60, 119, 180, 240] seconds. Consider each independently. How many fit the exact whole-minute contract?", 4,
    "0, 60, 180 and 240 leave zero remainder on division by 60. The two remaining inputs leave 30 and 59 seconds."), difficulty: "intermediate" });
  version("mutation", choice("The migration edits its input dictionaries in place. A comparison job now reports no differences between raw and migrated rows. Which two checks test the comparison itself? Select all that apply.", [1, 2], [
    ["Keep an independent snapshot of the input before conversion.", "This gives an unchanged source for comparison."],
    ["Assert that the old duration name and raw value are still present in the source.", "This catches in-place edits."],
    ["Store another reference to the same input list.", "Both names can observe the same mutation."]
  ], "Verify both the converted result and preservation of the original evidence.", { scenarioType: "design" }));

  const format = concept("contract-format", "Representations and column projection",
    "Two groups with three flat fields contain six column chunks. Selecting one field across both groups requests two chunks, plus metadata. Chunk counts alone do not determine bytes transferred.");
  format("width", { ...number("How many cells will Python's default CSV reader return for this record?", 6,
    "The five populated fields are followed by one empty field. The final comma separates it from 7."), code: 'E9,"001",access,4,7,' });
  format("nulls", choice("An initial Parquet file contains only unknown waits. Later files must contain signed integer waits. What is the most direct way to keep the intended type in the first file?", 3, [
    ["Fill every blank with zero.", "This invents immediate replies."],
    ["Rely on automatic type detection from nulls.", "The values supply no evidence for the intended integer type."],
    ["Declare a nullable integer column and check the recovered schema.", "The type and null status survive independently."]
  ], "A missing first measurement should not define the storage type for the dataset.", { scenarioType: "design" }));
  format("json", choice("An object contains two wait_minutes names with different values. The default decoder returned just the last one. Where should a duplicate check run?", 1, [
    ["On the sequence of name-value pairs supplied by the decoder", "Both names are still visible there."],
    ["On keys of the already constructed dictionary", "The first occurrence is gone."],
    ["After sorting the final dictionary", "Ordering cannot recover discarded evidence."]
  ], "Reject the repetition before pairs collapse to unique dictionary keys."));
  format("speed", truth("Reading two of ten Parquet columns guarantees exactly one fifth of the elapsed time required for all ten.", false,
    "The claim assumes identical costs and no fixed overhead.", "Column sizes, compression and metadata also affect the work.", "Measure equivalent reads on the target data and machine."));
  format("review", choice("A CSV export has the same number of fields on every row as yesterday, but the producer swapped the two clock columns. Which check catches the change before positional conversion?", 2, [
    ["Count the fields.", "A swap leaves the count unchanged."],
    ["Compare the ordered header against the expected sequence.", "It checks each name in its expected slot."],
    ["Compare unordered sets of header names.", "Both sets contain the same names."]
  ], "Position matters when the reader maps each position to a fixed field."));
  format("roundtrip", choice("A conversion swaps the waits of two tickets in one queue. Which checks can expose the swap if the waits differ? Select all that apply.", [2, 3], [
    ["Compare the queue sum.", "The sum is invariant to a swap."],
    ["Compare each wait by its unique event ID.", "Both changed associations are visible."],
    ["Compare full records after ordering both exports by event ID.", "Corresponding records disagree."]
  ], "Aggregate agreement is necessary for many conversions and insufficient to establish correct associations.", { scenarioType: "design" }));
  for (const [rows, size, fields] of [[21, 10, 2], [30, 10, 3], [7, 8, 4], [13, 4, 2]]) {
    const groups = Math.ceil(rows / size);
    format("chunks-" + rows, { ...number(
      "A flat Parquet file has " + rows + " rows packed in order into groups of up to " + size + " rows. Only the last group may be short. A reader selects " + fields + " columns from every group. How many logical column chunks does it request?",
      groups * fields, "The rows fill " + groups + " groups including any short final group. Each contributes " + fields + " chunks. Multiply " + groups + " × " + fields + " = " + groups * fields + "."),
      difficulty: "intermediate" });
  }

  const time = concept("contract-clocks", "Provenance and availability",
    "An observation at minute 7 reaches the reporting tool at minute 12. A cutoff at 10 excludes it even if a later export records 7 as the event time. Preserve the original bytes, version, clock origin and transformation revision.");
  time("delay", number("An observation happens at minute 16 and becomes available at minute 23. How many minutes of delivery delay does it have?", 7,
    "Subtract the event minute from the availability minute. The difference is 23 − 16 = 7 minutes.", "Enter whole minutes"));
  time("latest", choice("One ticket has observations at event minutes 1 and 5, available at 2 and 9 respectively. A run for minute 6 picks the latest event, then drops it for lateness. What correction preserves the ticket?", 1, [
    ["Filter for visibility at 6 before choosing the latest event.", "This leaves the first observation eligible."],
    ["Set the second availability to 5.", "This fabricates earlier access."],
    ["Keep the later event regardless of delivery.", "That uses information the run could not yet see."]
  ], "Filter first. Among rows visible at minute 6 the only candidate is the first one.", { scenarioType: "design" }));
  time("same", truth("Two CSV exports can have different file digests even when every decoded field agrees.", true,
    "The byte difference could be limited to line endings.", "The digest includes bytes used to separate records.", "Check the decoded rows as well as the byte-level fingerprint."));
  time("inclusive", { ...number("Each pair is (event minute, available minute). For [(1, 6), (5, 5), (3, 7), (6, 6), (7, 7)], how many observations are visible through minute 6 inclusive?", 3,
    "Both clocks are at most 6 in (1, 6), (5, 5) and (6, 6). The other two observations arrive at 7."), difficulty: "intermediate" });
  time("lineage", choice("A source overwrites daily.csv every night. What do you need to rerun last week's transformation from the same bytes? Select all that apply.", [1, 3], [
    ["An approved retained copy or a retrievable immutable version", "This supplies the input bytes."],
    ["Only the digest and the current filename", "A digest cannot reconstruct the original file."],
    ["The original schema, time definition and transformation revision", "This identifies how those bytes were interpreted."]
  ], "Pair retained input with its decoding and computation rules. Use its digest to check retrieval.", { scenarioType: "design" }));
  time("backfill", choice("An export silently fills in a resolution on a record created yesterday. Historical training now uses that resolution for yesterday's initial decision. What change addresses the cause?", 2, [
    ["Shuffle the training rows.", "Row order leaves the future value intact."],
    ["Preserve the prior state and record when the new field became available.", "This supports selection of a genuinely visible value."],
    ["Convert the record to Parquet.", "A different representation does not correct timing."]
  ], "An observation's creation time cannot certify a value added later.", { scenarioType: "design", difficulty: "professional" }));
  time("origin", choice("Two logs use minute 0 for different starting dates. What must happen before comparing their integer clocks?", 3, [
    ["Sort the raw integers.", "The offsets have different origins."],
    ["Multiply both values by 60.", "Changing units keeps the origin mismatch."],
    ["Resolve both origins and offsets to a common timeline.", "This makes their chronological relationship meaningful."]
  ], "An elapsed minute is meaningful only with a shared reference point."));
}
