export const lesson = {
  id: "python-numpy",
  title: "NumPy",
  prerequisites: [
    "Revisit lists, slicing and shared references in 2.2 and arguments and return values in 2.3.",
    "Use your lesson 2.7 environment. Activate it and run python -m pip install -r requirements-lock.txt from the folder holding the lock file. These examples use NumPy 2.5.5."
  ],
  objectives: [
    "Trace planning arithmetic from a nested list to an array and predict the units, shape and storage of its result.",
    "Demonstrate which edits reach a source array and explain a wrong result that passes a shape check.",
    "Choose the axis for an aggregation, check the output against a loop and measure equivalent work at two input sizes."
  ],
  html: `
<h2 id="array-layout">Represent one batch of support tickets</h2>
<p>A supervisor wants to plan for a slower week. Budget one extra minute of waiting and two extra minutes of handling for <em>each</em> ticket. Keep the observations for a later comparison. If the script writes the plan over the observations, the next run may add the allowances a second time.</p>
<p>Recall how <a href="?lesson=python-structures#ticket-copies">two names can share a mutable list</a> and how <a href="?lesson=python-functions#rule-call">a function returns a result</a>. The first example uses only those tools. To run the rest offline, <a href="?lesson=python-environments#env-offline">rebuild the environment from local packages</a>.</p>
<table>
  <caption>Observed times in minutes, in arrival order</caption>
  <thead><tr><th scope="col">Ticket</th><th scope="col">Waiting</th><th scope="col">Handling</th><th scope="col">Planned total</th></tr></thead>
  <tbody>
    <tr><th scope="row">T1</th><td>2</td><td>6</td><td>(2 + 1) + (6 + 2) = 3 + 8 = 11</td></tr>
    <tr><th scope="row">T2</th><td>5</td><td>7</td><td>(5 + 1) + (7 + 2) = 6 + 9 = 15</td></tr>
    <tr><th scope="row">T3</th><td>8</td><td>4</td><td>(8 + 1) + (4 + 2) = 9 + 6 = 15</td></tr>
    <tr><th scope="row">T4</th><td>1</td><td>3</td><td>(1 + 1) + (3 + 2) = 2 + 5 = 7</td></tr>
  </tbody>
</table>
<p>Assume waiting ends when handling begins, so addition measures elapsed minutes for one customer. Only handling consumes agent time in this example. Two customers can wait simultaneously. Adding all elapsed times gives customer-minutes across the batch. That sum would overstate the work needed from an agent.</p>
<pre><code>rows = [[2, 6], [5, 7], [8, 4], [1, 3]]
allowances = [1, 2]

def python_totals(rows, allowances):
    totals = []
    for wait, handling in rows:
        planned_wait = wait + allowances[0]
        planned_handling = handling + allowances[1]
        totals.append(planned_wait + planned_handling)
    return totals

print(python_totals(rows, allowances))  # [11, 15, 15, 7]</code></pre>
<p>Run these blocks in order in one file. Each pass assigns the two fields of one row to two local names. Index 0 selects the first allowance, index 1 the second. The list grows by one result per pass. Test a tempting shortcut in a prompt. Adding <code>[2, 6] + [1, 2]</code> produces <code>[2, 6, 1, 2]</code>. Python concatenates lists. Multiplying a list by two repeats its contents. A numerical library can give those operators a different meaning for arrays.</p>
<pre><code>import numpy as np

values = np.array(rows, dtype=np.int64)
extras = np.array(allowances, dtype=np.int64)
print(values.shape, values.ndim, values.size)  # (4, 2) 2 8
print(values[2, 1], values.dtype)             # 4 int64</code></pre>
<p><code>np</code> is a local name for NumPy. Here <code>np.array</code> copies numbers into a rectangular block. The array carries a description of how to interpret those bytes. The <strong>shape</strong> lists the length of each dimension, called an <strong>axis</strong>. Axis 0 has four ticket positions. Axis 1 has two duration positions. Counting axes gives <code>ndim</code> = 2. Multiplying their lengths gives <code>size</code> = 4 × 2 = 8 elements. Indexing starts at zero on both axes, so row index 2 and field index 1 give T3's handling time. The array has lost the names T3 and handling. Preserve row identifiers and field order outside the arithmetic.</p>
<p>The <strong>dtype</strong> is the rule for representing each element. A bit has two states, and eight bits form a byte. A signed <code>int64</code> stores a whole number in 64 bits, or 64 ÷ 8 = 8 bytes. Its range is finite. Sufficiently large integer calculations can wrap around. For this exercise each input must be a Python integer from 0 through 9,999. The largest total per row is 9,999 + 1 + 9,999 + 2 = 20,001. Fractional minutes need another policy, for example storing whole seconds or using approximate floating-point values. Casting 2.9 to an integer would silently discard 0.9. Validate before conversion. The download rejects missing fields, strings, fractions and even <code>True</code>, which Python otherwise treats as a kind of integer. [<a href="https://numpy.org/doc/stable/user/absolute_beginners.html">NumPy array basics</a>]</p>

<h2 id="array-sharing">Predict whether an edit reaches the source</h2>
<pre><code>waits = values[:, 0]
column = values[:, 0:1]
saved = waits.copy()
sample = values[[0, 2], 0]</code></pre>
<p>The colon takes every row. Supplying one integer for the second axis picks a single position and removes that axis, giving <code>waits.shape == (4,)</code>. The trailing comma marks a tuple containing one length. A slice from column 0 up to, but excluding, 1 keeps that axis at length one. The result has shape <code>(4, 1)</code>. Equal printed numbers can behave differently in later arithmetic.</p>
<pre aria-label="Two views and two copies of the wait data"><code>values buffer   [2 6 | 5 7 | 8 4 | 1 3]
                 ↑     ↑     ↑     ↑
waits, column    └─────┴─────┴─────┘  shared positions
saved buffer    [2 5 8 1]             independent
sample buffer   [2 8]                 independent</code></pre>
<p>These basic slices are <strong>views</strong>. They store an address and instructions for stepping through shared data. In this row-by-row layout the step down the wait column skips a handling value. Each step moves two elements, 2 × 8 = 16 bytes. A view can therefore retain the memory of an entire large batch even when only one column is visible. Calling <code>copy()</code> allocates separate storage. Selecting rows with a list of positions, called advanced indexing, also returns a copy here. Direct assignment such as <code>values[[0, 2], 0] = 9</code> writes into the original array. That differs from assigning into the retrieved <code>sample</code> afterwards. [<a href="https://numpy.org/doc/stable/user/basics.copies.html">Copies and views</a>]</p>
<details class="details"><summary>Predict the four first values after waits[0] = 99, then check</summary>
<pre><code>waits[0] = 99
print(values[0, 0], column[0, 0], saved[0], sample[0])  # 99 99 2 2
print(np.shares_memory(values, waits))                   # True
waits[0] = 2  # restore T1 before planning</code></pre>
<p>The first two reads follow the same location. The two copies captured 2 before the assignment. The original nested Python list also retains 2.</p></details>

<h2 id="array-broadcast">Match the allowance to the intended dimension</h2>
<p><strong>Broadcasting</strong> lets the same arithmetic instruction reuse a value across compatible positions. Compare shapes from the right. Treat a missing leading dimension as length one. Each pair must have equal lengths or one side of length one. In the second case, reuse that side for each position on the other side. The two axes in the diagram correspond to tickets and fields.</p>
<pre><code>observations     4 × 2     [[2,6], [5,7], [8,4], [1,3]]
allowances       1 × 2       [1,2] for each ticket
result           4 × 2     [[3,8], [6,9], [9,6], [2,5]]</code></pre>
<pre><code>adjusted = values + extras
print(adjusted.tolist())</code></pre>
<p>The field lengths agree at two. The absent ticket dimension expands from one to four. NumPy can reuse the two allowances without building four copies of them. Ordinary addition still allocates the eight result elements. <code>values += extras</code> attempts an in-place update and would damage the baseline. A scalar such as <code>values + 1</code> adds one to every position.</p>
<p>Now suppose four tickets need different surcharges applied to <em>both</em> fields. A flat <code>(4,)</code> would meet 2 at the rightmost axis, so addition fails. Use <code>fees = np.array([1, 2, 3, 4])</code> followed by <code>values + fees[:, None]</code>. The inserted axis makes <code>(4, 1)</code> and each row's fee repeats across its two fields. Watch a more dangerous case. On a two-ticket batch, adding flat <code>[1, 2]</code> is legal even if you intended row fees. T1 would become [3, 8] instead of [3, 7]. Check a labelled cell as well as the dimensions. [<a href="https://numpy.org/doc/stable/user/basics.broadcasting.html">Broadcasting rules</a>]</p>

<h2 id="array-reduction">Choose what disappears when you sum</h2>
<p>A <strong>reduction</strong> combines many values into fewer ones. For a sum, identify which positions should contribute to one number. Specify their axis. Without <code>keepdims=True</code> that axis disappears. For planned totals per ticket, keep four tickets and combine two fields.</p>
<pre><code>def array_totals(values, allowances):
    adjusted = values + allowances
    return adjusted.sum(axis=1)

print(array_totals(values, extras).tolist())  # [11, 15, 15, 7]
print(adjusted.sum(axis=0).tolist())          # [20, 28]
print(adjusted.sum())                         # 48</code></pre>
<p>Axis 0 combines tickets. Waits give 3 + 6 + 9 + 2 = 20 customer-minutes, handling gives 8 + 9 + 6 + 5 = 28 agent-minutes. Across both fields the sum is 20 + 28 = 48. Cross-check the row path using 11 + 15 + 15 + 7 = 48. Agreement of the grand totals alone would also survive swapping the columns. Keep a separate expectation of 28 for the handling budget. [<a href="https://numpy.org/doc/stable/reference/generated/numpy.sum.html">Sum and axis options</a>]</p>
<p>To subtract each ticket's own two-field average, keep a length-one field axis with <code>averages = adjusted.mean(axis=1, keepdims=True)</code>. T1's average is (3 + 8) ÷ 2 = 5.5. Subtracting the <code>(4, 1)</code> averages from <code>(4, 2)</code> gives T1 the differences −2.5 and +2.5. These differences sum to zero. Such a calculation can compare components on the same scale. It would have no clear meaning if one column held minutes and the other held ticket IDs.</p>

<h2 id="array-cost">Account for bytes and measure both paths</h2>
<p>For the dense array here, <code>values.nbytes</code> gives 8 elements × 8 bytes = 64 bytes. The adjusted array adds 64, the results add 4 × 8 = 32 and the allowances occupy 2 × 8 = 16. Holding all four uses 64 + 64 + 32 + 16 = 176 bytes of numerical payload. This excludes Python objects and bookkeeping. Counting the elements visible through a view again would double-count shared storage. At one million tickets the adjusted array alone would take 1,000,000 × 2 × 8 = 16,000,000 bytes. Process blocks if that temporary is too large. [<a href="https://numpy.org/doc/stable/reference/generated/numpy.ndarray.nbytes.html">Element storage</a>]</p>
<p>Count three additions per ticket in the arithmetic model. Doubling the ticket count doubles those additions and the output size. The Python loop dispatches operations on individual objects. In the array version compiled loops can process many fixed-width values per Python call. Launching each operation costs time even on four tickets. A short list may win, especially if an application must first parse and convert every row.</p>
<p>Save <a href="./examples/phase-02/ticket_arrays.py" download>ticket_arrays.py</a> and <a href="./examples/phase-02/test_ticket_arrays.py" download>test_ticket_arrays.py</a> together. Run <code>python ticket_arrays.py</code> and <code>python -m unittest -v test_ticket_arrays</code>. Expect shape (4, 2), int64, 64 bytes and [11, 15, 15, 7]. The script repeats the four rows 10,000 times to build a 40,000-ticket case. This reuses inner Python lists, which is safe for read-only timing but may make access unusually cheap.</p>
<p>Each size has two comparisons. In both, the allowances are ready before timing starts. The script checks agreement outside the timed calls. Trace the part between the brackets on each line.</p>
<pre aria-label="Operations included in each timed call"><code>Prepared arithmetic, compare()
  lists    checked list  → [loop]                         → list
  arrays   checked array → [add and sum]                  → array

List input to list output, compare(list_io=True)
  lists    raw list → [validate → loop]                       → list
  arrays   raw list → [validate → convert → add and sum → convert back] → list</code></pre>
<p>The second comparison charges each path for checking every row. The array path also allocates storage to convert lists into an array and back. Both calls start after reading the request and end before sending a response. The first comparison helps when a model already uses arrays. The second helps when the calling application uses lists. Neither measures network delay. To see how a sample is collected, add these lines to your file.</p>
<pre><code>from timeit import repeat
samples = repeat(lambda: array_totals(values, extras), number=10, repeat=5)
print([seconds / 10 for seconds in samples])</code></pre>
<p>The small unnamed function after <code>lambda:</code> delays the calculation until the timer calls it. There are five measured batches of ten calls. A hypothetical batch lasting 0.012 seconds takes 0.012 ÷ 10 = 0.0012 seconds per call. Multiplying by 1,000 gives 1.2 milliseconds. Record all samples and the environment. Variation can reflect other work on the computer. Repeat with conversion and output formatting inside each timed call if your question concerns the entire service. [<a href="https://docs.python.org/3/library/timeit.html">Python timing guide</a>]</p>

<h2 id="arrays-practice">Practice and revision</h2>
<ol>
  <li>Predict the shape, bytes and planned totals for <code>[[0, 0], [9, 1]]</code>. Verify both paths with the same allowances.</li>
  <li>Debug a version that stores <code>before = values[:, 0]</code> and then updates that column in place. Write a test that detects a damaged baseline.</li>
  <li>Implement a per-ticket surcharge of 2, 0, 1 and 3 minutes on both fields. Check T3 and the sum across the batch.</li>
  <li>Report five timings per path at each size for both comparisons. Explain whether your choice for a service that accepts and returns lists also applies to a model that already uses arrays.</li>
</ol>
<details class="details"><summary>Check the calculations and test design</summary>
<p>Two rows and two fields give (2, 2) and 4 × 8 = 32 bytes. Totals are 0 + 0 + 3 = 3 and 9 + 1 + 3 = 13. Save a copy before updating and compare it against the original observations [2, 5, 8, 1]. For a plan that must preserve inputs, assert that the source still equals that copy after the call.</p>
<p>Use <code>values + np.array([2, 0, 1, 3])[:, None]</code> on the raw measurements. T3 gives [9, 5]. Raw minutes total 8 + 12 + 12 + 4 = 36. Surcharges add 2 × (2 + 0 + 1 + 3) = 12, giving 48. This matches the earlier grand total with a different allocation. Check individual tickets.</p>
<p>A defensible recommendation names the input size, types, timed steps, output agreement and observed variation. For example, suppose arrays finish the arithmetic sooner in all five large runs, but take longer in all five large list-to-list runs. Keep the loop at the list boundary and use arrays for repeated arithmetic on prepared batches. If timings overlap, collect more representative measurements before claiming a speed advantage.</p>
</details>
<p><strong>Revision.</strong> Write field meanings next to each shape. Specify dtype and input limits. Check who owns mutable data. Align right for arithmetic, remove the summed axis for totals and verify a labelled cell. Measure the operations the caller actually needs.</p>
`
};
