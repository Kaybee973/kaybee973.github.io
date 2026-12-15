export function addItems({ concept, choice, truth, number }) {
  const launch = concept("shell-script", "Shell, script and working directory",
    "From /jobs a relative path waits/report.py identifies /jobs/waits/report.py. Running that script leaves the working directory at /jobs. A bare filename is sought there.");
  launch("parent", choice("Your shell is in /shift. The saved file is /shift/jobs/reply.py. Which command runs it without changing folders?", 2, [
    ["python3 reply.py", "This looks in /shift itself."],
    ["python3 jobs/reply.py", "Following jobs from /shift reaches the saved file."],
    ["python3 shift/jobs/reply.py", "This adds a second shift directory."]
  ], "Start at the working directory and append each component of the relative path.", { difficulty: "beginner" }));
  launch("scheduled", choice("A scheduler starts Python in /jobs with the absolute script path /code/report.py. The script opens waits.txt using a relative path. It works when launched in /code. Which checks explain the difference? Select all that apply.", [1, 3], [
    ["Inspect /jobs/waits.txt.", "The scheduled run resolves the name from /jobs."],
    ["Look beside the interpreter executable because Python looks there for relative data files.", "Executable location does not select the process working directory."],
    ["Check which file occupies /code/waits.txt during the manual run.", "The two jobs can read different inputs despite sharing the script."]
  ], "Compare the working directory and resolved data path for both invocations.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  launch("prompt", truth("At the Python >>> prompt an operator types python3 waits.py and sees SyntaxError. This establishes that waits.py contains a syntax problem.", false,
    "Python tried to read the launch command as source.", "That input belongs at a shell prompt.", "Exit the interactive interpreter with quit() and launch the file in the shell."));
  launch("silent", choice("A saved script contains only 7 + 2. It finishes successfully and prints no result. What change will display 9?", 3, [
    ["Put quotes around 7 + 2.", "This creates a string and discards it."],
    ["Write result = 7 + 2.", "Binding the value does not request output."],
    ["Write print(7 + 2).", "The call explicitly writes the calculated value."]
  ], "The interactive prompt displays expression results automatically. Scripts require an output operation."));
  launch("spaces", choice("From a shell in /lab you need to run a script named daily waits.py in that folder. Which command preserves its full name?", 1, [
    ['python3 "daily waits.py"', "Quoting passes the filename as one argument."],
    ["python3 daily waits.py", "The first word daily is treated as the filename."],
    ['"python3 daily waits.py"', "The shell tries to find a program with the whole quoted name."]
  ], "Quote the path containing a space, leaving the executable separate."));
  launch("fresh", truth("During an interactive session you bind minutes to 8. A new Python process runs a saved script containing only print(minutes). The script raises NameError.", true,
    "The new script has no binding for minutes.", "The interactive binding belongs to the first process.", "Pass the input as an argument or initialise it in the saved script."));
  launch("extension", choice("The editor shows a tab called reply.py. Listing the working directory shows only reply.py.txt. Python cannot open reply.py. What should change first?", 2, [
    ["Add a print call.", "Python has yet to read the file."],
    ["Save plain text using the exact name reply.py and verify it in a directory listing.", "The saved name now matches the path passed to Python."],
    ["Run the file's contents as shell commands.", "Python statements require the interpreter."]
  ], "Check which file actually exists before debugging its contents."));

  const binding = concept("bind-expressions", "Expression evaluation and name binding",
    "For x = 3, y = x, x = x + 5, the addition reads the old 3. The result 8 replaces the binding of x. Looking up y still gives 3.");
  for (const [i, [start, increment, expression, expected, reason]] of [
    [5, 3, "before", 5, "Only current gets rebound. The old value is still 5."],
    [7, 4, "before + current", 18, "The two values are 7 and 11. Add them to get 18."],
    [9, 2, "current - before", 2, "Subtract the starting 9 from 11 to get the increase, 2."],
    [2, 6, "current + current", 16, "Both lookups now give 8. Adding 8 and 8 gives 16."],
    [4, 5, "before + before", 8, "Both lookups use the original 4. The sum is 8."],
    [8, 3, "current - 2", 9, "Read 11 after the update. Subtracting 2 leaves 9."],
    [3, 7, "current + before + current", 23, "The three terms are 10, 3 and 10. Together they give 23."]
  ].entries()) {
    binding("snapshot-" + (i + 1), {
      ...number("A dashboard takes a snapshot before adding newly completed waits. What integer reaches print?",
        expected, "The update computes " + start + " + " + increment + " = " + (start + increment) + ". " + reason),
      code: `current = ${start}\nbefore = current\ncurrent = current + ${increment}\nprint(${expression})`,
      difficulty: i === 0 ? "beginner" : "intermediate",
      scenarioType: "code"
    });
  }
  binding("compile", truth("A team wants to reject a deployment because a newer CPython version uses different bytecode for 3 + 4. The different instructions alone establish a change in the output.", false,
    "Instructions can change across interpreter versions.", "The implementation can compute the same value using different instructions.", "Run observable behaviour tests. A compiler may precompute this constant sum."));
  binding("text", choice("An export contains two duration strings, '12' and '3'. Which expression produces the integer total 15?", 2, [
    ["int('12' + '3')", "Joining first gives the string '123', converted to 123."],
    ["int('12') + int('3')", "Converting each operand gives 12 + 3."],
    ["int('12') + '3'", "Adding an integer and a string raises TypeError."]
  ], "Select the intended arithmetic by converting both operands before addition."));

  const loops = concept("wait-loop", "Loop state and branch boundaries",
    "With waits [2, 5, 6] and cutoff 5, the running count is 0, 1, 2. A total outside the condition but inside the loop accumulates 2, 7, 13.");
  for (const [id, waits, limit, operator, step, result, trace] of [
    ["cutoff", [3, 6, 9], 6, ">=", "1", 2, "6 and 9 qualify. The count goes 0, 1, 2."],
    ["misplaced", [2, 7, 8, 6], 7, ">=", "wait", 15, "Only 7 and 8 reach the addition, giving 7 + 8 = 15. The full shift would total 23."],
    ["strict", [8, 8, 9], 8, ">", "1", 1, "Each 8 fails the strict test. Only 9 qualifies."],
    ["early", [0, 2, 3, 6], 3, "<", "wait", 2, "The selected terms are 0 and 2. Adding them gives 2."],
    ["empty", [], 10, ">=", "1", 0, "An empty batch takes no passes. The initial zero survives."],
    ["ties", [5, 6, 5, 5], 5, "==", "wait", 15, "The three matching waits contribute 5 + 5 + 5 = 15."],
    ["short", [3, 5, 7, 2], 5, "<=", "1", 3, "3, 5 and 2 pass. Each contributes one."]
  ]) {
    loops(id, {
      ...number("A shift report uses this loop. What integer does it actually print?", result, trace),
      code: `value = 0\nfor wait in [${waits.join(", ")}]:\n    if wait ${operator} ${limit}:\n        value = value + ${step}\nprint(value)`,
      difficulty: id === "cutoff" ? "beginner" : "intermediate", scenarioType: "code"
    });
  }
  loops("order", choice("The team expects a separate label for exactly ten minutes. Why does this chain never print Boundary?", 1, [
    ["The first condition already accepts 10.", "The elif only runs when the first condition fails."],
    ["The equality comparison rebinds wait.", "Double equals compares the two values."],
    ["The loop skips repeated values.", "A list supplies every occurrence."]
  ], "Check equality first or change the first condition to a strict comparison.", {
    code: 'for wait in [10, 10]:\n    if wait >= 10:\n        print("Late")\n    elif wait == 10:\n        print("Boundary")',
    scenarioType: "debugging"
  }));

  const args = concept("wait-arguments", "Argument conversion and program output",
    "For python3 report.py 0 12 the strings after the filename are '0' and '12'. Convert each separately and validate before printing. An error status identifies a rejected run.");
  args("positions", choice("For python3 delay.py 8 14, which value is in sys.argv[1]?", 3, [
    ["8 as an integer", "Python receives command-line arguments as text."],
    ["'delay.py'", "The script name occupies position zero."],
    ["'8'", "The first supplied value is text at position one."]
  ], "Write the list ['delay.py', '8', '14'] and index from zero.", { difficulty: "beginner" }));
  args("publish", choice("A pipeline treats a missing result as zero demand. Which changes keep a failed batch from producing a plausible report? Select all that apply.", [1, 2], [
    ["Reject negative waits and use a nonzero error status.", "This signals a domain failure even when integer conversion worked."],
    ["Only consume complete output from successful runs.", "A failure can occur after some output has already appeared."],
    ["Print a zero total and exit successfully on conversion errors.", "That would make corrupt data look like a real zero."]
  ], "Validate inputs before publishing and require the consumer to inspect the return status.", { difficulty: "advanced", scenarioType: "design" }));
  args("slice", choice("The operator runs python3 shift.py 2 5. A loop applies int to every value in sys.argv and fails immediately. Which input caused it?", 1, [
    ["'shift.py'", "The filename is included at index zero."],
    ["'2'", "This is valid integer text."],
    ["'python3'", "The executable is outside this script's argv list."]
  ], "Use sys.argv[1:] when the remainder contains only numeric values."));
  args("negative", truth("A parser accepts '-4' with type=int. A separate check can still reject the argument as an invalid wait.", true,
    "The number −4 is an integer outside the permitted range.", "Successful conversion guarantees an integer but imposes no lower bound.", "Conversion establishes representation. Check the business rule next."));
  args("empty", choice('A parser declares minutes with type=int and nargs="*". The operator supplies no waits. What reaches a loop over inputs.minutes?', 2, [
    ["A single zero", "The parser has no argument to convert into a zero."],
    ["An empty list", "Zero supplied values are permitted."],
    ["The script name", "The parser processes the arguments after the script name."]
  ], "Initialise totals before the loop so an empty batch has a defined result."));
  args("decimal", truth("An operator supplies 9.5 as a single command-line value to a parser with type=int. The parser silently converts it to 9.", false,
    "The decimal point makes this text invalid for int.", "The parser reports a conversion failure.", "Decide whether to accept fractional minutes explicitly and agree on the rounding rule before converting."));
  args("diagnostics", choice("The report command rejects a negative wait with parser.error. A job captures only standard output. Why might the output file be empty?", 3, [
    ["An empty file proves there were zero observations.", "A failed job may produce no usable output."],
    ["A successful integer conversion disables printing.", "The failure is a separate range check."],
    ["The error went to standard error and the program exited with status 2.", "The diagnostics and result use separate streams."]
  ], "Record the exit status and diagnostic stream before interpreting the absence of a report."));

  const replay = concept("replay-fault", "Diagnose failures and save reproducible changes",
    "If int('slow') raises ValueError, retain that small failing input, repair the input boundary, rerun the tests, stage the tested files and inspect the staged difference before committing.");
  replay("lookup", choice("A traceback ends in NameError on print(totla). The loop updates total. What is the first repair to try?", 1, [
    ["Use the bound name total in the print call.", "The final lookup must match the earlier spelling."],
    ["Convert totla with int.", "The lookup would still fail before conversion."],
    ["Raise the cutoff.", "The problem is the unresolved name."]
  ], "Read the final exception and inspect the name on the indicated line.", { scenarioType: "debugging" }));
  replay("restage", choice("A developer staged a faulty comparison, repaired it, saved and reran passing tests. Which steps together stage the tested repair and verify that it will enter the next ordinary git commit? Select all that apply.", [2, 3], [
    ["Rely on the passing run to stage the file.", "Running a test does not update Git's index."],
    ["Run git add on the repaired file again.", "This selects the latest saved version."],
    ["Check git diff --staged for the inclusive comparison before committing.", "This verifies what the next snapshot includes."]
  ], "Tests run on saved working files. The commit records staged content, so reconcile those two versions.", { difficulty: "advanced", scenarioType: "troubleshooting" }));
  replay("parse", truth("A saved script starts with print('begin') but a later for header is missing its required colon. CPython reports the syntax error before executing the first print.", true,
    "The complete script needs to parse before execution.", "Even the well-formed first line waits for successful compilation.", "Fix the invalid header, then check runtime behaviour."));
  replay("bad-value", choice("A conversion loop fails on a batch of 300 strings. The last traceback line identifies int and 'slow'. Which smallest input reproduces this conversion error?", 3, [
    ["An empty list", "The loop would perform no conversion."],
    ["['8']", "The string '8' converts successfully."],
    ["['slow']", "This is the identified nonnumeric input."]
  ], "Shrink the input while keeping the same failing operation."));
  replay("boundary", choice("Changing >= 12 to > 12 silently loses one class of cases. Which single test distinguishes the versions?", 2, [
    ["A wait of 13", "Both comparisons accept it."],
    ["A wait of 12", "Only the inclusive comparison accepts equality."],
    ["A wait of 11", "Both comparisons reject it."]
  ], "Keep the exact boundary in the test fixture so the operator change is observable."));
  replay("status", truth("A script successfully prints a heading before an undefined name stops the run. The heading proves that the report completed.", false,
    "Earlier writes can survive a later runtime error.", "The script can fail after emitting partial output.", "Check completion status and the expected report structure before consuming results."));
  replay("audit", choice("Two engineers see different totals for nominally the same shift. Which record most helps reproduce the disagreement?", 1, [
    ["Commit identifier, interpreter version, working directory, command, input version and expected output", "This identifies the executable context and exact data to compare."],
    ["The output total alone", "It omits the script and observations that produced it."],
    ["The current file name and the latest edit date", "These cannot reconstruct an earlier version and its arguments."]
  ], "Reconstruct the same inputs and software before isolating one difference at a time.", { scenarioType: "troubleshooting" }));
}
