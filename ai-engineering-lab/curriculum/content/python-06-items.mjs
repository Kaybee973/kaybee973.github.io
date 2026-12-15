export function addItems({ concept, choice, truth, number }) {
  const text = concept("files-text", "Paths, encodings and text streams",
    "If a job reads exports/day.csv, check its working directory first. Then compare the byte sequence with the declared encoding. In UTF-8 the two code points in Cé occupy three bytes. Truncating after byte two breaks the final character.");
  text("size", number("A ticket key contains A, then two precomposed é characters, then B. Each letter A or B uses one UTF-8 byte and each é uses two. How many bytes encode the key?", 6,
    "Add 1 + 2 + 2 + 1 = 6 bytes for four code points.", "Enter whole bytes"));
  text("collision", choice("The raw identifiers are the bytes [65,255] and [65]. UTF-8 rejects byte 255. Ignoring invalid bytes makes both appear as A. Which actions preserve the ability to investigate the conflict? Select all that apply.", [2, 3], [
    ["Merge both cases under A and discard the input.", "The difference between the original identifiers disappears."],
    ["Reject the affected import and retain the source under its existing access controls.", "The distinct byte sequences remain available for diagnosis."],
    ["Confirm the agreed encoding with the producer and replay from the original bytes.", "Replay can recover the intended text if the wrong encoding was used."]
  ], "Repair decoding before relying on equality of the resulting strings.", { scenarioType: "design" }));
  text("cwd", choice("A job runs /srv/scripts/job.py from /work and opens Path('exports') / 'day.csv'. Assume ordinary directories without links. Where does it look?", 1, [
    ["/work/exports/day.csv", "The path is relative to the current working directory."],
    ["/srv/scripts/exports/day.csv", "A relative path alone does not select the script folder."],
    ["/exports/day.csv", "No leading slash selected the root."]
  ], "Print the working directory and resolved input path in the same invocation.", { scenarioType: "debugging" }));
  text("binary", truth("A developer opens a file in rb mode, reads it and immediately gets a Python str decoded with UTF-8.", false,
    "The binary read returns bytes.", "Decoding needs a text wrapper or an explicit decode call.",
    "Use text mode with the agreed encoding when the consumer expects strings."));
  text("fragment", choice("The key Cé uses bytes [67,195,169]. A worker decodes just the first two bytes as strict UTF-8. What happens?", 2, [
    ["Both characters are reconstructed.", "The third byte is needed for é."],
    ["Decoding fails because the final sequence is incomplete.", "Byte 195 begins a two-byte sequence."],
    ["The decoder silently supplies the rest from the next file.", "This call has only the given bytes."]
  ], "Use an incremental text reader to span internal byte buffers.", { scenarioType: "debugging" }));
  text("fixture", choice("A bundled input is always beside the script. Scheduled runs can start in any directory. Which expression locates that sibling from a normal Python script?", 3, [
    ["Path.cwd() / 'sample.csv'", "This depends on the scheduler's location."],
    ["Path('sample.csv').resolve()", "Resolving a relative name still starts at the working directory."],
    ["Path(__file__).resolve().with_name('sample.csv')", "This keeps the script's containing folder and replaces its file name."]
  ], "Choose the reference directory from the input contract."));
  text("memory", truth("Iterating through a text source by line guarantees memory usage under one megabyte even if one line is ten megabytes of ASCII.", false,
    "The next line can itself exceed the budget.", "Line iteration still constructs an entire line.",
    "Bound individual record sizes or use a parser designed for smaller pieces."));

  const json = concept("files-json", "JSON structure and document framing",
    "A quoted identifier such as '007' stays text. The value 7 is numeric. Parse one array as a document, or each object separately if the contract says one document per line. Detect repeated names before collapsing pairs to a dictionary.");
  json("array", number("A single JSON document contains an array with statuses queued, done, queued and queued. How many matches should a loop that tests equality with 'queued' count?", 3,
    "Count 1 + 0 + 1 + 1 = 3 matching objects."));
  json("repeated", choice("A producer emits two minutes fields with different values in one JSON object. The default decoder gives only the last. Which check can reject the conflict before information is lost?", 2, [
    ["Look for repeated names in the completed dictionary.", "Each dictionary key occurs only once at this stage."],
    ["Use object_pairs_hook to inspect the ordered pairs for duplicate names.", "The hook can see both values before constructing a mapping."],
    ["Sort dictionary keys during a later dump.", "Sorting cannot restore a discarded pair."]
  ], "Repeated field names and repeated ticket identifiers occur at different stages.", { scenarioType: "design" }));
  json("extra", choice("Each of six nonempty lines is a complete JSON object. json.load(source) raises an extra-data error after the first one. What repair fits the supplied format?", 3, [
    ["Keep only the first line.", "Five complete records would disappear."],
    ["Split the entire file at every comma.", "Commas also separate fields inside objects."],
    ["Call json.loads on each line and validate each result.", "The file contract establishes a document per line."]
  ], "Match the decoder invocation to the producer's record boundary.", { scenarioType: "debugging" }));
  json("escaped", truth("A JSON string includes a backslash followed by n to encode an embedded newline. This escape alone forces the document to occupy two physical lines.", false,
    "The escape consists of two characters in the file.", "The newline appears in the decoded string.",
    "Distinguish physical line separators from escapes inside a document."));
  json("null", choice("A valid JSON array contains a record with minutes set to null. What does Python supply for that field before validation?", 1, [
    ["None", "The standard JSON decoder maps null to None."],
    ["Zero", "A missing measurement has no automatic numerical replacement."],
    ["The string 'null'", "Quoted text would be needed for this result."]
  ], "Parsing provides a Python value. The schema determines whether that value is allowed."));
  json("indent", choice("A client sends one JSON array formatted over 400 lines. Each entry may span several lines. Which approach preserves the supplied boundaries for this small file?", 2, [
    ["Parse each physical line independently.", "A line can contain an incomplete object."],
    ["Load the whole document, check that it is a list and validate its elements.", "The array supplies the record boundaries."],
    ["Drop the lines containing square brackets, then rely on physical lines.", "Nested records and separators still need parsing."]
  ], "For large exports, negotiate a streamable format before making row-by-row assumptions."));
  json("roundtrip", truth("Two JSON documents can decode to equal dictionaries even if their field order and spacing differ.", true,
    "Mapping equality compares corresponding names and values.", "Text equality is stronger than equality of these decoded mappings.",
    "Compare the representation required by the consumer. Byte-for-byte validation is a separate requirement."));

  const csv = concept("files-csv", "CSV quoting and field conversion",
    "Read the record \"A,1\",queued,7 with csv.reader. The first comma belongs to the key. Three fields emerge, and only the minutes field needs integer conversion. Check the header and width before unpacking.");
  csv("width", number("The CSV record is \"north,urgent,1\",queued,8. With ordinary double-quote rules and comma separators, how many fields does csv.reader return?", 3,
    "The two commas inside quotes belong to the first field. Two separators outside quotes produce three fields."));
  csv("multiline", choice("A file has a header and one data record whose quoted notes field spans two physical lines. A second record occupies one line. How should the importer report the second data record?", 3, [
    ["As data record four because of the line count.", "Four counts physical lines including the header."],
    ["As data record three because the first record uses two lines.", "The quoted continuation contributes to the same record."],
    ["As data record two, ending at physical line four.", "The header uses one line, the first record two and the second one."]
  ], "Count parsed records separately from physical line positions.", { scenarioType: "debugging", difficulty: "advanced" }));
  csv("header", truth("A strict CSV reader automatically rejects a header of key,status,status when the exporter promised key,status,minutes.", false,
    "That header can be valid CSV syntax.", "The application must compare it with the expected names.",
    "Validate header content, order and repeated names before using positional fields."));
  csv("digits", number("For a CSV minute field, accept one to five ASCII decimal digits whose integer value is at most 10080. How many of '004', '-1', '2.0', '10080', '10081', and '000000' pass?", 2,
    "004 becomes 4. The upper boundary 10080 passes. The sign, decimal point, excessive value and six-character field each violate a rule."));
  csv("padding", choice("An identifier field and a minutes field both contain 007 in a parsed CSV record. How should they be stored to preserve the key and allow addition?", 1, [
    ["Keep the key '007' and convert the minutes to 7.", "Only the measurement requires arithmetic."],
    ["Convert both to 7.", "This loses the leading zeros of the identifier."],
    ["Keep both as strings and use + on the minutes strings.", "String addition concatenates the text."]
  ], "Convert by field meaning after successful parsing."));
  csv("reader", choice("A second exporter must round-trip keys containing commas and quotes. Which decisions support the agreed CSV syntax? Select all that apply.", [1, 2], [
    ["Write fields through csv.writer with the agreed dialect.", "The writer handles the required escaping."],
    ["Open the text file with newline='' and the agreed encoding.", "This lets the module handle line endings and preserves the text."],
    ["Join fields with commas and remove every internal quote.", "That changes key contents and leaves embedded commas ambiguous."]
  ], "Test the output by reading it back and comparing each field.", { scenarioType: "design" }));
  csv("short", choice("A data record contains key and status only. The header requires a third minutes field. What should happen before unpacking?", 2, [
    ["Pad with zero to preserve row count.", "This invents a measurement."],
    ["Reject the unexpected width with its record position.", "The mismatch is explicit before assigning fields."],
    ["Merge it with the following record.", "A logical record boundary has already been identified."]
  ], "Verify the number of fields before assigning their roles."));

  const validation = concept("files-validate", "Schema, uniqueness and reconciliation",
    "With keys A and B and statuses queued and done, one plus one equals two distinct tickets. A third record for A violates the snapshot contract. Verify field types before summing and preserve a set of identifiers across rows.");
  validation("minute", number("JSON minutes must have exact Python type int and lie between 0 and 10080 inclusive. How many of 0, true, 2.5, 10080, 10081 and \"9\" pass after decoding?", 2,
    "Zero and 10080 are allowed integers. The other values decode to a Boolean, float, excessive integer and text."));
  validation("partial", choice("A quoted CSV field is missing its closing quote. The report must represent a complete shift. Which actions respect the contract? Select all that apply.", [1, 3], [
    ["Stop the import and record the parser failure.", "Following row boundaries are uncertain."],
    ["Discard one physical line and publish the rest as complete.", "Later fragments might belong to the same record."],
    ["Keep the prior report identifiable as an earlier shift and request a corrected export.", "Consumers can see its actual coverage while the input is repaired."]
  ], "A complete snapshot requires reliable record boundaries and full validation.", { scenarioType: "design" }));
  validation("storage", number("A stream has 800 unique ticket keys. Duplicate detection retains one set entry per distinct key. How many entries remain after the last row?", 800,
    "Each unique key adds one entry. Streaming discards the rows but retains 800 identifiers."));
  validation("conflict", truth("A snapshot repeats ticket B as both queued and done. No timestamp or precedence rule is supplied. Taking the last row guarantees the most recent state.", false,
    "File order carries no such promise.", "The conflicting states require an authoritative rule or a corrected source.",
    "Check for duplicate keys before incrementing either count."));
  validation("reconcile", choice("A report contains 15 distinct tickets, 11 queued and 5 done. Each ticket should have exactly one of these statuses. What follows?", 2, [
    ["The totals reconcile because both counts are below 15.", "Each category may be smaller even when the sum is wrong."],
    ["The sum exceeds the distinct count by one and requires investigation.", "Eleven plus five equals sixteen."],
    ["Exactly one named ticket must be duplicated and every other record is correct.", "Aggregate counts cannot rule out several offsetting errors."]
  ], "A discrepancy identifies a violated invariant. Trace individual keys to find its causes."));
  validation("unknown", choice("A valid JSON object gains a fourth field. This feed requires exactly key, status and minutes. Which validation detects both extra and missing names independent of order?", 1, [
    ["Compare the set of keys with the expected set.", "Equality requires the same members."],
    ["Check only for a key called status.", "Additional or missing fields elsewhere pass."],
    ["Require that the decoded value is a dictionary.", "A dictionary can contain arbitrary names."]
  ], "Check structure and field set before validating individual values."));
  validation("units", number("A source sets the upper wait to exactly three days. With 24 hours per day and 60 minutes per hour, what inclusive upper limit should a minutes check use?", 4320,
    "Three times 24 equals 72 hours. Multiply 72 by 60 to obtain 4320 minutes.", "Enter whole minutes"));

  const publish = concept("files-publish", "Atomic replacement and recovery",
    "Write report B to a unique file beside report A. Close B successfully, then replace the published name. If writing B fails, clean up its temporary path and verify the bytes of A. Coordinate writers separately.");
  publish("truncation", choice("A destination was opened in w mode before input validation. Parsing then failed and the previously populated destination is now empty. Which operation explains this?", 2, [
    ["Reading the first input record", "Reading a separate input does not truncate the destination."],
    ["Opening the existing output for writing", "This mode truncates immediately."],
    ["Closing a read-only source", "Closing the input leaves the output contents alone."]
  ], "Validate and stage the replacement before changing the published name.", { difficulty: "beginner" }));
  publish("race", choice("Two writers stage complete reports for shifts 6 and 7. The shift 7 report replaces the destination first, then the shift 6 report replaces it. Which conclusions follow? Select all that apply.", [1, 3], [
    ["The final path names the shift 6 report.", "The second successful replacement wins."],
    ["Atomic replacement automatically orders reports by shift.", "The filesystem has no rule about the shift field."],
    ["A coordinated version check with publication could prevent this regression.", "A single decision point can reject older shifts before replacement."]
  ], "Protect freshness as well as completeness when several writers can publish.", { scenarioType: "design" }));
  publish("stage", truth("Staging a report in a temporary folder on a different filesystem guarantees os.replace can move it into the publication directory atomically.", false,
    "Cross-filesystem replacement can fail.", "A sibling temporary file keeps the operation on one filesystem.",
    "Use a unique temporary name in the destination directory."));
  publish("failure", choice("The last JSON field cannot be serialised. Which evidence most directly verifies failure recovery?", 3, [
    ["The destination path still exists.", "An empty file can exist."],
    ["The program printed the expected exception type.", "This leaves the output state unknown."],
    ["The job raised, old report bytes still match and no staged file remains after normal cleanup.", "These observations check failure, preservation and cleanup."]
  ], "Seed a known report and compare its actual contents after a controlled failure.", { scenarioType: "design" }));
  publish("order", choice("A replacement is attempted while the temporary file is still buffered. Which order keeps unflushed writes out of the published path?", 1, [
    ["Write, finish closing the temporary file, then replace.", "A close failure prevents the handoff."],
    ["Replace first and write through the published name.", "Readers could observe partial content."],
    ["Remove the destination, then attempt the first write.", "A failure can leave the report missing."]
  ], "Treat completion of the temporary file as a prerequisite for publication."));
  publish("cleanup", truth("After os.replace has moved a staged file to the destination, unlink(missing_ok=True) on the earlier temporary name can complete successfully even when that old name is gone.", true,
    "The missing path is accepted.", "The cleanup call specifically tolerates an absent temporary name.",
    "Distinguish the former staging path from the visible report name."));
  publish("independent", number("A job replaces one report path per successful run. Starting with 10 attempted runs, three fail validation and two different runs fail while writing temporary files. All remaining runs complete. How many replacements succeed?", 5,
    "Ten minus three leaves seven runs reaching staging. Seven minus two leaves five successful replacements."));
}
