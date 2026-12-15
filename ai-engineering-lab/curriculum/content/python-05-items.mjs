export function addItems({ concept, choice, truth, number }) {
  const trace = concept("debug-trace", "Failure stages and tracebacks",
    "If int(row['minutes']) fails with KeyError, the lookup failed before conversion. A ValueError for 'late' means lookup succeeded and conversion failed. Trace the order of evaluation before choosing a repair.");
  trace("missing", choice("A job stops at int(row['wait']) with KeyError for 'wait'. What failed first?", 1, [
    ["Finding the required dictionary key", "The argument must be evaluated before int runs."],
    ["Converting a negative number", "A negative integer string can be converted and would require a present key."],
    ["Dividing by zero", "The expression has no division."]
  ], "Inspect the producer's field names before changing the parser.", { difficulty: "beginner" }));
  trace("chain", choice("A traceback ends in render calling format_count, where the expression labels[index] raises IndexError on a list. Which observations would directly test why this call failed? Select all that apply.", [2, 3], [
    ["The total number of source files in the project", "File count reveals nothing about the indexed list."],
    ["The actual index and list length at the failure", "These establish whether this position exists."],
    ["The value supplied by render and any changes to the list before lookup", "These help locate when caller and callee assumptions diverged."]
  ], "Start at the failing lookup, then follow the caller that supplied its inputs.", { scenarioType: "debugging", difficulty: "advanced" }));
  trace("colon", truth("A script has a missing colon in its last loop header. Its first line prints 'started'. Running that file directly will print 'started' before the syntax error.", false,
    "Python parses the script before executing its statements.", "The invalid header prevents any of this file's statements from running.",
    "Restore the syntax before investigating runtime values."));
  trace("counter", { ...number("This function stops with ValueError. What value remains in total in its failing frame?",
    7, "Start at 1. Add 2 and 4 to reach 7. Conversion of 'x' fails before the assignment. The last row never runs."),
    code: "def count():\n    total = 1\n    for raw in ['2', '4', 'x', '9']:\n        total += int(raw)\ncount()", difficulty: "intermediate" });
  trace("null", choice("A decoder passes None to int. Which diagnosis fits the resulting TypeError?", 3, [
    ["The text is an unrecognised spelling of a number.", "A malformed numeric string would raise ValueError."],
    ["The name int is unbound.", "An unbound name would fail during name lookup."],
    ["The decoder supplied a type the conversion cannot accept.", "None cannot serve as an integer or text representation here."]
  ], "Determine what a missing source value means before deciding how to handle it.", { scenarioType: "debugging" }));
  trace("meaning", choice("A report runs successfully but divides the total of three valid waits by four received rows. The contract specifies the average among valid rows. What exposes this problem?", 2, [
    ["Check only for a zero exit status.", "A wrong calculation can still finish successfully."],
    ["Compare a mixed fixture with an independent sum divided by three.", "This tests the required denominator."],
    ["Validate only the syntax of the loop.", "The loop already runs."]
  ], "Use a fixture where the two possible denominators give different results."));
  trace("frame", truth("An outer print(load()) appears in the traceback because load failed before returning. This alone proves print emitted part of that return value.", false,
    "The argument never finished evaluating.", "The outer print call still needed the argument.",
    "Separate the caller waiting on a result from the operation that raised."));

  const reproduce = concept("debug-reproduce", "Controlled reproduction and debugger state",
    "Reduce ['4', 'late', '8'] to ['late'] to isolate a conversion. Add '4' back to check the prior total. Pause before conversion, inspect the current line and total, then advance one statement.");
  reproduce("pause", { ...number("At the breakpoint on the third pass, what value does p count show?", 2,
    "The stop occurs before the increment. Two completed passes have increased zero to two."),
    code: "count = 0\nfor row in ['a', 'b', 'c']:\n    breakpoint()\n    count += 1" });
  reproduce("observer", choice("An iterator drops exactly one row when a developer runs p next(stream) in the debugger. Which change tests the suspected cause while preserving the normal sequence?", 3, [
    ["Inspect next(stream) twice at the same pause.", "Both inspections can advance the stream."],
    ["Replace every row with a constant in the running job.", "This changes the data as well as the inspection."],
    ["Restart from the same fixture and inspect the current loop variable instead.", "This removes the consuming read while keeping the inputs fixed."]
  ], "Treat commands entered in a debugger as real Python operations.", { scenarioType: "debugging", difficulty: "advanced" }));
  reproduce("ordering", choice("Only the sequence ['5', 'bad'] produces a stale total. ['bad'] fails differently. What is the smallest supplied reproducer for the stale-value symptom?", 2, [
    ["['bad']", "No previous successful assignment exists."],
    ["['5', 'bad']", "The successful value can leak into the failing iteration."],
    ["['5']", "This never exercises rejection."]
  ], "Keep the state transition needed to reproduce the same symptom."));
  reproduce("stack", choice("You are paused inside parse_wait and want the producer’s argument in its immediate caller. Which debugger action directly changes the inspected frame without running the program?", 1, [
    ["up", "It selects an older frame toward the caller."],
    ["continue", "Execution resumes and may leave the call entirely."],
    ["next", "The current line runs, changing state."]
  ], "Use where to orient yourself and down to return to a newer frame."));
  reproduce("control", truth("A parsing error disappears after both upgrading Python and rewriting the input. The comparison isolates the interpreter version as the cause.", false,
    "The data changed too.", "Either change could explain the new result.",
    "First repeat the original fixture with only the interpreter changed."));
  reproduce("step", choice("A function reports a wrong total. You are paused at the line that calls a Python helper. Which action lets you inspect the helper's first operations directly?", 2, [
    ["quit", "This terminates debugging."],
    ["step", "This can enter the Python call made on that line."],
    ["Print the name of the function without calling it.", "This retrieves the function object only."]
  ], "Compare the actual argument on entry with the expected one."));
  reproduce("report", choice("A teammate can reproduce a failure only from a scheduled job. What should the bug report include? Select all that apply.", [1, 3], [
    ["Interpreter, working directory and exact invocation", "These reproduce important execution conditions."],
    ["Every customer's original messages", "A small synthetic case can reproduce the behaviour without unnecessary data."],
    ["Minimal failing fixture, nearby success, expected output and traceback", "The contrast defines the symptom and supports retesting."]
  ], "Capture the smallest repeatable difference and the environment in which it occurs.", { scenarioType: "design" }));

  const handle = concept("debug-handle", "Exception scope and valid denominators",
    "For 12, missing, 0, count two valid waits and one rejection. Divide 12 by 2 to obtain 6 minutes. Catch the expected parsing error around the conversion alone, with accumulation on success.");
  handle("average", number("A feed supplies '12', '-4', '0', 'late', '18'. Reject negative and unparseable values. What is the mean wait in minutes for accepted rows?", 10,
    "Include 12, 0 and 18. Add to 30 and divide by 3 to obtain 10 minutes.", "Enter whole minutes"));
  handle("scope", choice("A loop catches ValueError around both conversion and saving. A broken save setting is counted as a bad row. How can the job reject conversion failures and surface the setting error?", 1, [
    ["Protect just the conversion and call save in else.", "Errors from the success suite propagate."],
    ["Catch Exception around both calls.", "A wider handler catches the setting error too."],
    ["Call save in finally even when conversion fails.", "That attempts to save without a valid new value."]
  ], "Match the protected operation and the exception type to the recovery policy.", { scenarioType: "debugging", difficulty: "advanced" }));
  handle("subclass", choice("InvalidWait inherits ValueError. On an InvalidWait, a generic ValueError handler runs before a later InvalidWait handler. Which correction gives a distinct response for each?", 3, [
    ["Add another ValueError handler at the end.", "The first matching handler already wins."],
    ["Move both handlers into finally.", "Cleanup does not select exceptions by type."],
    ["Put InvalidWait first and ValueError second.", "The subclass gets a chance before the broader match."]
  ], "Test an instance of each class to verify both paths."));
  handle("stale", { ...number("One rejected row wrongly reuses a previous value. What total is printed?", 17,
    "The first row adds 7. The second leaves value at 7 and adds it again. The final row adds 3. The total is 7 + 7 + 3 = 17."),
    code: "total = 0\nfor text in ['7', 'bad', '3']:\n    try:\n        value = int(text)\n    except ValueError:\n        pass\n    total += value\nprint(total)", difficulty: "advanced" });
  handle("chain", truth("After except ValueError as cause, raising InvalidWait('bad row') from cause retains the original failure for diagnosis.", true,
    "Explicit chaining sets the direct cause.", "The new message does not erase the original exception.",
    "Inspect the chained cause in a local test. Keep raw values out of the report."));
  handle("iterator", choice("A feed raises OSError while fetching row 8. The body only catches InvalidWait around parse_wait. What does the caller observe?", 2, [
    ["A complete report with one more rejection", "The new row never reached the parser."],
    ["A propagated source failure", "The loop could not obtain its next value."],
    ["A normal end of input", "An I/O failure differs from normal iterator exhaustion."]
  ], "Treat incomplete delivery separately from malformed delivered records.", { scenarioType: "debugging" }));
  handle("empty", choice("An all-invalid shift and a shift containing one genuine zero-minute wait require different output. Which results preserve the distinction?", 1, [
    ["Unavailable and 0 minutes respectively, with counts", "Only the second has a defined mean."],
    ["Zero minutes for both and no counts", "This conflates missing evidence with a measured zero."],
    ["Unavailable for both because both totals are zero", "A valid zero contributes an observation."]
  ], "Check the valid count before dividing."));

  const ownership = concept("debug-ownership", "Cleanup, returns and resource ownership",
    "Acquire a source, then enter try. A return computes its value before finally closes the source. A failed read still runs cleanup and the exception continues if cleanup succeeds. A borrower leaves release to the owner.");
  ownership("calls", number("A wrapper acquires one source per run and closes it once in finally. Three runs succeed, two fail after acquisition and one fails before a source exists. How many wrapper close calls occur?", 5,
    "Three successes plus two failed reads reach cleanup. Acquisition failure occurs before entering try."));
  ownership("secondary", choice("A read raises OSError. A close in finally then raises RuntimeError. Which evidence should an incident review inspect?", 2, [
    ["The returned row count alone", "The call exits with an exception."],
    ["The visible cleanup error and the earlier read error in its context", "The later exception can obscure the initial failure."],
    ["Only the read error because finally cannot raise", "Cleanup runs ordinary Python code and can fail."]
  ], "Review the exception chain and exercise both failures independently.", { scenarioType: "debugging", difficulty: "advanced" }));
  ownership("return", { ...number("What integer does this function return?", 4,
    "The return expression evaluates to 4 before the cleanup assignment. Rebinding the local name cannot alter that integer."),
    code: "def result():\n    count = 4\n    try:\n        return count\n    finally:\n        count += 2", difficulty: "intermediate" });
  ownership("borrow", truth("A helper borrows a source. Its caller must read more records after the helper returns. Closing the source on every exit from the helper satisfies this agreement.", false,
    "Closing ends the caller's ability to keep reading.", "The caller still owns the source.",
    "Document who acquires and releases each resource, and test the state after the helper returns."));
  ownership("acquire", choice("A factory can fail before assigning source. A finally block calls source.close() and raises an unbound-name error. What removes this extra failure?", 1, [
    ["Acquire successfully before entering the try that closes the returned object.", "Cleanup then has a bound resource."],
    ["Wrap source.close() in an infinite retry.", "Retrying cannot create the missing binding."],
    ["Return an empty report from finally.", "This can suppress the initial error."]
  ], "The factory remains responsible for any partial work inside acquisition.", { scenarioType: "debugging" }));
  ownership("with", choice("A vendor object supplies close() but no context manager methods. You own the object. Which approaches release it on a normal return and a raised parse error? Select all that apply.", [2, 3], [
    ["Call close only on the line after a successful parse.", "An exception skips this line."],
    ["Use with closing(obj) around the parse.", "The wrapper arranges closing on either exit."],
    ["Use try around the parse and finally for close.", "Cleanup runs on return and on failure."]
  ], "Place the work within the lifetime managed by its owner."));
  ownership("propagate", truth("A try block raises TypeError and its finally block only increments a counter successfully. With no handler, the caller still receives TypeError.", true,
    "Successful cleanup resumes propagation.", "A counter increment cannot handle the error.",
    "Follow the pending exception after cleanup completes."));

  const evidence = concept("debug-evidence", "Tests, logging and internal assertions",
    "Run a valid zero, an invalid row and an empty input independently. Assert exact counts and the expected exception class, and capture a warning with position and controlled reason. Validate external input with explicit checks even under optimisation.");
  evidence("count", number("A test captures one warning per rejected line and none for valid lines. How many warnings should it capture for '0', '1.2', '-1', '10' and '' under the nonnegative whole-minute rule?", 3,
    "The fractional text, negative value and empty text fail. Both zero and ten pass."));
  evidence("optimisation", choice("The service starts accepting negative waits only with python -O. The parser uses assert minutes >= 0. What changes address the regression? Select all that apply.", [1, 3], [
    ["Use an explicit negative check and raise InvalidWait.", "This remains active in optimised mode."],
    ["Add a second assert on the same input.", "Both statements can be omitted."],
    ["Check the exception with unittest under both interpreter modes.", "This exercises the original failure conditions."]
  ], "External validation must execute in every supported mode.", { scenarioType: "debugging", difficulty: "advanced" }));
  evidence("capture", choice("A regression test should verify one warning with a row position and no private input. Which check establishes both?", 2, [
    ["Assert only that the report returned.", "A report can return without any diagnostic."],
    ["Capture the named logger and compare the entire message list with one expected safe message.", "This verifies count and contents."],
    ["Check only that at least one warning occurred.", "A warning could include the original sensitive value."]
  ], "Use a synthetic private marker and an independent expected message."));
  evidence("false-pass", truth("A test puts both setup and parse_wait inside assertRaises(ValueError). A ValueError from setup could make it pass before the parser runs.", true,
    "The context observes failures from any protected call.", "The test cannot tell which statement raised from the exception class alone.",
    "Prepare the input first. Wrap only the call under test and check the expected specific type."));
  evidence("boundary", choice("A hold policy triggers strictly above 25% rejected. Which fixture separates > from >= at this boundary?", 3, [
    ["Two rejected among four", "Fifty percent exceeds the limit under either comparison."],
    ["One rejected among five", "Twenty percent is below the limit under either comparison."],
    ["One rejected among four", "Exactly 25% triggers only the inclusive comparison."]
  ], "Test equality alongside cases above and below the threshold."));
  evidence("levels", number("With minimum level WARNING and no extra filters, one logger emits two DEBUG, three INFO, four WARNING and one ERROR event. How many reach a single accepting handler?", 5,
    "The two lower levels are filtered. Add four warnings and one error to get five."));
  evidence("invariant", choice("The check valid + rejected == seen passes, yet every zero wait is counted as invalid. Which new test directly exposes this defect?", 1, [
    ["Feed only '0' and expect one valid, zero rejected and a mean of zero.", "The check specifies which category the boundary belongs to."],
    ["Check the same sum twice.", "Both correct and swapped classifications can satisfy it."],
    ["Check that running time is positive.", "Duration cannot establish classification correctness."]
  ], "Test individual categories as well as the reconciliation equation.", { scenarioType: "design" }));
}
