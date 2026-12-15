export const lesson = {
  id: "python-debugging",
  title: "Error Handling and Debugging",
  prerequisites: [
    "Complete 2.3 and 2.4. Recall that a function call has its own local names, a method receives an instance, and a data class can describe a return value with several fields.",
    "Trace a loop over strings. Recall that int('30') converts text to a whole number and that None can represent an unavailable measurement."
  ],
  objectives: [
    "Reproduce a failure, read the traceback and use the debugger to identify the first incorrect state.",
    "Distinguish bad row data from broken program logic or a failed source, and catch each error at a boundary that can act on it.",
    "Control resource lifetime on return and failure. Separate diagnostic evidence from the report.",
    "Write tests for successful results, failure paths, invariants and input boundaries."
  ],
  html: `
<h2 id="debug-trace">A report disappears after the second ticket</h2>
<p>The review desk needs the average wait in minutes to plan tomorrow's shift. The source sends one observation per line. The first says 30 and the next says “late”. The scheduled job exits without a report. A colleague fixes the crash by treating any failure as zero. Now the dashboard suggests an improvement in service even though the team handled exactly the same cases. We need to find the failure and agree what results the evidence supports.</p>
<p>Save <a href="./examples/phase-02/debug_waits.py" download>debug_waits.py</a> and <a href="./examples/phase-02/test_debug_waits.py" download>test_debug_waits.py</a> in one folder. In a terminal there, run <code>python3 debug_waits.py --reproduce</code>. On Windows use <code>py -3</code> in place of <code>python3</code>. This mode runs the original function on four synthetic lines. The expected outcome is a failure. Keep the traceback, exact command and Python version for comparison after your investigation.</p>
<pre><code>def original(lines):
    total = 0
    for line in lines:
        total += int(line)
    return total</code></pre>
<p>Identify the stage first. A <strong>syntax error</strong> means Python could not parse the source into instructions. Remove the colon after the loop header in a copy and run it. Python flags the incomplete header before executing that script. Check the marked position and the line before it, especially for a missing quote or closing bracket. Restore the colon. A <strong>runtime exception</strong> reports a problem encountered while executing a valid instruction. This run reaches the conversion and fails there. A <strong>logic error</strong> can produce an ordinary result with the wrong meaning. Zero-filling an unknown wait is an example. You need a comparison with an independently determined result to catch it.</p>
<pre tabindex="0"><code>Traceback (most recent call last):
  File "debug_waits.py", line 85, in &lt;module&gt;
    print(original(lines))
  File "debug_waits.py", line 16, in original
    total += int(line)
ValueError: invalid literal for int() with base 10: 'late\\n'</code></pre>
<p>This is an excerpt. Line numbers can move after edits. A <strong>traceback</strong> lists the active calls leading to a failure. Each call has a frame holding its local values and its place in the program. Read the final line for the exception type and message. Read the last frame for the failing expression. Walk up to see who supplied its input. The outer call was waiting for <code>original</code> to return a value before <code>print</code> could run. Inside the loop, Python needed the value of <code>int(line)</code> before it could add and assign. The letters fail decimal conversion. The trailing <code>\\n</code> represents a newline. It also occurred on the first line, which converted successfully.</p>
<table>
  <caption>Choose the next experiment from the failing expression</caption>
  <thead><tr><th scope="col">Expression</th><th scope="col">Exception</th><th scope="col">Hypothesis to test</th></tr></thead>
  <tbody>
    <tr><td>int("late")</td><td>ValueError</td><td>Text is allowed, but its value fails conversion. Compare with "30".</td></tr>
    <tr><td>int(None)</td><td>TypeError</td><td>The object has an incompatible type. Trace where None entered.</td></tr>
    <tr><td>{}["minutes"]</td><td>KeyError</td><td>The dictionary lacks a required key. Inspect the producer's field names.</td></tr>
    <tr><td>[][0]</td><td>IndexError</td><td>The sequence is empty. Determine whether zero rows is legitimate.</td></tr>
    <tr><td>0 / 0</td><td>ZeroDivisionError</td><td>No eligible observations reached the average. Decide what to report.</td></tr>
  </tbody>
</table>
<p>A type gives a starting hypothesis. A ValueError from a broken configuration could require refusing the entire run. Record which operation actually raised it. [<a href="https://docs.python.org/3.14/tutorial/errors.html">Python's errors and exceptions tutorial</a>]</p>

<h2 id="debug-reproduce">Reduce the case and inspect the live frame</h2>
<p>A <strong>minimal reproducer</strong> is a small program and input that still exhibit the failure of interest. Work in a copy. Record the starting settings, working directory, interpreter, expected result and actual output. Replace the live feed with a list. First call <code>original(["30", "late"])</code>. If that still fails, try <code>original(["late"])</code>. The exception persists, so earlier state is unnecessary for reproducing the conversion. Keep the two-line example to investigate whether earlier work survives. Compare with <code>original(["30", "0"])</code>, which must return 30. Changing a single factor at a time gives a direct comparison.</p>
<p>A <strong>debugger</strong> pauses execution so you can inspect a frame. Try the built-in Python debugger on this local fixture. Enter the first command at the shell. Enter each following command at the <code>(Pdb)</code> prompt. Stop after <code>p total</code> and predict whether the failing line has been added yet.</p>
<pre><code>python3 -m pdb debug_waits.py --reproduce
break original
continue
next
next
next
next
p line
p total
where
quit</code></pre>
<ol>
  <li>The breakpoint asks for a pause when execution reaches the function. Continue runs to the first body line, before the assignment.</li>
  <li>Each <code>next</code> executes the current line and stops at the next traceable line in this frame. The first initialises the total. The second binds the first line. The third adds 30. The fourth advances the loop to the second line.</li>
  <li>On the supplied Python 3.14 example, <code>p line</code> shows <code>'late\\n'</code> and <code>p total</code> shows 30. The next conversion would fail. Use the line displayed at each pause to orient yourself after edits. <code>where</code> lists the stack of calls. <code>up</code> inspects a caller, <code>down</code> moves back toward the current operation, and <code>step</code> can enter a called Python function.</li>
</ol>
<p>Alternatively put <code>breakpoint()</code> just above the conversion in a scratch copy. Under the default configuration it starts the debugger there. Inspecting <code>line</code> is a read. Calling <code>next(lines)</code> in the debugger could consume a record and change the result. Work with synthetic data, remove temporary stops and rerun from the beginning before accepting the fix. [<a href="https://docs.python.org/3.14/library/pdb.html">Python debugger commands</a>]</p>

<h2 id="debug-handle">Catch the condition you can recover from</h2>
<p>Define a policy before editing. The source must yield strings representing modest whole-minute waits. Use Python's decimal <code>int</code> conversion, which accepts surrounding whitespace, a sign and underscores between digits. Keep zero. Reject a negative result or failed conversion and count the rejection. A non-text object means the producer broke the interface. A read failure means some rows may never have arrived. In either situation stop and surface the failure. The average describes accepted observations only. If long waits are especially likely to arrive as “late”, this average can understate delays. Always send the counts with it.</p>
<pre><code>class InvalidWait(ValueError):
    """A supplied text value does not represent an allowed waiting time."""

def parse_wait(line):
    if not isinstance(line, str):
        raise TypeError("expected a text line")
    try:
        minutes = int(line)
    except ValueError as cause:
        raise InvalidWait("expected an integer") from cause
    if minutes &lt; 0:
        raise InvalidWait("negative wait")
    return minutes</code></pre>
<p>Recall <a href="?lesson=python-objects#desk-inheritance">inheritance</a>. An exception is an object. The class <code>InvalidWait</code> specialises ValueError, giving the caller a precise recovery signal. <code>raise</code> interrupts ordinary execution and starts the search for a matching handler. The <code>try</code> block limits the operations under consideration. The <code>except</code> clause handles the named class and its subclasses, binding the exception to <code>cause</code> inside the handler. The phrase <code>from cause</code> preserves the original exception as the direct cause of the new one. A debugger can inspect both. A bare <code>raise</code> inside a handler rethrows the current exception when the caller must handle it.</p>
<p>Only the conversion belongs inside that first try block. A ValueError raised later by an unrelated operation should keep its original meaning. When several handlers could match, the first matching one runs. Place a specific subclass before its parent. A broad <code>except Exception</code> around the entire loop can hide a bug and abandon the rest of the stream. An outer application boundary can record an unexpected failure and rethrow it.</p>
<p>Try this loop with the parser above. The named logger sends warnings to a diagnostic channel. We will configure and test it below.</p>
<pre><code>import logging

logger = logging.getLogger("wait_audit")
lines = ["30", "late", "0", "15"]
total = valid = rejected = seen = 0
for line in lines:
    seen += 1
    try:
        minutes = parse_wait(line)
    except InvalidWait as error:
        rejected += 1
        logger.warning("row %d rejected (%s)", seen, error)
    else:
        total += minutes
        valid += 1
assert valid + rejected == seen</code></pre>
<p>The loop surrounds each individual conversion with a handler. The <code>else</code> suite runs only after the try suite finishes normally. If the current assignment fails, a previous iteration's value can still be bound to <code>minutes</code>. Putting the addition in the else block avoids counting that stale value again. An error in the addition itself escapes this handler. If the iterator fails while obtaining a new line, the body never starts for that line. The read error travels to the caller.</p>
<table>
  <caption>Account for each source line</caption>
  <thead><tr><th scope="col">Line</th><th scope="col">Path</th><th scope="col">Total minutes</th><th scope="col">Valid</th><th scope="col">Rejected</th></tr></thead>
  <tbody>
    <tr><td>30</td><td>Success</td><td>0 + 30 = 30</td><td>1</td><td>0</td></tr>
    <tr><td>late</td><td>InvalidWait</td><td>30</td><td>1</td><td>1</td></tr>
    <tr><td>0</td><td>Success</td><td>30 + 0 = 30</td><td>2</td><td>1</td></tr>
    <tr><td>15</td><td>Success</td><td>30 + 15 = 45</td><td>3</td><td>1</td></tr>
  </tbody>
</table>
<p>Check the invariant. Three valid plus one rejected equals four seen. The arithmetic mean is the sum divided by the number of included measurements. Divide 45 minutes by 3 valid tickets to get 15 minutes per valid ticket. Filling “late” with zero gives 45 divided by 4, or 11.25 minutes. That is 15 − 11.25 = 3.75 minutes lower. An all-invalid feed has a valid count of zero. The example returns <code>None</code> for the unavailable mean. A valid feed containing only one zero yields 0 ÷ 1 = 0 minutes. Those cases call for different operational responses.</p>

<h2 id="debug-ownership">Release what the operation owns</h2>
<p>A source can hold an operating system resource such as an open file. Repeated failures can exhaust the available handles. The code that acquires a resource should define who releases it. Here <code>summarise</code> borrows an iterable. Its caller might want to use that object again. The wrapper creates its own source by calling an injected factory named <code>acquire</code>. It owns the result. The example uses <code>StringIO</code>, a file-like object that reads from text held in memory. It supports the same iteration and close checks without requiring a real file.</p>
<p>For the next two wrappers, import the full version of the loop from the downloaded file. It returns a Summary data class with the three counters. The factory <code>sample</code> returns a fresh <code>StringIO</code> containing the four lines on each call. Pass <code>sample</code> itself so the wrapper controls when it opens the source. [<a href="https://docs.python.org/3.14/library/io.html#io.StringIO">In-memory text streams</a>]</p>
<pre><code>from debug_waits import sample, summarise

def run_manual(acquire):
    source = acquire()
    try:
        return summarise(source)
    finally:
        source.close()</code></pre>
<figure><pre tabindex="0">acquire fails ────────────────────────→ caller receives error
acquire succeeds → summarise
                      ├─ summary ready ─→ close → return summary
                      └─ error pending ─→ close → propagate error</pre>
<figcaption>After successful acquisition both exits pass through cleanup. The diagram assumes closing succeeds.</figcaption></figure>
<p>The <code>finally</code> clause executes as Python leaves the protected block, including during a return or a raised exception. The return expression is evaluated first. If closing succeeds, the pending return or failure continues. A new exception raised by close can become the visible failure, with the earlier one retained as context. Inspect the whole exception chain. A return in finally can discard the earlier outcome, so keep the decision outside cleanup. Acquiring before try avoids referring to an unassigned source when acquisition itself fails. An acquisition function that creates several resources must clean up any partial success it owns.</p>
<pre><code>from contextlib import closing

def run(acquire):
    with closing(acquire()) as source:
        return summarise(source)

print(run_manual(sample))
print(run(sample))</code></pre>
<p>A <strong>context manager</strong> supplies entry and exit behaviour for a <code>with</code> block. The value supplied on entry is bound after <code>as</code>. Here <code>closing</code> arranges a call to the source's close method on exit and lets errors continue. Other context managers can define different exit behaviour. Ordinary files already support <code>with</code> directly. Lesson 2.6 uses that simpler form. Neither wrapper can guarantee cleanup after a sudden loss of power. [<a href="https://docs.python.org/3.14/library/contextlib.html#contextlib.closing">contextlib.closing</a>]</p>

<h2 id="debug-evidence">Make the fix observable and keep it working</h2>
<p>Start with a hand check. Predict <code>summarise(["0", "bad", "8"])</code>. You should get a total of 8 with two valid and one rejected, so the average is 4. A hard-coded result of 15 would pass the first fixture and fail this one. Put independently chosen expectations in a <strong>unit test</strong>, a small repeatable check of one behaviour. A test retained to detect a returning failure is a regression test.</p>
<pre><code>import unittest
from debug_waits import InvalidWait, Summary, parse_wait, summarise

class ReportTests(unittest.TestCase):
    def test_mixed(self):
        with self.assertLogs("wait_audit", level="WARNING") as captured:
            result = summarise(["0", "bad", "8"])
        self.assertEqual(result, Summary(8, 2, 1))
        self.assertEqual(result.average(), 4)
        self.assertEqual(len(captured.output), 1)

    def test_negative(self):
        with self.assertRaises(InvalidWait):
            parse_wait("-1")</code></pre>
<p>The standard <code>unittest</code> runner finds methods beginning with <code>test</code> on a TestCase subclass. Arrange the input, act once and check observable outcomes. <code>assertEqual</code> compares actual and expected values. The data class comparison checks every field. <code>assertRaises</code> fails if the protected call succeeds. An unexpected unrelated exception surfaces as an error. Restrict the block to the call under test so that a failing setup cannot satisfy it accidentally. The downloadable suite also makes a source fail partway through iteration. It checks that the error reaches the caller and that both wrappers close the source. [<a href="https://docs.python.org/3.14/library/unittest.html">unittest assertions and log capture</a>]</p>
<p>Inside the implementation, <code>assert valid + rejected == seen</code> checks a programmer's assumption and raises AssertionError if it fails in the normal interpreter. Optimised Python can omit these statements. Use explicit checks and raise for input validation, and keep state changes outside assert expressions. The unittest comparison methods are ordinary calls and still execute under optimisation. [<a href="https://docs.python.org/3.14/reference/simple_stmts.html#the-assert-statement">Python assertion semantics</a>]</p>
<p><strong>Logging</strong> records diagnostic events separately from the report. The module calls <code>logging.getLogger("wait_audit")</code> to name the source. In this fresh process the application selects a minimum level with <code>logging.basicConfig(level=logging.WARNING)</code>. At this setting debug and informational messages are filtered out. The warning supplies the row position for <code>%d</code>, a decimal integer, and a controlled reason for <code>%s</code>, a string. The console handler normally writes to the diagnostic stream. The printed report goes to standard output. Their relative display order can vary. An unexpected error may warrant <code>logger.exception</code> inside a handler when a traceback can be recorded safely. Exception text and chained causes can reveal raw data. Here the routine warning records only the controlled outer message. [<a href="https://docs.python.org/3.14/library/logging.html">Python logging levels and exception details</a>]</p>
<pre><code>python3 debug_waits.py
python3 -m unittest -v test_debug_waits
python3 -O -m unittest test_debug_waits</code></pre>
<p>Expect a warning for row 2, <code>Summary(total=45, valid=3, rejected=1)</code> and <code>Average minutes: 15.0</code>. Both test runs should report eight tests and OK. Over n lines of bounded size, the scanner makes n conversions and uses a fixed number of counters. A log per bad row can still grow as large as the input. In a large job, count every failure by category and retain a limited sample of safe diagnostics. Escalate if the rejection rate makes a report unsuitable for its decision.</p>
<h3>Repair and extend the report</h3>
<ol>
  <li>In a scratch copy of <code>summarise</code>, move <code>total += minutes</code> just below the entire try/except/else statement, still inside the loop. Leave <code>valid += 1</code> inside else. Trace the original fixture. Try an invalid first row too. Explain why these failures differ and restore the code.</li>
  <li>Add a test for a rejected final line following one valid zero. Check the average and the rejected count. Run the suite with and without optimisation.</li>
  <li>A manager requires a hold when more than one in four rows fails or when there are zero rows. Implement a pure decision on Summary. Test exactly one rejection among four, two among five, all bad and empty. Keep the hold decision separate from the valid-row average.</li>
</ol>
<details><summary>Check your repair and decision rule</summary>
<p>On row 2 the stale 30 is added again. The final total becomes 30 + 30 + 0 + 15 = 75. With a bad first row there is no previous local value and Python raises UnboundLocalError. Return the addition to the success branch. A valid zero followed by a rejection must give zero average and one rejection.</p>
<pre><code>from debug_waits import Summary

def hold(report):
    seen = report.valid + report.rejected
    return seen == 0 or 4 * report.rejected &gt; seen

for report in [Summary(45, 3, 1), Summary(45, 3, 2),
               Summary(0, 0, 1), Summary(0, 0, 0)]:
    print(hold(report))</code></pre>
<p>For a positive seen count, multiply both sides of rejected ÷ seen &gt; 1 ÷ 4 by four times seen. This gives the exact integer comparison above. Four times one equals four, so the first case passes through. Eight exceeds five in the second case. Expect False, True, True, True.</p></details>
<h2 id="debug-revision">Revision sheet</h2>
<ul>
  <li>Locate the failing operation. Compare a minimal failing input with a nearby success and inspect the first unexpected value.</li>
  <li>Catch a precise exception around the operation that can raise it. Preserve the original cause when translating errors.</li>
  <li>Assign cleanup to the owner. Test successful return, failed work and resource release separately.</li>
  <li>Count valid and rejected rows. Report an unavailable result explicitly. Keep validation active under optimisation and test both boundary values and diagnostics.</li>
</ul>`
};
