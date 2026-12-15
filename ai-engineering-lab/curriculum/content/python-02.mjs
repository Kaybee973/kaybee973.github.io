export const lesson = {
  id: "python-structures",
  title: "Data Types and Data Structures",
  prerequisites: [
    "Review 2.1. For each pass through a list, bind the loop variable, check a condition and update the running result.",
    "Recall why counting a pending ticket as an instant reply would distort the report."
  ],
  objectives: [
    "Choose types for ticket identifiers, waits and missing values. Predict the result of conversions and comparisons.",
    "Build an ordered sample, a record, a membership index and a frequency table from the same batch.",
    "Trace references through mutation, rebinding, shallow copying and deep copying.",
    "Estimate the work and additional storage of a deduplication strategy and verify a manual count against Python's standard library."
  ],
  html: `
<h2 id="ticket-values">Keep an immediate reply distinct from a pending reply</h2>
<p>The shift lead wants counts of completed replies by intake channel. The <a href="?lesson=python-execution#wait-loop">earlier script</a> accepted a list of whole minutes. This export also contains a text identifier, a channel and tags. The same customer may open several tickets. An identifier names one ticket. Stop the report if two rows claim the same ID, even if one row is pending. Otherwise a replay of the same export could double everyone's workload on paper.</p>
<table>
<caption>One row per ticket in the example batch</caption>
<thead><tr><th scope="col">ID</th><th scope="col">Channel</th><th scope="col">Minutes until reply</th><th scope="col">Tags</th></tr></thead>
<tbody><tr><td>01</td><td>web</td><td>0</td><td>new</td></tr><tr><td>02</td><td>mail</td><td>Pending</td><td>Empty</td></tr><tr><td>03</td><td>web</td><td>12</td><td>Empty</td></tr></tbody>
</table>
<p>A <strong>type</strong> determines the operations a value supports. Choose by meaning. Use <code>str</code>, a sequence of text characters, for <code>"01"</code>. Converting with <code>int("01")</code> gives the integer 1, erasing a leading zero. If the system issues both "01" and "1", conversion merges distinct tickets. Strings are immutable. For example <code>" Mail ".strip()</code> produces "Mail" with outer whitespace removed, leaving the original text intact. A dot selects an operation that belongs to the object. Calling it with parentheses performs it. Agree on any cleaning rules before changing identifiers.</p>
<p>Use <code>int</code> for whole minutes and the special object <code>None</code> for a pending reply. The comparison <code>minutes is None</code> asks whether the name points at that single object. Its result has Boolean type <code>bool</code>. The opposite test is <code>minutes is not None</code>. Try this at the prompt.</p>
<pre><code>for minutes in [0, None, 12]:
    print(minutes, bool(minutes), minutes is not None)</code></pre>
<p>The results are <code>0 False True</code>, <code>None False False</code> and <code>12 True True</code>. An <code>if</code> condition uses the middle column's truth rule. Zero, None, empty strings and empty collections all count as false. The nonempty string <code>"False"</code> counts as true. Using <code>if minutes</code> would keep just 12. The completed average would appear to be 12 minutes. For the correct average, sum 0 + 12 = 12 and divide by the two completed tickets to get 6 minutes. If every ticket is pending, report the average as unavailable. Division by zero has no defined result.</p>
<p>A <code>float</code> can represent a fractional wait. Ordinary division <code>5 / 2</code> gives 2.5. Many decimal fractions have only an approximate representation in the binary digits computers use. Try <code>0.1 + 0.2 == 0.3</code>. On typical Python installations the sum is 0.30000000000000004, so the comparison gives False. For exact cutoffs on measured seconds, keep integer seconds and convert only for display. In our whole-minute export <code>type(minutes) is int</code> accepts only an actual integer. That rejects <code>True</code>, which Python would otherwise allow in arithmetic as 1. <a href="https://docs.python.org/3.14/library/stdtypes.html#truth-value-testing">Truth and numeric types</a> · <a href="https://docs.python.org/3.14/tutorial/floatingpoint.html">Floating-point arithmetic</a></p>

<h2 id="ticket-sequences">Read positions and construct a sample</h2>
<pre><code>ids = ["01", "02", "03"]
print(len(ids), ids[0], ids[-1])
print(ids[0:2], ids[1:], ids[::2])
channels = ("web", "mail")
single = ("web",)</code></pre>
<p>A <strong>sequence</strong> keeps items in order. Use a list when you plan to grow it, replace entries or keep repeated observations. <code>len</code> counts the items. An <strong>index</strong> specifies the position to read. The first element is zero steps from the start. Negative indices count backwards from the end. Here the first print gives <code>3 01 03</code>. Text supports the same operations, so <code>ids[0][1]</code> reads the character "1" inside "01".</p>
<figure><pre>forward index      0       1       2
item             "01"    "02"    "03"
backward index    -3      -2      -1
slice [0:2]       take    take    stop
slice [::2]       take    skip    take</pre>
<figcaption>The first slice takes two items. The second starts at position zero and steps forward by two positions each time.</figcaption></figure>
<p>A slice has the form <code>[start:stop:step]</code>. With a positive step, an omitted start begins at zero and an omitted stop goes to the end. The step defaults to one. Stop is excluded, so two adjacent slices <code>ids[:2]</code> and <code>ids[2:]</code> cover all three items exactly once. The second print gives <code>['01', '02'] ['02', '03'] ['01', '03']</code>. A large stop such as 40 clips to the available list. Use <code>+</code> to join two lists end to end. For example, <code>ids[:2] + ids[1:]</code> gives <code>["01", "02", "02", "03"]</code>. Both slices contain "02". A sample built this way counts one ticket twice. An individual lookup <code>ids[3]</code> raises <code>IndexError</code>. A step of zero raises <code>ValueError</code>. For a reverse copy use <code>ids[::-1]</code>.</p>
<p>The <strong>tuple</strong> in the example groups two fixed choices. A comma creates the one-item tuple in the final line. Without that comma the parentheses simply group a string expression. Python forbids replacement of a tuple slot. It still allows a list stored in that slot to grow. For example, after <code>pair = ("01", [])</code>, the operation <code>pair[1].append("new")</code> changes the list. Reserve tuples of immutable values for data that must stay fixed throughout a run.</p>
<p>A <strong>comprehension</strong> builds a collection by looping in an expression. First construct a sample explicitly. Then write the same transformation in one expression. <a href="https://docs.python.org/3.14/tutorial/datastructures.html#list-comprehensions">Comprehensions and tuples</a></p>
<pre><code>waits = [0, None, 12]
seconds = []
for wait in waits:
    if wait is not None:
        seconds.append(wait * 60)
print(seconds)
print([wait * 60 for wait in waits if wait is not None])</code></pre>
<p>Read the comprehension from <code>for</code>, test the condition, then calculate the expression on the left for each survivor. Between two numbers <code>*</code> multiplies them. Each minute contributes 60 seconds, so zero minutes contributes 0 and 12 contributes 12 × 60 = 720. Both versions produce <code>[0, 720]</code>. Prefer explicit steps when a rejected row needs a diagnostic or several checks. Accidentally writing <code>seconds = seconds.append(720)</code> rebinds the name to None because append changes its list in place and returns None.</p>

<h2 id="ticket-keys">Connect fields to values and detect duplicates</h2>
<pre><code>tickets = [
    {"id": "01", "channel": "web", "minutes": 0, "tags": ["new"]},
    {"id": "02", "channel": "mail", "minutes": None, "tags": []},
    {"id": "03", "channel": "web", "minutes": 12, "tags": []},
]
print(tickets[0]["channel"])
print("minutes" in tickets[1], tickets[1].get("minutes"))</code></pre>
<p>Each row is a <strong>dictionary</strong>, a collection of key and value pairs. The text before each colon names a field. Read list position 0, then look up "channel" to get "web". A required lookup such as <code>ticket["minutes"]</code> raises <code>KeyError</code> for an absent field. In this batch a missing field violates the contract and an explicit None means pending. The second print gives <code>True None</code>. The <code>in</code> operator checks keys. The method <code>get</code> alone returns None both for an absent key and for a stored None unless you specify another default for absence.</p>
<p>A <strong>set</strong> stores distinct elements. Use <code>set()</code> for an empty set. Empty braces <code>{}</code> make a dictionary. Set membership and dictionary lookup use a <strong>hash</strong>, an integer derived from the key to narrow where to look. Equality checks distinguish keys that land in the same place. Keys need a stable hash and equal keys must hash alike. Strings and tuples of strings qualify. A list can change and Python rejects it as an unhashable key. Equal numeric keys such as 1 and True refer to the same dictionary entry, another reason to validate types.</p>
<pre><code>seen = set()
for ticket in tickets:
    ticket_id = ticket["id"]
    if ticket_id in seen:
        raise ValueError("duplicate ticket ID")
    seen.add(ticket_id)
print(len(seen))</code></pre>
<p>The set grows from empty to contain "01", then "01" and "02", then all three IDs. Its display order carries no business meaning. <code>raise</code> signals an error and stops this script when an ID is already present. Check before adding. Adding a repeated element alone would leave the set unchanged and conceal the replay. For a lookup table, <code>{row["id"]: row for row in tickets}</code> builds a dictionary using a comprehension. Do this after the duplicate check because a later value for the same key replaces the earlier one. <a href="https://docs.python.org/3.14/tutorial/datastructures.html#sets">Sets and dictionaries</a></p>

<h2 id="ticket-copies">Predict which report changes when you edit a tag</h2>
<p>A reviewer adds a tag to a working record. The original evidence must remain available. Assignment binds a new name to the object. When two names point to the same object we call them <strong>aliases</strong>. Mutation means changing that object in place. Rebinding means directing one name elsewhere. Draw the references before running this experiment with the tickets above.</p>
<pre><code>from copy import deepcopy

ticket = tickets[0]
alias = ticket
shallow = ticket.copy()
independent = deepcopy(ticket)
print(alias is ticket, shallow is ticket, shallow == ticket)
shallow["channel"] = "mail"
shallow["tags"].append("seen")</code></pre>
<details><summary>Predict the three printed results, then reveal a second change to try</summary>
<p>Expect True, False, True before the edit. Now try <code>alias = independent</code> followed by <code>alias["tags"].append("audit")</code>. Look up the tags through each name. The new tag appears under alias and independent because rebinding changes the first arrow you follow. Restore the original setup to read the diagram.</p></details>
<figure><pre>Names                 Dictionaries       Lists
ticket, alias ──────→ A ["tags"] ────┐
                                     ├──→ ["new", "seen"]
shallow ────────────→ B ["tags"] ────┘
independent ────────→ C ["tags"] ───────→ ["new"]</pre>
<figcaption>A and B have different channel fields after the assignment. Their tags both lead to the edited list. C retains an independent tag list.</figcaption></figure>
<p>Initially the three tests print <code>True False True</code>. Identity with <code>is</code> asks whether the objects are the very same one. Equality with <code>==</code> compares contents here. Use equality to compare channel values. Python can reuse some immutable objects, so an identity test on two equal strings can appear to work by accident.</p>
<ol>
<li>The <strong>shallow copy</strong> allocates a new outer dictionary and fills its slots with references to the same objects. Assigning a different channel replaces only B's slot. A still has "web".</li>
<li>The append follows B's tags reference and changes the shared list. A and its alias now also show "seen". Slicing a list of dictionaries with <code>tickets[:]</code> creates a new list but shares every row in the same way.</li>
<li>The <strong>deep copy</strong> recursively copies the nested mutable containers here. It remembers already copied objects so two references to one list in the source can still share one copied list inside the result. For example, <code>slots = [[]] * 2</code> repeats a reference to the one inner list in both positions. After <code>draft = deepcopy(slots)</code> and <code>draft[0].append(7)</code>, the original still contains two empty lists but the draft displays <code>[[7], [7]]</code>. Fix the sharing where the slots are created.</li>
</ol>
<p>Copying the whole batch can be expensive. For a ticket with only one mutable field that you intend to edit, a precise alternative is <code>draft = ticket.copy()</code> followed by <code>draft["tags"] = ticket["tags"].copy()</code> before editing. If the tags themselves become mutable records, revisit that boundary. A shallow copy visits each outer entry. A deep copy may traverse the entire reachable structure and allocate new containers throughout. Keep only the fields your calculation needs. <a href="https://docs.python.org/3.14/library/copy.html">Copy semantics</a> · <a href="https://docs.python.org/3.14/reference/expressions.html#is-not">Identity tests</a></p>

<h2 id="ticket-frequency">Calculate a frequency table and budget its cost</h2>
<p>Start again from the original three rows. Validate IDs and required fields. Skip pending rows, collect one channel for each completed ticket, and count how often each channel occurs. A <strong>frequency</strong> is that number of occurrences. Never convert this sequence to a set first. Two different web tickets represent two completed replies.</p>
<pre><code>channels = []
for ticket in tickets:
    if ticket["minutes"] is None:
        continue
    channels.append(ticket["channel"])

counts = {}
for channel in channels:
    counts[channel] = counts.get(channel, 0) + 1
print(counts)</code></pre>
<p><code>continue</code> moves straight to the next pass. The collected channels are <code>["web", "web"]</code>. On the first count lookup "web" is absent. The second argument of get supplies 0. Add 1 to get 1 and store it. On the next lookup read 1, add 1 to get 2, then replace that count. The result is <code>{"web": 2}</code>. This table lists observed categories. Use <code>counts.get("mail", 0)</code> to show zero completed mail tickets. One mail ticket still awaits a reply.</p>
<p>The standard library offers a specialised dictionary called <code>Counter</code>. Supply the validated sequence to count one per element. A missing key read with square brackets gives zero in a Counter. For ordinary dictionaries that lookup would raise KeyError. Both implementations need a policy for invalid data before counting. <a href="https://docs.python.org/3.14/library/collections.html#collections.Counter">Counter reference</a></p>
<pre><code>from collections import Counter

library = Counter(channels)
print(dict(library), library["mail"])</code></pre>
<p>To estimate <strong>time complexity</strong>, count how work grows as the number of inputs grows. Suppose all IDs are distinct. Checking each new ID against a growing list of four tickets examines 0 + 1 + 2 + 3 = 6 prior entries. For eight tickets the sum becomes 6 + 4 + 5 + 6 + 7 = 28. For <em>n</em> tickets the first and last terms sum to <em>n</em> − 1. Pair the series with its reverse and each of the <em>n</em> columns has that same sum. Halving the doubled total gives <em>n</em> × (<em>n</em> − 1) ÷ 2. Its dominant growth is quadratic, written <code>O(n²)</code>. Big O describes an upper growth bound as input size increases. It gives no number of seconds.</p>
<p>With short, well-distributed keys in an ordinary Python set, membership and insertion each take approximately constant work on average, <code>O(1)</code>. One check per ticket gives expected linear work <code>O(n)</code>. Collisions can make individual checks more expensive. <strong>Space complexity</strong> counts extra memory as the batch grows. The set retains up to <em>n</em> keys. The channel list holds at most <em>n</em> references. The count table holds one entry per distinct observed channel, just two possible entries here. Updating counts during validation saves the channel list. A uniqueness guarantee over the entire batch still needs the IDs or an external index. <a href="https://wiki.python.org/moin/TimeComplexity">CPython collection operation costs</a></p>

<h2 id="structures-practice">Run, break and repair the report</h2>
<p>Save <a href="./examples/phase-02/ticket_counts.py" download>ticket_counts.py</a> and <a href="./examples/phase-02/test_ticket_counts.py" download>test_ticket_counts.py</a> together. The example groups each operation with <code>def</code> so tests can supply a fresh batch. The indented code receives the named input, and <code>return</code> passes back its result. Lesson 2.3 explains those calls. Follow <code>completed_channels</code> first. It checks record type, required keys, nonblank text ID, duplicates, allowed channel and a whole nonnegative wait or None. It uses exact text IDs. A malformed record stops publication. <code>frequencies</code> then performs our count loop.</p>
<pre><code>python3 ticket_counts.py
python3 -m unittest -v test_ticket_counts</code></pre>
<p>Expect <code>{'web': 2}</code> twice followed by the alias, shallow and deep rows with channels web, mail and web. Only the first two show "seen". Five tests check the values, failure policy and actual sharing of the lists.</p>
<ol>
<li>Change the pending row to a zero-minute reply. Predict both counts. Then add a row with ID "02" and a different channel. What should happen before any totals appear?</li>
<li>Replace <code>if minutes is None:</code> with <code>if not minutes:</code>. Run the tests. Locate the missing valid wait. Repair the test condition and rerun.</li>
<li>Try <code>buckets = [[]] * 3</code>. Append 5 to the first inner list. Predict all three slots, then build three independent buckets with a comprehension. Explain why deep copying the first construction still leaves a problem.</li>
<li>For a batch of 1,200 distinct IDs calculate list scan comparisons. Estimate the storage trade-off for the set. Decide whether unique IDs also guarantee that every expected row arrived.</li>
</ol>
<details><summary>Compare your reasoning after practice</summary><p>1. Web stays at two and mail rises to one. A repeated ID causes ValueError, even if the channel changes. 2. Zero is false. The broken filter drops "01", leaving a single completed web ticket. Restore the explicit None check.</p><p>3. Multiplication repeats references to one empty list. All slots show [5]. Use <code>[[] for i in range(3)]</code>. The range supplies 0, 1 and 2 and each pass constructs a fresh list. A deep copy of the repeated structure preserves sharing inside the copy. 4. Multiply 1,200 by 1,199 to get 1,438,800 and divide by 2 to get 719,400. Both a list of seen IDs and a set store 1,200 entries. The set typically uses extra table space for efficient lookup. To find omissions, compare against an independently supplied roster.</p></details>
<p><strong>Revision.</strong> Use type and presence checks before arithmetic, indices for positions, keys for fields, a set for distinctness and counts for multiplicity. Draw the arrows through a nested value before choosing a copy. State both the work and the storage your design needs.</p>
`
};
