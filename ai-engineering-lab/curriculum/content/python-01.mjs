export const lesson = {
  id: "python-execution",
  title: "Python Fundamentals and Execution Model",
  prerequisites: [
    "Phase 1. Recall the cutoff rule in Models, Parameters and Algorithms. A ticket exactly on an inclusive cutoff qualifies.",
    "Use a computer on which you can save plain text. You can follow the first example without any packages or earlier Python work."
  ],
  objectives: [
    "Run the same script from two folders and trace the arguments the interpreter receives.",
    "Explain when Python checks syntax, binds a name, chooses a branch and emits output.",
    "Calculate a running report, find a boundary fault and distinguish it from a failed run.",
    "Test a command-line program and save the exact version another engineer can reproduce."
  ],
  html: `
<h2 id="shell-script">Start with a question the shift lead can check</h2>
<p>Support has been testing the router from <a href="?lesson=ai-models-and-training#threshold-example">Phase 1</a>. Before comparing models, you need a baseline for today's service. A ticket counts as late if the first reply took <strong>at least ten minutes</strong>. For each shift the lead wants a count of late replies and a sum of all waits. The sum helps reconcile separate exports. Counting only the long waits in that sum would make one export seem to be missing tickets.</p>
<p>Agree on the inputs first. Each observation is one completed wait in whole minutes, zero or greater. Seven minutes counts as seven even if the reply was quick. Each ticket contributes once. A ticket still waiting has no completed duration. We will keep pending tickets out of this calculation and ask for a separate backlog count. Otherwise an ignored backlog could make a struggling shift look fast. All examples here use invented values.</p>
<p>An <strong>editor</strong> saves the text of your program, called its source. A <strong>terminal</strong> displays a conversation with a running program. Initially that program is often a <strong>shell</strong>, which reads commands and launches other programs. Install <a href="https://www.python.org/downloads/">Python 3</a> and <a href="https://git-scm.com/downloads">Git</a> if needed. Open Terminal on macOS or Linux or PowerShell on Windows. Use an editor that saves plain text. A word processor can add formatting and turn straight quotes into characters Python cannot parse.</p>
<table><caption>Run one command at a time. Use the column for your shell.</caption>
<thead><tr><th scope="col">Purpose</th><th scope="col">macOS or Linux</th><th scope="col">PowerShell</th></tr></thead>
<tbody>
<tr><td>Check for Python 3.11 or newer</td><td><code>python3 --version</code></td><td><code>py -3 --version</code></td></tr>
<tr><td>Check Git</td><td colspan="2"><code>git --version</code></td></tr>
<tr><td>Show the current working directory</td><td><code>pwd</code></td><td><code>Get-Location</code></td></tr>
<tr><td>Create a new folder where you keep projects</td><td><code>mkdir reply-lab</code></td><td><code>New-Item -ItemType Directory -Path reply-lab</code></td></tr>
<tr><td>Enter that folder</td><td><code>cd reply-lab</code></td><td><code>Set-Location reply-lab</code></td></tr>
<tr><td>List saved files</td><td><code>ls</code></td><td><code>Get-ChildItem</code></td></tr>
</tbody></table>
<p>If the shell cannot find the command, reopen it after installation. On Windows, if <code>python --version</code> reports a suitable installation, you can also use <code>python</code>. In all examples replace <code>python3</code> with the command you verified. These early exercises use the standard library included with Python. If choosing a new installation, use Python 3.14 to match the later <a href="?lesson=python-environments#env-interpreters">reporting environment</a>.</p>
<p>The <strong>current working directory</strong> is the starting point for a relative file path. A path gives the route through folders to a file. Save <code>preview.py</code> in reply-lab with the two lines below, then list files and check the exact extension.</p>
<pre><code>4 + 10
print(4 + 10)</code></pre>
<p>At the shell, enter <code>python3 preview.py</code>. You should see one line, <code>14</code>. Launch the interpreter on its own with <code>python3</code>. At the <code>&gt;&gt;&gt;</code> prompt, type just <code>4 + 10</code>. The interactive interpreter displays the result for you. Enter <code>quit()</code> to return to the shell. In a saved <strong>script</strong>, the first line calculates a result and discards it. The second calls a built-in operation, <code>print</code>, with the value to display in parentheses. Interactive experiments are convenient for a single calculation. A script preserves the sequence you can rerun on every shift.</p>
<p>Try <code>cd ..</code> or <code>Set-Location ..</code> in PowerShell to move up one directory. Use <code>python3 reply-lab/preview.py</code> to supply the missing part of the path. Now return to reply-lab using the command in the table. Giving Python a path to a script leaves the process working directory where the shell started it. Files the script opens using relative paths will be sought there unless the program changes directories. This explains many jobs that succeed in an editor and fail when scheduled elsewhere. <a href="https://docs.python.org/3.14/tutorial/interpreter.html">Using the interpreter</a></p>

<h2 id="bind-expressions">Trace the names Python can see</h2>
<pre><code>minutes = 4
earlier = minutes
minutes = minutes + 6
print(earlier, minutes)
print(minutes == 10)</code></pre>
<p>Before running these lines, cover the next paragraph and draw three columns for the line number, <code>earlier</code> and <code>minutes</code>. An <strong>expression</strong> is a piece of code that evaluates to a value. A value lives in an <strong>object</strong> with a type, which determines what operations mean. A name refers to an object. Assigning with <code>=</code> evaluates the right side first and then binds the name on the left to the result.</p>
<ol>
<li>Python binds <code>minutes</code> to the integer 4. An integer represents a whole number.</li>
<li>Looking up <code>minutes</code> gives that same object. Now <code>earlier</code> also refers to 4.</li>
<li>Look up the old 4, add 6 to get 10, then rebind <code>minutes</code> to 10. The integer 4 still exists for <code>earlier</code>. The assignment saved a reference to the result at that moment. It did not install a formula to recalculate later.</li>
<li>The two arguments to <code>print</code> appear separated by a space, giving <code>4 10</code>. A new line follows by default.</li>
<li>The comparison <code>==</code> asks whether two values are equal. The result is a Boolean, either <code>True</code> or <code>False</code>. This time Python prints <code>True</code>.</li>
</ol>
<p>Arithmetic depends on type. Quotes mark text, called a string. <code>"4" + "6"</code> joins two strings and produces <code>"46"</code>. <code>int("4") + 6</code> first converts the text to a whole number and then adds. A mixed expression such as <code>"4" + 6</code> raises <code>TypeError</code>. Python would have to guess between joining and adding. This distinction matters as soon as the numbers come from outside the script.</p>
<figure><pre>saved source     preview.py
      ↓ read and check grammar
compiled code    instructions for the interpreter
      ↓ execute using the current names
running program  look up values → calculate → bind or print
      ↓ end or uncaught failure
shell            receives an exit status</pre>
<figcaption>CPython reads and compiles a script before running that script's instructions. Each fresh command starts with a fresh collection of names.</figcaption></figure>
<p><strong>CPython</strong>, the usual Python implementation, translates source into internal instructions called bytecode. Run <code>python3 -m dis preview.py</code> to inspect those instructions. The switch <code>-m</code> runs a named Python module, here the standard disassembler that describes bytecode. Look for loading the value 14 and calling a function. CPython can precompute a constant like 4 + 10 or discard an unused constant expression. Repeating the calculation with a variable can expose a load and addition at execution time. Instruction details vary with the interpreter version. Use the order of evaluation to reason about correctness. <a href="https://docs.python.org/3.14/reference/executionmodel.html">Execution and names</a> · <a href="https://docs.python.org/3.14/library/dis.html">Bytecode inspection</a></p>

<h2 id="wait-loop">Account for every ticket exactly once</h2>
<p>Start by hand. Write two zeros, one under late replies and one under total minutes. Take the next wait, add one to the first number if the wait meets the cutoff, and always add the wait itself to the second. Repeat until you run out of waits. The two numbers measure different quantities. Adding a duration to the late count would change its units.</p>
<pre><code>waits = [4, 10, 13]
late = 0
total = 0
for minutes in waits:
    if minutes &gt;= 10:
        late = late + 1
    total = total + minutes
print("Late", late)
print("Total minutes", total)</code></pre>
<p>Square brackets enclose a <strong>list</strong>, an ordered collection. A <code>for</code> loop takes the next element, binds it to <code>minutes</code> and runs the indented lines. A colon starts each block here. Use four spaces per level. Inside the loop, <code>if</code> tests a condition. When the test is true, Python runs the more deeply indented block. The next line aligns with <code>if</code>, so every pass reaches it. Both print calls align with <code>for</code> and run once after the loop.</p>
<table><caption>State immediately after each observation</caption>
<thead><tr><th scope="col">Wait</th><th scope="col">At least 10?</th><th scope="col">Late replies</th><th scope="col">Total minutes</th></tr></thead>
<tbody><tr><td>4</td><td>False</td><td>0</td><td>0 + 4 = 4</td></tr><tr><td>10</td><td>True</td><td>0 + 1 = 1</td><td>4 + 10 = 14</td></tr><tr><td>13</td><td>True</td><td>1 + 1 = 2</td><td>14 + 13 = 27</td></tr></tbody></table>
<p>After any number of passes, the counters describe precisely the part already processed. A statement that stays true at each such checkpoint is a <strong>loop invariant</strong>. It explains why we initialise before the loop. With an empty list there are zero passes, so the two initial values are also the answers. Resetting late inside the loop loses history. Replacing <code>&gt;=</code> with <code>&gt;</code> loses the ticket at 10 while leaving the sum plausible. Raising the number of tickets from three to six doubles the number of comparisons. For ordinary bounded waits the work grows roughly in proportion to ticket count, with only two running totals beyond the input and current item.</p>
<p>Another requirement might ask for one display label per wait. An <code>if</code>, <code>elif</code> and <code>else</code> chain takes the first matching branch and skips the rest. In a copy of the script, insert the following immediately after <code>total = total + minutes</code>, still inside the loop. Expect <code>Early</code>, <code>At cutoff</code> and <code>Over</code> on separate lines before the unchanged totals. Two independent tests could both fire if the conditions overlap. In a routing job that can create duplicate actions. <a href="https://docs.python.org/3.14/tutorial/controlflow.html">Python control flow</a></p>
<pre><code>    if minutes &gt; 10:
        print("Over")
    elif minutes == 10:
        print("At cutoff")
    else:
        print("Early")</code></pre>

<h2 id="wait-arguments">Turn the loop into a command-line tool</h2>
<p>Editing a source file to enter each batch risks changing the policy while updating data. Save the following as <code>inspect_waits.py</code> and run <code>python3 inspect_waits.py 4 10 13</code>. The shell passes separate words as command-line arguments. Quoting <code>"4 10"</code> would send a single word containing a space.</p>
<pre><code>import sys
print(sys.argv)
waits = []
for text in sys.argv[1:]:
    waits.append(int(text))
print(waits)</code></pre>
<p><code>import</code> makes a module of existing Python tools available under its name. A dot selects something inside it. <code>sys.argv</code> holds <code>['inspect_waits.py', '4', '10', '13']</code> for that command. Position zero holds the script name. The slice <code>[1:]</code> selects positions one to the end. Start with the empty list <code>[]</code>. Each call to <code>append</code> adds one converted number at its end, growing through <code>[4]</code>, <code>[4, 10]</code> and <code>[4, 10, 13]</code>.</p>
<p>Keep <code>inspect_waits.py</code> unchanged for the traceback exercise. In a separate file <code>manual_report.py</code>, combine the two examples. Copy the <code>import sys</code> line, empty list and conversion loop, leaving out the two diagnostic prints. Follow them with the original report starting at <code>late = 0</code>, aligned with <code>import</code>. Run <code>python3 manual_report.py 4 10 13</code> to reproduce the totals, then try <code>python3 manual_report.py 9 10</code>. Only 10 qualifies. The sum is 9 + 10 = 19 minutes.</p>
<p>This first version still accepts negative numbers, and a mistyped number exposes a Python error to the operator. The standard library includes an argument parser, a tool for recognising and checking the parts of a command. Download <a href="./examples/phase-02/wait_report.py" download>wait_report.py</a> for the complete version. It uses the following steps in place of manual argument handling. <a href="https://docs.python.org/3.14/library/argparse.html">ArgumentParser reference</a></p>
<pre><code>import argparse
parser = argparse.ArgumentParser()
parser.add_argument("minutes", type=int, nargs="*")
inputs = parser.parse_args()
for minutes in inputs.minutes:
    if minutes &lt; 0:
        parser.error("waits cannot be negative")
    # Update the two counters here.</code></pre>
<p><code>type=int</code> requests integer conversion. <code>nargs="*"</code> allows zero or more values, collected in <code>inputs.minutes</code>. The parser handles conversion problems and provides <code>--help</code>. A separate test rejects negative integers because converting to an integer alone cannot establish that a duration makes sense. The line starting with <code>#</code> is a comment, a note Python ignores. The download includes the updates and prints only after every input has passed. Both versions hold all converted minutes in memory. For a large export, supply a file and process observations as they arrive in lesson 2.6.</p>
<pre><code>python3 wait_report.py --help
python3 wait_report.py 4 10 13
python3 wait_report.py
python3 wait_report.py 8 -2</code></pre>
<p>Expect instructions, then the two lines <code>Late 2</code> and <code>Total minutes 27</code>, then two zero results, then an error. Successful runs return status 0. The parser reports a usage error on the diagnostic stream called standard error and exits with status 2. The normal results go to standard output. A scheduler can inspect the status and accept the report only on success. Immediately after the last command inspect <code>echo $?</code> in a typical Linux or macOS shell or <code>$LASTEXITCODE</code> in PowerShell. A failed batch and an empty shift require different responses.</p>

<h2 id="replay-fault">Reproduce a failure and preserve the repair</h2>
<p>Run <code>python3 inspect_waits.py 9 ten</code> using the short conversion example. The displayed call history, a <strong>traceback</strong>, ends approximately like this.</p>
<pre><code>  File "inspect_waits.py", line 5, in &lt;module&gt;
    waits.append(int(text))
ValueError: invalid literal for int() with base 10: 'ten'</code></pre>
<p>Read the last line first. The operation received text, an acceptable type, but its contents cannot be interpreted as an integer using ordinary decimal digits. Go up to the file and line and inspect the expression. The first pass converted 9. The second attempted <code>int("ten")</code> and failed before appending. Reproduce with just <code>ten</code>. Replace it with <code>10</code> and check the result. Converting errors into zero would hide the upstream fault. In <code>wait_report.py</code> the parser intercepts the conversion problem and reports which argument failed.</p>
<p>A different fault occurs if you misspell the final name as <code>totla</code>. Python can read that as a legal name, so execution reaches the lookup and raises <code>NameError</code> if it has no binding. Earlier prints may already have happened. Remove the colon after <code>for</code> instead and the script cannot even be compiled. Resolve that <code>SyntaxError</code> before reasoning about the loop. If Python cannot open the file at all, inspect the directory and filename before editing source.</p>
<p>Download <a href="./examples/phase-02/test_wait_report.py" download>test_wait_report.py</a> beside the report. Run <code>python3 -m unittest -v test_wait_report</code>. The standard test runner starts the program with known inputs from a different directory and compares the exit status and output with expectations. Four tests should pass. Change the cutoff comparison to strict greater-than, rerun and locate the mismatch for 10. Restore the inclusive rule and rerun. A passing check that you have seen fail for the relevant fault gives you a reason to trust it.</p>
<p>In your new reply-lab folder, save <code>RUN.txt</code> with your interpreter version, working directory relative to the project, test command, sample inputs and expected report. Git records snapshots of selected file contents. Start a repository once, then review the changes selected for its first snapshot. If Git asks for an identity, follow the local setup in <a href="../#lesson/first-program">Your first Python program</a>.</p>
<pre><code>git init
git status
git add wait_report.py test_wait_report.py RUN.txt
git diff --staged
git commit -m "Count late replies including the ten-minute boundary"
git log --oneline -1</code></pre>
<p><code>git add</code> selects the saved versions at that moment for the next commit. If you edit again, inspect <code>git diff</code>, rerun the checks and stage the intended contents again. The last command prints an identifier and message for the local checkpoint. Record that identifier with the shift report so another engineer can match results to source. Keep real customer exports outside the example. <a href="https://git-scm.com/docs/git-add">How staging works</a></p>

<h2 id="execution-revision">Revision and practice</h2>
<p>Trace a run in order. Find the file relative to the working directory, check its syntax, turn argument strings into valid inputs, follow name bindings and indentation, then inspect both output and exit status. Keep a hand trace and the program version with the test case.</p>
<ol>
<li>From the parent directory, run the report with 0, 9, 10 and 11. Predict both output lines, then run with just <code>"9 10"</code>. Explain why the shell's grouping matters.</li>
<li>Move <code>total = total + minutes</code> inside the late branch and replay 4, 10, 13. Identify the first pass at which the invariant fails. Repair and rerun the tests.</li>
<li>Implement the three-way status display in the <a href="../#lesson/first-program/lab">original starter</a>. Add a counter for unknown values. Try queued, done, paused and an empty batch. Record what belongs inside and outside the loop.</li>
<li>A scheduled report shows a zero exit status and zero late tickets. Design a check to distinguish a quiet day from a missing export. Include one failure you would preserve in a test and the information needed to replay it.</li>
</ol>
<details><summary>Compare your reasoning after trying the exercises</summary>
<p>1. Run <code>python3 reply-lab/wait_report.py 0 9 10 11</code>. Two observations meet the cutoff. Add 0 + 9 = 9, then 9 + 10 = 19 and 19 + 11 = 30 minutes. A single argument containing an internal space fails integer conversion.</p>
<p>2. The first wait should bring the total to 4. The misplaced update leaves zero and ends with 10 + 13 = 23. Align the update with the condition.</p>
<p>3. Initialise unknown to zero before the loop, add one only for the fallback branch and print the count after the loop. Expect one unknown and then zero.</p>
<p>4. Compare the number of received observations with an independent count for the shift. For an expected five tickets and an absent file, require an input failure before the report runs. Keep the version, a synthetic reproduction of the missing input, the exact command, expected count and observed status.</p>
</details>
`
};
