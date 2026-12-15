export function addItems({ concept, choice, truth, number }) {
  const calls = concept("rule-call", "Arguments, results and side effects",
    "For def late(wait, limit=8), calling late(8) supplies 8 for both names. Returning the comparison gives True to the caller. Printing it alone leaves the caller with None.");
  calls("positional", { ...number("A report adds a setup allowance. What total in minutes reaches print?", 14,
    "minutes receives 9 and setup receives the explicit 5. Add 9 + 5 = 14."),
    code: "def total(minutes, setup=3):\n    return minutes + setup\nprint(total(9, 5))", scenarioType: "code" });
  calls("side-effect", choice("Two clients need to reuse a policy in a script and a web handler. Which choices give the policy a pure interface? Select all that apply.", [2, 3], [
    ["Append each decision to a global list as the function runs.", "Each call changes visible state."],
    ["Pass both wait and cutoff into the comparison.", "Explicit inputs avoid a changing configuration lookup."],
    ["Return the decision and let each client display it.", "The calculation has no output side effect."]
  ], "A pure comparison can be tested without capturing output or resetting shared state.", { scenarioType: "design" }));
  calls("duplicate", choice("Given def due(wait, limit=10), what happens when the worker calls due(9, 10, limit=11)?", 3, [
    ["The latest assignment wins and limit is 11.", "Function binding rejects conflicting arguments."],
    ["limit is 10 and Python ignores the keyword.", "Python checks all supplied arguments."],
    ["TypeError before the body runs.", "The second positional value and the keyword both supply limit."]
  ], "Map every argument to its parameter before tracing the body.", { scenarioType: "debugging" }));
  calls("keywords", { ...number("A deadline tool reports a signed difference. What value reaches print?", -3,
    "The names bind actual to 6 and allowed to 9. Compute 6 − 9 = −3."),
    code: "def difference(actual, allowed):\n    return actual - allowed\nprint(difference(allowed=9, actual=6))",
    inputLabel: "Enter a signed whole number", scenarioType: "code", difficulty: "intermediate" });
  calls("print", truth("A function contains only print(True). After passed = check() where check is this function, passed holds True.", false,
    "The printed text and the result returned to the caller are different.", "The call reaches the end and returns None.", "Use return True when another decision needs the Boolean."));
  calls("early", { ...number("A ticket handler protects the pending path. What result reaches print?", 0,
    "The first return runs and ends the function before the final return."),
    code: "def charge(wait):\n    if wait is None:\n        return 0\n    return 5\nprint(charge(None))", scenarioType: "code" });
  calls("local", truth("A function rebinds its local parameter wait to 0. After calling it with minutes bound to the integer 12, the caller's minutes still refers to 12.", true,
    "Only the local binding changes.", "Rebinding a local parameter leaves the caller's name alone.", "Return the new value and assign it in the caller if the caller needs it."));

  const lifetime = concept("rule-lifetime", "Scope and default evaluation",
    "A default list is allocated when def runs. Calling the function twice with the argument omitted can edit the same object twice. Choose None and allocate inside the function to start each omitted list fresh.");
  lifetime("shared", { ...number("Which length is printed when the operator revisits the first shift?", 2,
    "The first append leaves [3]. The second appends 8 to the same default list, so first now has two entries."),
    code: "def log(wait, rows=[]):\n    rows.append(wait)\n    return rows\nfirst = log(3)\nlog(8)\nprint(len(first))",
    difficulty: "intermediate", scenarioType: "debugging" });
  lifetime("empty", choice("A caller passes its own empty list and expects the function to append to it. Why does the caller see no update?", 1, [
    ["The empty list tests false so a different list receives the append.", "The local variable is rebound inside the conditional."],
    ["Python copies all mutable arguments before the call.", "Parameters can refer to the caller's objects."],
    ["append returns a new list.", "append mutates a list and returns None."]
  ], "Check rows is None so an explicitly supplied empty list retains its identity.", {
    difficulty: "advanced", scenarioType: "debugging",
    code: "def add(rows=None):\n    if not rows:\n        rows = []\n    rows.append(4)\nitems = []\nadd(items)"
  }));
  lifetime("saved", { ...number("A billing helper combines its original default and the active module value. What integer reaches print?", 13,
    "The default stores 5 during definition. The global lookup at call time sees 8. Add 5 + 8 = 13."),
    code: "fee = 5\ndef combined(base=fee):\n    return base + fee\nfee = 8\nprint(combined())", difficulty: "intermediate", scenarioType: "code" });
  lifetime("unbound", choice("Why does this local counter fail?", 2, [
    ["The module cannot bind total before the definition.", "Definitions can follow earlier assignments."],
    ["Assignment makes total local in bump, so its first read has no local value.", "Python raises UnboundLocalError."],
    ["Returning an integer requires a type annotation.", "No annotation is required."]
  ], "Accept total as a parameter and return the incremented value.", { scenarioType: "debugging", code: "total = 0\ndef bump():\n    total = total + 1\n    return total\nbump()" }));
  lifetime("repeat", truth("Restarting the interpreter between each single call can hide a mutable-default bug that appears in a long-running process.", true,
    "A fresh definition recreates the default.", "The leak requires repeated use of the same function object.", "Exercise two independent batches sequentially in one test."));
  lifetime("scope", { ...number("What value does the module print after the local adjustment?", 4,
    "The parameter takes 4, then the local binding changes to 8. The returned result is discarded. The module binding remains 4."),
    code: "quota = 4\ndef revise(quota):\n    quota = quota * 2\n    return quota\nrevise(quota)\nprint(quota)", difficulty: "intermediate", scenarioType: "code" });
  lifetime("explicit", { ...number("How many entries remain in the default queue after this mixture of calls?", 2,
    "Only a and c are appended to the shared default queue. The explicitly supplied list gets b."),
    code: "def push(item, queue=[]):\n    queue.append(item)\n    return queue\npush('a')\npush('b', [])\nprint(len(push('c')))",
    scenarioType: "code", difficulty: "advanced" });

  const closures = concept("rule-closures", "Closures and decorator calls",
    "Two calls to make_rule(6) and make_rule(9) keep independent cutoff bindings. A decorator can wrap each rule once and skip it for None while forwarding the result for completed waits.");
  closures("factory", { ...number("A team creates independent adjustment rules. What total appears?", 25,
    "first keeps 2 and second keeps 7. Their results are 8 + 2 = 10 and 8 + 7 = 15. Add 10 + 15 = 25."),
    code: "def make(extra):\n    def apply(x):\n        return x + extra\n    return apply\nfirst = make(2)\nsecond = make(7)\nprint(first(8) + second(8))",
    difficulty: "intermediate", scenarioType: "code" });
  closures("loop", { ...number("The two saved rules run only after the loop ends. What total do they produce?", 18,
    "The functions share the binding step, whose final value is 8. Both calls add 1 + 8 = 9, so the sum is 18."),
    code: "def build():\n    rules = []\n    for step in [2, 8]:\n        def add(x):\n            return x + step\n        rules.append(add)\n    return rules\nprint(sum([rule(1) for rule in build()]))",
    difficulty: "advanced", scenarioType: "debugging" });
  closures("decorate", choice("A decorator logs once when it receives a function. Its wrapper logs once for each call. One decorated definition executes and then the worker calls it four times. How many logs of each kind appear?", 2, [
    ["Four definition logs and four call logs", "The definition executes only once."],
    ["One definition log and four call logs", "Decoration occurs when defining the function, then each call enters the wrapper."],
    ["One definition log and one call log", "The wrapper runs on every call."]
  ], "Separate the decoration step from the later work performed by the replacement function."));
  closures("pending", number("A wrapper skips only None and calls a validation function once for every other input. For [None, 0, 3, None, 7, 0], how many validation calls occur?", 4,
    "Two of six inputs are pending. Both zeros are completed. Subtract 2 from 6 to obtain 4."));
  closures("metadata", truth("A wrapper calls its predicate but forgets to return the result. Adding @wraps(predicate) alone restores that missing return value.", false,
    "wraps preserves information about the wrapped callable.", "The wrapper still reaches the end and returns None.", "Write return predicate(minutes) on the delegated path."));
  closures("return", choice("A cutoff factory defines qualifies(wait) inside it. The caller wants to supply a wait later. What should the factory return?", 1, [
    ["return qualifies", "This hands the caller the function object."],
    ["return qualifies()", "This invokes it immediately without a wait."],
    ["return qualifies(0)", "The result is a decision for a specific wait."]
  ], "Delay argument binding for wait until the caller has the observation."));
  closures("policy", choice("A rule-building loop gives all queues the last cutoff. Which changes preserve separate integer cutoffs? Select all that apply.", [1, 3], [
    ["Create a new factory call for each cutoff.", "Distinct calls establish separate local bindings."],
    ["Change the spelling of the single loop variable consistently.", "The functions still read the same binding."],
    ["Define each rule with its current cutoff saved as a default and call it with only the wait.", "Each definition evaluates its own default."]
  ], "Either isolate the binding or store that iteration's value when defining the rule.", { scenarioType: "design" }));

  const stream = concept("rule-stream", "Lazy evaluation and iterator state",
    "For a generator yielding 4, 6 and 9, next consumes 4. A following list call gets [6, 9] and a second list call gets []. Recreate the pipeline from a replayable input for a second pass.");
  for (const [id, waits, cutoff, consumer, result, steps, difficulty] of [
    ["first", [1, 4, 6], 4, "print(next(stream))", 4, "Skip 1, accept equality at 4 and pause.", "beginner"],
    ["rest", [2, 5, 5, 7], 5, "next(stream)\nprint(sum(stream))", 12, "Consume the first 5. The second 5 and 7 remain. Add them to get 12.", "intermediate"],
    ["twice", [0, 5, 10], 0, "list(stream)\nprint(len(list(stream)))", 0, "The first list exhausts the iterator. The next list has length zero.", "intermediate"],
    ["fallback", [1, 2, 3], 4, "print(next(stream, -1))", -1, "Every value fails the cutoff, so next supplies its fallback −1.", "intermediate"],
    ["iterator", [3, 5, 6], 3, "cursor = iter(stream)\nnext(cursor)\nprint(next(stream))", 5, "iter returns this same generator. The first call consumes 3, leaving 5 as the next result.", "advanced"],
    ["second", [1, 8, 3, 10, 12], 8, "next(stream)\nprint(next(stream))", 10, "The first request finds 8. Resume after it, skip 3 and yield 10.", "intermediate"],
    ["preview", [0, 2, 0, 4], 0, "first = next(stream)\nprint(len(list(stream)))", 3, "The valid zero consumes one observation. Three more qualify, including the second zero.", "beginner"]
  ]) {
    stream(id, {
      ...number("What integer does this report consumer print? sum adds the remaining values.", result, steps, "Enter an integer"),
      code: `def select(waits):\n    for wait in waits:\n        if wait >= ${cutoff}:\n            yield wait\nstream = select([${waits.join(", ")}])\n${consumer}`,
      difficulty, scenarioType: "code"
    });
  }
  stream("validation", truth("A generator validates each record as it visits it. A successful first yield proves the entire file is valid.", false,
    "Rows after the first match may still fail.", "Only the visited prefix has been checked.", "Consume the full required input successfully before publishing a final report."));

  const modules = concept("rule-package", "Import boundaries and package execution",
    "Running python3 -m reply_rules from the parent loads the package and executes __main__.py. Importing reply_rules.rules lets tests use the calculation without starting the report.");
  modules("module", choice("You are in the folder containing a package named audits with __init__.py and __main__.py. Which command runs its package entry point with package context?", 2, [
    ["python3 audits/__init__.py", "This targets the initialiser file."],
    ["python3 -m audits", "Python locates the package and executes its __main__ module."],
    ["python3 -c 'import audits'", "Importing the package alone runs its initialisation."]
  ], "Run the package by name from its parent directory.", { difficulty: "beginner" }));
  modules("isolate", choice("Importing a helper module tries to open today's missing export. Which changes let tests use the helper without the export? Select all that apply.", [1, 3], [
    ["Move the file read into the command entry point.", "Importing the helper need only define the calculation."],
    ["Change the top-level read from a relative to an absolute path.", "The module still requires the live input."],
    ["Pass synthetic observations directly into the calculation in tests after isolating input code.", "Tests can control the data and expected decision."]
  ], "Keep the external source outside the reusable transformation.", { scenarioType: "design" }));
  modules("cache", truth("Two ordinary import statements for the same module name in one Python process, without reload or cache changes, run the module's top-level print twice.", false,
    "The second import can reuse the loaded module.", "The module is normally initialised once for that name.", "Call a function explicitly for work that must repeat."));
  modules("guard", choice("A module has def main() and a call to main() under if __name__ == '__main__'. An ordinary import by module name succeeds silently. What should be expected?", 3, [
    ["main does not exist until the script runs directly.", "The definition executed at import time."],
    ["The guarded call ran and its output was automatically hidden.", "The ordinary import name makes the guard false."],
    ["The function is available and the guarded call was skipped.", "The importer can now call it explicitly."]
  ], "Trace module definitions separately from the guarded program start."));
  modules("relative", choice("A package's __main__.py uses from .rules import late. Running the file directly loses the package context. What is the first fix to try?", 1, [
    ["From the package's parent run python3 -m followed by the package name.", "The leading dot can resolve relative to the containing package."],
    ["Remove the initialiser and run the same file by path.", "This does not give the script the needed package context."],
    ["Move the import below the call to late.", "The name would be read before the import."]
  ], "Let the interpreter locate the package before resolving its sibling module.", { scenarioType: "troubleshooting" }));
  modules("substitute", number("A test substitute counts calls and returns True each time. A wrapper calls it twice per nonpending input by mistake. The batch contains None, 0, 4 and 6. How many calls should the substitute record for this faulty run?", 6,
    "Three records reach the substitute. Multiply 3 by 2 to get 6 calls. A result-only test could still see three accepted records."));
  modules("test", choice("Direct comparisons pass, but the installed reporting command prints an extra heading before every run. Which additional test best exposes this output problem?", 2, [
    ["Test one more cutoff value.", "The comparison can pass even with faulty display logic."],
    ["Start the package in a fresh process and compare its full output with the expected lines.", "This exercises initialisation and display together."],
    ["Check only the process exit status.", "An extra line can appear during a successful run."]
  ], "Check the boundary that exhibits the failure.", { scenarioType: "troubleshooting" }));
}
