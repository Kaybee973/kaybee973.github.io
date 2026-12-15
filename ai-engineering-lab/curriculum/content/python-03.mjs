export const lesson = {
  id: "python-functions",
  title: "Functions, Modules and Packages",
  prerequisites: [
    "Review 2.1 for the order of execution, comparisons and indentation.",
    "Use 2.2 to predict what happens when two names share a list and to distinguish a pending reply from zero minutes."
  ],
  objectives: [
    "Trace a function call from argument binding to the value returned. Locate accidental shared state and visible side effects.",
    "Create independent cutoff rules with closures, then adapt their input contract using a decorator.",
    "Trace a generator one request at a time and explain the cost and failure timing of a lazy pipeline.",
    "Package the calculation so tests can import it without running the report."
  ],
  html: `
<h2 id="rule-call">Give a calculation a contract</h2>
<p>The support team now runs a web report with a ten-minute cutoff and a mail report with a twelve-minute cutoff. The dashboard and the command-line script each contain their own comparison. Someone fixes the dashboard to include equality. The script still uses a strict comparison, leaving a ten-minute ticket out of its totals. Put the policy in one place, give callers the result and let each caller decide how to present it. For now assume both inputs are validated whole minutes.</p>
<pre><code>def late(minutes, cutoff=10):
    return minutes &gt;= cutoff

print(late(10))
print(late(10, 12))
print(late(cutoff=8, minutes=9))</code></pre>
<p>Executing <code>def</code> creates a <strong>function</strong>, a callable object, and binds it to the name <code>late</code>. The body waits for a call. The names inside the definition's parentheses are <strong>parameters</strong>. The values supplied in a call are <strong>arguments</strong>. When Python reaches <code>late(10, 12)</code>, it evaluates the arguments and creates a new working context called a <strong>frame</strong>. The first positional argument supplies minutes and the second supplies cutoff. Names bound in this call are local to the frame. A keyword argument such as <code>cutoff=8</code> supplies a parameter by name. The default 10 applies when cutoff is omitted.</p>
<table><caption>The caller waits for each comparison before printing</caption>
<thead><tr><th scope="col">Call</th><th scope="col">Local names</th><th scope="col">Expression evaluated</th><th scope="col">Value returned</th></tr></thead>
<tbody><tr><td>late(10)</td><td>minutes 10, cutoff 10</td><td>10 ≥ 10</td><td>True</td></tr><tr><td>late(10, 12)</td><td>minutes 10, cutoff 12</td><td>10 ≥ 12</td><td>False</td></tr><tr><td>late(cutoff=8, minutes=9)</td><td>minutes 9, cutoff 8</td><td>9 ≥ 8</td><td>True</td></tr></tbody></table>
<p><code>return</code> evaluates its expression, ends this call and sends the value to the waiting caller. So the first print behaves like <code>print(True)</code>. Giving <code>late()</code> no minutes raises TypeError. So does <code>late(5, 8, cutoff=9)</code> because two arguments target cutoff. Read the error before inspecting the body. Argument binding may have failed before the comparison ran. <a href="https://docs.python.org/3.14/tutorial/controlflow.html#defining-functions">Defining and calling functions</a></p>
<p>A <strong>pure function</strong> gives the same result for the same inputs and has no observable side effects. The small comparison above is pure for these integer inputs. Printing, writing a file or appending to a caller's list are side effects. Keep output at the boundary so another application can reuse the decision. Replace the return statement with <code>print(minutes &gt;= cutoff)</code> and call <code>result = late(12)</code>. True is displayed but the function reaches its end and returns None. A caller checking <code>if result</code> would treat this as false. Test what the caller receives.</p>

<h2 id="rule-lifetime">Trace the lifetime of a name and a default</h2>
<p><strong>Scope</strong> describes where a name is visible. For ordinary functions, look for a local name, then names in enclosing function scopes, then the module's global names and finally built-ins such as len. A module is one unit of Python code, often a file. A local parameter called cutoff can hide a global name with the same spelling. Each call normally gets its own local bindings. Objects passed through those bindings can be shared.</p>
<pre><code>threshold = 10

def compare(wait, limit=threshold):
    return wait &gt;= limit, wait &gt;= threshold

threshold = 15
print(compare(12))</code></pre>
<p>When Python executes the definition, it evaluates the default expression and saves a reference to 10. Later, rebinding the module name to 15 changes what a lookup of <code>threshold</code> in the body finds. The omitted limit still supplies 10. The two expressions separated by a comma make a tuple. Compute 12 ≥ 10 and 12 ≥ 15 to get <code>(True, False)</code>. Depending on changeable global configuration makes the result harder to reproduce.</p>
<p>A common debugging trap is <code>total = total + 1</code> inside a function with a module-level total. Assignment normally makes total local throughout that function. Reading it on the right before it has a local value raises <code>UnboundLocalError</code>. A simpler interface is <code>def increment(total):</code> followed by an indented <code>return total + 1</code>. Let the caller store the returned result. <a href="https://docs.python.org/3.14/reference/executionmodel.html#resolution-of-names">Name resolution</a></p>
<pre><code>def record_bad(ticket_id, bucket=[]):
    bucket.append(ticket_id)
    return bucket

first = record_bad("A")
second = record_bad("B")
print(first, second, first is second)</code></pre>
<p>Draw one empty list when the definition runs. The first call binds bucket to it, appends A and returns that list. The name first points to the list containing A. The second call receives the same default object and appends B. Looking at first after both calls now shows <code>['A', 'B']</code>. So does second. The identity test prints True. A report for today's customer could silently contain yesterday's records. This bug can disappear in tests that restart the interpreter after each call.</p>
<pre><code>def record(ticket_id, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(ticket_id)
    return bucket</code></pre>
<p>Here None signals “create a list for this call”. This works because None is never an intended list. Passing an existing list requests an in-place update. Test both paths, including an explicitly supplied empty list. Using <code>if not bucket</code> would replace the caller's empty list. For a version that always leaves the input intact, copy once at the appropriate boundary. Copying the entire growing list on every append repeats work. <a href="https://docs.python.org/3.14/tutorial/controlflow.html#default-argument-values">Evaluation of defaults</a></p>
<details><summary>Predict whether the returned lists will be independent, then run this check</summary>
<pre><code>first = record("A")
second = record("B")
provided = []
third = record("C", provided)
print(first, second, first is second)
print(provided, third is provided)</code></pre>
<p>Expect <code>['A'] ['B'] False</code> and <code>['C'] True</code>. The last identity check can expose a bug even when third contains the right ticket. A caller relying on its original list would miss C if the function had allocated a replacement.</p></details>

<h2 id="rule-closures">Build rules and adapt their behaviour</h2>
<p>The report's next step needs a function that accepts just one wait. We can bind the desired cutoff in advance. A function is a value, so it can be passed into another function or returned. A <strong>closure</strong> is a function that keeps access to bindings from an enclosing function even after that enclosing call returns.</p>
<pre><code>def make_rule(cutoff):
    def qualifies(minutes):
        return late(minutes, cutoff)
    return qualifies

web = make_rule(10)
mail = make_rule(12)
print(web(10), mail(10))</code></pre>
<p>Use the original returning version of late. The first call binds cutoff to 10 and creates a function named qualifies. The return statement hands back the function itself. Writing <code>qualifies()</code> there would try to run it immediately with a missing argument. In the second call, a separate cutoff binding holds 12. When web receives 10 it asks late to compare 10 with 10. Mail asks it to compare 10 with 12. The output is <code>True False</code>.</p>
<figure><pre>make_rule(10) ──→ web  ──→ qualifies using cutoff 10
make_rule(12) ──→ mail ──→ qualifies using cutoff 12
                              ↓
                        shared comparison late</pre>
<figcaption>Two calls of the factory keep two separate bindings. Both functions look up the same comparison in their module.</figcaption></figure>
<p>Closures follow bindings. In the following factory both rule objects refer to the same loop variable. The loop rebinds limit to 12 before either rule is used. As a result both calls compare 10 against 12 and produce False. Creating a fresh factory call for each limit isolates the bindings. <a href="https://docs.python.org/3.14/faq/programming.html#why-do-lambdas-defined-in-a-loop-with-different-values-all-return-the-same-result">Names in functions defined in loops</a></p>
<pre><code>def broken_rules():
    rules = []
    for limit in [10, 12]:
        def rule(wait):
            return wait &gt;= limit
        rules.append(rule)
    return rules

print([rule(10) for rule in broken_rules()])
fixed = [make_rule(limit) for limit in [10, 12]]
print([rule(10) for rule in fixed])</code></pre>
<p>Our completed-wait rule rejects None, yet the input stream contains pending tickets. A <strong>decorator</strong> accepts a function and returns a replacement. Here the replacement is a wrapper that makes a decision about pending tickets and delegates every completed wait. We can build it by hand.</p>
<pre><code>def pending_is_false(rule):
    def checked(minutes):
        if minutes is None:
            return False
        return rule(minutes)
    return checked

eligible = pending_is_false(web)
print(eligible(None), eligible(0), eligible(10))</code></pre>
<p>First we call the decorator once, passing the existing web rule. The returned checked function retains the rule binding. Then we call checked three times. None returns False immediately, 0 reaches web and gives False, and 10 reaches web and gives True. The inner comparison therefore runs twice. The body must return the delegated result or qualifying waits will disappear.</p>
<pre><code>@pending_is_false
def at_least_ten(minutes):
    return minutes &gt;= 10</code></pre>
<p>The <code>@</code> line applies the decorator when the function is defined. For this example, removing that line and adding <code>at_least_ten = pending_is_false(at_least_ten)</code> after the definition gives the same behaviour. By default debugging tools see the wrapper's name checked. The downloadable version imports <code>wraps</code> from the standard module functools and puts <code>@wraps(rule)</code> above the inner definition. This copies descriptive information such as the original name and documentation and links back to the wrapped function. It does not supply any missing validation. The adapter here promises one input. Wrapping functions with other call signatures needs a different design. <a href="https://docs.python.org/3.14/reference/compound_stmts.html#function-definitions">Decorator application</a> · <a href="https://docs.python.org/3.14/library/functools.html#functools.wraps">Function metadata</a></p>

<h2 id="rule-stream">Ask for one result at a time</h2>
<p>Before reading a full export, the operator wants to preview the first late wait. A list comprehension eagerly visits all inputs and stores every match in a single result list. A <strong>lazy</strong> pipeline defers work until a consumer asks for an output. A pipeline is a series of steps where the output of one feeds the next. Our input list supplies waits, the rule selects qualifying waits and a consumer displays them.</p>
<p>An <strong>iterable</strong> supplies an iterator when you call <code>iter</code> on it. An <strong>iterator</strong> keeps track of how far it has advanced. For <code>items = [10, 13]</code> and <code>cursor = iter(items)</code>, two calls to <code>next(cursor)</code> give 10 and 13. Another raises <code>StopIteration</code>, the signal that a for loop uses to end normally. A new <code>iter(items)</code> starts at the beginning of the list. Calling <code>iter(cursor)</code> returns the same iterator at its current position.</p>
<pre><code>def selected(waits, rule):
    for minutes in waits:
        if rule(minutes):
            yield minutes

waits = [None, 0, 10, 13]
stream = selected(waits, eligible)
print(next(stream))
print(list(stream))
print(list(stream))</code></pre>
<p>A function containing <code>yield</code> here is a <strong>generator function</strong>. Calling it creates a generator iterator. The body begins only when asked for a value. A yield delivers that value and suspends the call with its local variables and loop position intact. Resuming continues after that yield. Run the example after defining eligible above.</p>
<table><caption>Demand from the consumer and resulting work</caption>
<thead><tr><th scope="col">Request</th><th scope="col">Input inspected</th><th scope="col">Output and saved position</th></tr></thead>
<tbody><tr><td>Create stream</td><td>No inputs inspected</td><td>Ready to start</td></tr>
<tr><td>next(stream)</td><td>Pending fails, 0 fails, 10 passes</td><td>10, paused at the first yield</td></tr>
<tr><td>list(stream)</td><td>13 passes, then the input ends</td><td>[13], exhausted</td></tr>
<tr><td>list(stream) again</td><td>No further items</td><td>[]</td></tr></tbody></table>
<p>The first request costs three checks here. It could cost the entire batch if no item passes. <code>next(stream, None)</code> supplies a fallback at exhaustion, unambiguous because our rule never yields None. The standard built-in <code>filter(eligible, waits)</code> returns an iterator with the same selection behaviour. Compare <code>list(filter(eligible, waits))</code> with <code>list(selected(waits, eligible))</code> on fresh inputs. Both give [10, 13]. Passing a single already consumed iterator to the second implementation would invalidate the comparison. <a href="https://docs.python.org/3.14/tutorial/classes.html#generators">Iterator and generator mechanics</a> · <a href="https://docs.python.org/3.14/library/functions.html#filter">Built-in filter</a></p>
<p>For <em>n</em> bounded waits and a constant-cost rule, a complete pass performs <em>n</em> checks. The generator needs only a fixed amount of working storage beyond the source and rule. The input list still occupies memory. Turning all results into a list stores one reference for each match. Lesson 2.6 will supply rows from a file so the input can also arrive incrementally. Errors can be delayed. The comparison defined above assumes validated inputs. In the downloadable version below, each comparison checks the wait first. In a feed [12, −1] with cutoff 10, the first wait is yielded before validation reaches the bad second item. Treat a preview as partial and publish a complete report only after consuming and validating all required input.</p>

<h2 id="rule-package">Run the command and test the rule independently</h2>
<p>A <strong>module</strong> has its own collection of names. Importing a file normally runs its top-level statements once per interpreter under that module name, then reuses the loaded module. If a module opened an export or printed a report at the top level, a test importing a function could trigger that work. Group related modules into a <strong>package</strong> and keep the input and display operations in a dedicated entry point.</p>
<p>Return to the reply-lab directory from <a href="?lesson=python-execution#shell-script">2.1</a> and create the package folder with <code>mkdir reply_rules</code> on macOS or Linux, or <code>New-Item -ItemType Directory -Path reply_rules</code> in PowerShell. Keep the terminal in reply-lab. The directory tree below shows where each download goes.</p>
<figure><pre>reply-lab/
    reply_rules/
        __init__.py     regular package initialisation
        rules.py        validation, comparison and selection
        __main__.py     input fixture and printing
    test_reply_rules.py independent caller of rules</pre><figcaption>Save the three package files inside reply_rules and the test in its parent folder. Use two underscores on each side of init and main.</figcaption></figure>
<p>Download <a href="./examples/phase-02/reply_rules/__init__.py" download>__init__.py</a>, <a href="./examples/phase-02/reply_rules/rules.py" download>rules.py</a>, <a href="./examples/phase-02/reply_rules/__main__.py" download>__main__.py</a> and <a href="./examples/phase-02/test_reply_rules.py" download>test_reply_rules.py</a>. Work from reply-lab. The initialiser holds only a description. The tests use <code>from reply_rules.rules import late</code> to bind the exported function locally. Within the package, <code>from .rules import selected</code> starts at the current package. Running an internal file by path can lose that context. Use the package command below. <a href="https://docs.python.org/3.14/tutorial/modules.html#packages">Python packages</a></p>
<pre><code>python3 -c "import reply_rules.rules"
python3 -m reply_rules
python3 -m unittest -v test_reply_rules</code></pre>
<p>The first command executes the quoted Python statement and should finish silently. The second runs the package's __main__ module. Its <code>if __name__ == "__main__":</code> condition selects the direct execution path and calls main. Expect <code>Manual [10, 13]</code> and <code>Library [10, 13]</code>. The third runs eight tests. The example adds <code>require_minutes</code> to reject negative numbers, fractions, Booleans and text. An invalid configured cutoff fails during make_rule. An invalid observed wait fails when consumed. This separation lets the operator diagnose configuration before opening the input.</p>
<p>One test passes a substitute rule made with <code>Mock(return_value=True)</code>. This standard testing tool records calls and gives the chosen result. The test checks zero calls after a pending input and exactly one call with 0 after an immediate reply. The outcome alone could miss a decorator that calls a costly service twice. Another test starts separate Python processes to check import behaviour and the package command. Use fast direct tests for comparisons, then exercise the whole boundary where interaction matters.</p>

<h2 id="functions-practice">Revision and engineering practice</h2>
<p>Trace which code runs at definition, which code runs at the call and which code waits for consumption. A default stores a reference when the definition executes. A closure reads its captured binding when called. A decorator returns the callable clients receive. A generator remembers its position. A package makes these contracts available to multiple callers.</p>
<ol>
<li>Before running it, predict the result of <code>late(12, cutoff=12)</code>. Alter late to use strict greater-than and identify the failing tests. Restore the inclusive policy.</li>
<li>Write a test that calls record twice with no bucket, then once with an empty list supplied by the caller. Check list contents and identity after every call. Try the faulty truth test.</li>
<li>Change the fixture to [None, 7, 12, 12, 15]. Use a cutoff of 12. Predict how many rule calls precede the first yield and what remains afterwards. Count calls to both checked and the wrapped comparison.</li>
<li>Use the <a href="../#lesson/python-data/lab">original task counter starter</a> to implement count_status as a pure function. Run its tests. Decide which work belongs at the program boundary if tomorrow's input comes from a web service.</li>
</ol>
<details><summary>Check after completing the exercises</summary><p>1. Equality qualifies. A strict test breaks the boundary check and removes 10 from the sample report. 2. Separate calls should give independent lists ["A"] and ["B"]. Passing an empty list for "C" should return that very list containing "C". Testing <code>if not bucket</code> would abandon the empty list. 3. Three inputs reach checked before 12 is yielded. Only 7 and 12 reach the comparison. The remaining matches are [12, 15]. Across the full feed there are five wrapper calls and four comparisons. 4. For queued, done, queued, compare the requested status on each valid dictionary and return 2 for queued. Keep retrieval, parsing and display outside the counter. Reuse the counter tests with both sources.</p></details>
`
};
