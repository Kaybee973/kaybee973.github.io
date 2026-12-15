export function addItems({ concept, choice, truth, number }) {
  const records = concept("frame-records", "Row identity and column selection",
    "A five-column file with six records becomes a (6, 4) frame after moving the ticket ID to the index. Use .loc['T2'] to retrieve that ID after sorting. The second position may now refer to a different ticket.");
  records("shape", number("A shift file has eight fields per record including a ticket key. After loading 40 records and moving the ticket key into the index with set_index('ticket'), how many data columns remain?", 7,
    "Moving the key removes one of eight data columns. Subtract 8 − 1 = 7. The 40 rows retain their labels."));
  records("leading-zero", choice("A CSV contains distinct IDs 007 and 7 and a valid queue code NA. Both IDs appear as 7 after import. How should the next import start?", 2, [
    ["Parse IDs numerically and convert them back to strings.", "After conversion both IDs have the same numeric value."],
    ["Read as strings with keep_default_na=False, then apply explicit field and key rules.", "Both the leading zeros and the literal code survive initial parsing."],
    ["Replace every missing cell with the text NA.", "This conflates missing measurements with a legitimate code and cannot restore IDs."]
  ], "Start from the raw file. Choose the interpretation of each column before destructive conversions.", { scenarioType: "debugging", difficulty: "advanced" }));
  records("sorted", choice("A table indexed by unique ticket IDs is sorted by descending wait. Which selection still retrieves ticket T2's wait regardless of its new position?", 1, [
    ["frame.loc['T2', 'wait']", "Both requested positions are identified by label."],
    ["frame.iloc[1, 0]", "This selects a position that can change after sorting."],
    ["frame['wait'].iloc[1]", "This always reads the second current row."]
  ], "Use a stable record ID when the business question refers to a specific ticket."));
  records("frame", choice("An importer must hand the next step a two-dimensional table containing only the wait column. Which selection keeps that shape?", 3, [
    ["frame['wait']", "This returns a Series when the column name is unique."],
    ["frame.loc['wait']", "This searches for a row label."],
    ["frame[['wait']]", "A list of column labels retains a DataFrame."]
  ], "A one-column table still has a row dimension and a column dimension."));
  records("duplicates", truth("The contract trims outer whitespace from IDs. Checking uniqueness only before trimming is sufficient even if 'T7' and ' T7 ' both occur.", false,
    "These spellings can pass raw uniqueness but collapse during trimming.", "The final key must be checked after normalisation.",
    "Both spellings become T7. Require a nonempty unique key under the same rules used by the report."));
  records("header", choice("A file promises a fixed five-field layout and one row per ticket. Which checks exercise the contract? Select all that apply.", [1, 3], [
    ["Require the ordered header and five fields in each parsed record.", "This detects shifted or shortened records."],
    ["Reject a queue whenever it appears twice.", "Several tickets may share a queue."],
    ["Reject empty and duplicate normalised ticket IDs.", "The ticket is the unique record key."]
  ], "Separate a grouping field from the identifier of an individual record."));
  records("position", { ...number("How many minutes does the positional lookup retrieve? The index stores ticket labels.", 12,
    "Position 0 is the first row labelled 2. Column position 0 is wait. The value there is 12."),
    code: "import pandas as pd\nf = pd.DataFrame({'wait': [12, 9, 5]}, index=[2, 0, 1])\nprint(f.iloc[0, 0])" });

  const validity = concept("frame-validity", "Parsing and partitioning records",
    "With raw waits ['0', '', 'late'], retain zero as measured, flag the blank as missing and flag late as malformed. Both failed conversions can appear missing after coercion, so preserve the original cells.");
  validity("filter", number("Clean waits are 0, 2, 5, 5 and 8 minutes. How many rows does clean.loc[clean['wait'] >= 5] keep?", 3,
    "Equality counts. The two waits of 5 and the wait of 8 survive, giving 2 + 1 = 3."));
  validity("overlap", { ...number("A file contains 100 tickets. Eleven have missing cells, eight have invalid cells, and three belong to both groups. Reject every ticket with either problem. How many complete tickets remain?", 84,
    "Adding 11 + 8 counts three tickets twice. Subtract the overlap to get 19 − 3 = 16 rejected tickets. The complete group has 100 − 16 = 84."),
    difficulty: "advanced" });
  validity("coerce", choice("A reviewer needs separate counts for blank and malformed waits. Both become missing after numeric coercion. Which approach preserves evidence?", 1, [
    ["Record a blank mask on the original text and retain raw cells with rejected IDs.", "The original mask distinguishes omissions from supplied text."],
    ["Count only missing values after coercion.", "That combines both problems."],
    ["Fill every missing result with zero.", "Measured zero and failed parsing then look alike."]
  ], "Classify raw cells before conversion and keep the row labels.", { scenarioType: "debugging" }));
  validity("hours", number("The hour field accepts one to four ASCII digits after trimming, with values from 0 through 23. How many of '00', ' 9 ', '23', '24', '2.5' and '00001' pass?", 3,
    "00 parses to 0, trimmed 9 to 9 and 23 to 23. The value 24 is out of range, 2.5 has a decimal point, and 00001 is too long."));
  validity("and", choice("A filter for waits between 1 and 5 inclusive fails because Python asks for one truth value from a Series. Which expression evaluates both bounds per row?", 2, [
    ["(w >= 1) and (w <= 5)", "Python and tries to decide the truth of a whole Series."],
    ["(w >= 1) & (w <= 5)", "Each comparison creates a mask and both entries must be true at the same row."],
    ["(w >= 1) | (w <= 5)", "Either bound alone suffices here, so values like 8 pass."]
  ], "Form each Boolean mask separately, then combine matching rows.", { scenarioType: "debugging" }));
  validity("zero", truth("The complete waits are 4 and 8 minutes. Replacing a third, missing wait with zero lowers the reported mean by two minutes.", true,
    "The mean moves from 6 to 4 minutes.", "The same total is divided by three after filling.",
    "Before filling, (4 + 8) ÷ 2 = 6. After filling, (4 + 8 + 0) ÷ 3 = 4. The drop is 6 − 4 = 2 minutes."));
  validity("partition", choice("Accepted and rejected records must partition the original unique IDs. Which tests together prove this? Select all that apply.", [1, 2, 4], [
    ["Require unique IDs within each output.", "This rules out repetitions inside one partition."],
    ["Require an empty intersection of output ID sets.", "An ID cannot appear on both sides."],
    ["Compare the two output counts for equality.", "The number of rejects need not equal the accepted count."],
    ["Require the union of both output ID sets to equal the input set.", "This rules out losses and inventions."]
  ], "Each input ID must appear exactly once across both outputs. Establish membership, separation and uniqueness.", { scenarioType: "design" }));

  const alignment = concept("frame-alignment", "Label alignment and assignment",
    "For waits A=2 and B=8, corrections ordered B=1 then A=7 still give A=9 and B=9. Positional addition would give A=3 and B=15. Both total 18. Check individual labels.");
  alignment("reverse", { ...number("A correction file arrives in reverse order. How many minutes are reported for A?", 10,
    "Match A to A. Add its wait of 4 to its correction of 6 to obtain 10."),
    code: "import pandas as pd\nw = pd.Series([4, 9], index=['A', 'B'])\nd = pd.Series([2, 6], index=['B', 'A'])\nprint((w + d).loc['A'])" });
  alignment("partial", choice("A partial correction file defines omitted tickets as zero change. Unknown IDs and supplied missing values are errors. Which approach enforces this?", 3, [
    ["Add the Series directly and fill every missing result with zero.", "Omitted corrections would erase original waits."],
    ["Convert both Series to arrays and add.", "This ignores IDs and can fail on unequal lengths."],
    ["Check uniqueness, unknown IDs and supplied values, then reindex corrections to ticket IDs with fill_value=0 before adding.", "Only omitted labels receive zero after the validity checks."]
  ], "Reject invalid supplied data separately from deliberately omitted keys.", { scenarioType: "design" }));
  alignment("union", { ...number("Waits have unique labels A, B, C. Corrections have unique labels B, C, D. All supplied values are finite. How many missing entries appear in the ordinary Series sum?", 2,
    "The union contains A, B, C, D. B and C have two values each. A lacks a correction and D lacks a wait, giving two missing results."),
    difficulty: "intermediate" });
  alignment("positional", truth("After accidentally adding reversed corrections by position, the sum of adjusted waits can still match the expected grand total.", true,
    "Each correction can still be counted exactly once.", "A matching total cannot detect all swaps.",
    "For waits [1, 4], adding [2, 8] gives [3, 12]. Swapping the increments gives [9, 6]. Both sum to 15."));
  alignment("explicit", { ...number("After reindexing, how many correction values are still missing?", 1,
    "Label A was present with an explicit missing value. Only newly added C receives zero. B keeps 4."),
    code: "import pandas as pd\nd = pd.Series([None, 4], index=['A', 'B'])\nprint(d.reindex(['A', 'B', 'C'], fill_value=0).isna().sum())",
    difficulty: "intermediate" });
  alignment("flags", choice("A dashboard requires True for waits above 10 and False for all other complete rows. Which assignment fills the entire column?", 2, [
    ["clean.loc[clean['wait'] > 10, 'slow'] = True on a new column", "This only supplies values to matching rows."],
    ["clean['slow'] = clean['wait'] > 10", "The comparison produces one Boolean per complete row."],
    ["clean[clean['wait'] > 10]['slow'] = True", "This writes through an intermediate selection and misses the other rows."]
  ], "Assign the complete mask when both positive and negative flags matter.", { scenarioType: "debugging" }));
  alignment("tests", choice("A report accepts a complete correction table in any order. Which tests enforce the intended behaviour? Select all that apply.", [1, 3], [
    ["Reverse the correction rows and check each adjusted value by ID.", "Reordering must preserve each association."],
    ["Require the first correction to belong to the first ticket.", "The input contract allows arbitrary order."],
    ["Reject duplicate correction labels and mismatched ID sets.", "The contract requires exactly one correction per ticket."]
  ], "Verify both the identity contract and invariance under reordering.", { scenarioType: "design" }));

  const groups = concept("frame-groups", "Counts and grouped means",
    "One queue has [2, 6] and a second [10]. Sum all waits, 2 + 6 + 10 = 18. Divide by three records for 6 minutes. Giving equal weight to means 4 and 10 yields 7, a different question.");
  groups("count", number("A queue contains waits 0, missing, 5 and 7. How many observations does count on the wait column report?", 3,
    "Zero is measured. The present values are 0, 5 and 7 for a count of three. Group size is four."));
  groups("weighted", { ...number("Queue A has one complete ticket averaging 12 minutes. Queue B has five complete tickets averaging 6 minutes. What is the mean wait across all complete tickets?", 7,
    "A contributes 1 × 12 = 12 minutes. B contributes 5 × 6 = 30. Divide (12 + 30) by (1 + 5) for 42 ÷ 6 = 7 minutes.", "Enter whole minutes"),
    difficulty: "advanced" });
  groups("missing-key", choice("Every row has a measured wait, but a default groupby on queue loses two rows from the combined group sizes. What should be checked first?", 2, [
    ["Whether the wait values repeat", "Identical waits still contribute separate records."],
    ["Whether two grouping keys are missing", "Default grouping can omit rows with missing keys."],
    ["Whether the queue names were sorted", "Changing group order leaves membership intact."]
  ], "Reconcile the row IDs with the grouping key policy before interpreting averages.", { scenarioType: "debugging" }));
  groups("coverage", number("A report includes 18 of 24 queue tickets. What percentage of the queue is represented?", 75,
    "Divide 18 by 24 for 0.75. Multiply by 100 to express the result as 75 percent.", "Enter the percentage without the % sign"));
  groups("denominator", truth("For waits [2, missing, 6], dividing their sum by group size reproduces the default mean of the observed waits.", false,
    "Group size counts all three records.", "The default mean uses the two measured waits.",
    "The sum is 2 + 6 = 8. Divide by 2 for 4 minutes. Dividing by 3 produces about 2.67, implicitly treating the missing wait as zero."));
  groups("combine", choice("A job reads a very large file in batches. Which two per-queue quantities are sufficient to compute the exact overall mean of observed integer waits, assuming no duplicated rows? Select all that apply.", [1, 3], [
    ["Sum of observed waits", "Adding sums recovers the full numerator."],
    ["Largest wait", "The maximum gives no information about how many observations contributed."],
    ["Count of observed waits", "Adding counts recovers the denominator."]
  ], "Combine sums and counts before dividing. A group with zero observed waits needs an explicit missing result.", { scenarioType: "design" }));
  groups("coverage-risk", choice("Queue X has a shorter complete-case mean than Y but excludes half of its tickets. Y is complete. What conclusion is justified?", 1, [
    ["X has a shorter mean among included rows. Investigate the exclusions before ranking all tickets.", "The measured population is explicit."],
    ["X served every ticket faster.", "An average cannot establish every comparison, especially with exclusions."],
    ["Give excluded X tickets zero wait to restore coverage.", "That invents measurements."]
  ], "Compare denominators and consider whether missingness relates to delays."));

  const joins = concept("frame-joins", "Join cardinality and match checks",
    "Three tickets share a queue with two directory rows. The join gives 3 × 2 = 6 rows. Require unique directory keys and separately verify that every ticket has a match.");
  joins("paired", number("Five tickets all use the same queue. Its directory contains two matching entries. An unchecked inner merge on queue produces how many rows?", 10,
    "Each of five tickets matches both entries, so 5 × 2 = 10 output rows."));
  joins("loss", choice("An inner join has exactly as many rows as the original ticket table, yet a missing queue and a duplicate directory entry are suspected. Which checks together address both risks? Select all that apply.", [1, 3], [
    ["Validate many-to-one cardinality.", "Duplicate directory keys break this guarantee."],
    ["Require the same grand total of wait minutes before and after the join.", "Losing a ticket with a wait of 4 and double-counting another 4 would preserve the total."],
    ["Use a left merge with an indicator and require every ticket to match.", "This retains unmatched ticket IDs for diagnosis."]
  ], "One ticket that appears twice can mask the loss of another. Check both multiplicity and membership.", { scenarioType: "design", difficulty: "professional" }));
  joins("unmatched", truth("A left merge with validate='many_to_one' can succeed even when one ticket queue has no matching directory record.", true,
    "A unique directory may still be incomplete.", "Uniqueness and coverage test separate conditions.",
    "A directory containing only A is unique. A ticket in B survives the left join with missing owner data."));
  joins("unmapped", { ...number("Three tickets belong to queue A and two to B. A has two directory matches, B has none. How many rows does an unchecked left join produce?", 8,
    "A contributes 3 × 2 = 6 matches. Each unmatched B row survives once, giving 6 + 2 = 8."),
    difficulty: "intermediate" });
  joins("null", choice("A ticket and a directory record both lack queue IDs. A merge gives that ticket an owner. Which response protects the contract requiring a known queue?", 3, [
    ["Trust the indicator whenever it reads both.", "A null-to-null match can also produce both."],
    ["Replace every missing ID on both sides with one shared token.", "That still allows unrelated unknowns to match."],
    ["Reject missing keys on both sides before merging.", "Only valid known identifiers participate."]
  ], "Pandas can pair missing keys. Enforce the business meaning of a valid key first.", { scenarioType: "debugging" }));
  joins("reweighted", { ...number("One A ticket waited 8 minutes and two B tickets waited 2 minutes each. A's directory entry appears twice. B has one match per ticket. What mean wait does the unchecked merged table report?", 5,
    "The joined waits are 8, 8, 2, 2. Sum 20 and divide by four for 5 minutes. The original mean was 12 ÷ 3 = 4.", "Enter whole minutes"),
    difficulty: "advanced" });
  joins("many", choice("A queue intentionally has two owners. Management still wants the count of unique tickets across queues. Which design preserves that quantity?", 1, [
    ["Calculate ticket counts at the original one-ticket unit, then present owner relationships separately.", "A shared owner relationship cannot multiply the source count."],
    ["Count every row after merging with the owner list.", "Shared queues contribute several rows per ticket."],
    ["Drop all but one ticket for each queue.", "This loses distinct tickets in the same queue."]
  ], "Choose the reporting unit before expanding relationships.", { scenarioType: "design" }));

  for (const [a, b, ownersA, ownersB] of [[4, 6, 3, 1], [5, 2, 1, 4], [11, 3, 2, 3], [20, 8, 2, 0]]) {
    const rowsA = a * ownersA;
    const rowsB = b * ownersB;
    joins(`inner-${a}-${b}-${ownersA}-${ownersB}`, {
      ...number(`A shift contains ${a} A tickets and ${b} B tickets. The directory lists ${ownersA} entries for A and ${ownersB} for B. How many rows result from an unchecked inner join on queue?`, rowsA + rowsB,
        `Each ticket contributes one row per match. A gives ${a} × ${ownersA} = ${rowsA}. B gives ${b} × ${ownersB} = ${rowsB}. The inner join has ${rowsA} + ${rowsB} = ${rowsA + rowsB} rows.`),
      difficulty: "intermediate"
    });
  }
}
