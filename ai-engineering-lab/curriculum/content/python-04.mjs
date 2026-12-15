export const lesson = {
  id: "python-objects",
  title: "Object-Oriented Programming",
  prerequisites: [
    "Complete 2.3. Trace a function call, its arguments and its return value. Recall that two names can refer to the same list and that a decorator receives a definition and can supply a replacement.",
    "Recall the distinction between eligibility for review and actual review capacity in Phase 1. Here the inputs are synthetic tickets with whole minutes of waiting time."
  ],
  objectives: [
    "Trace the state of two instances through method calls and distinguish shared references from independent allowances.",
    "Build a validated ticket data class and explain the guarantees of generated methods.",
    "Replace one eligibility rule with another through an interface, and decide when to use inheritance or composition.",
    "Test that a routing decision consumes capacity exactly once, including when a dependency fails."
  ],
  html: `
<h2 id="desk-state">Whose review slot did we spend?</h2>
<p>Two operators share two review slots. Every time an eligible support ticket arrives, their program calls a function that sets <code>remaining = 2</code>, accepts the ticket and subtracts one. Four tickets later each operator has seen “one remaining” twice. The report claims four reviews, twice the actual budget. Trace the lifetime of that local variable in <a href="?lesson=python-functions">Functions, Modules and Packages</a>. Each call starts a new calculation. The budget must survive calls, and both operators must consult the same allowance.</p>
<p>Start with a function that makes the bookkeeping explicit. The input is a nonnegative integer. The result is a pair containing the decision and the next balance. The caller must save the new balance. Try changing <code>accepted, balance = take_one(balance)</code> to <code>accepted, unused = take_one(balance)</code>. Predict what balance will be available on the next call.</p>
<pre><code>def take_one(remaining):
    if remaining == 0:
        return False, 0
    return True, remaining - 1

balance = 2
accepted, balance = take_one(balance)
print(accepted, balance)   # True 1</code></pre>
<p>The assignment with two names <strong>unpacks</strong> a pair. First the call evaluates to <code>(True, 1)</code> because 2 − 1 = 1. Python binds <code>accepted</code> to True and <code>balance</code> to 1. With the changed assignment, <code>unused</code> becomes 1 and <code>balance</code> stays 2. The next call would spend the same slot again.</p>
<p>This explicit calculation is convenient for replaying a known sequence. If several callers have to coordinate updates, identify one owner of the changing value. An <strong>object</strong> can hold <strong>state</strong>, the values it remembers, and offer <strong>behaviour</strong>, the operations it supports. A <strong>class</strong> defines a type of object. Each object made from that class is an <strong>instance</strong>. Here one instance represents one shift allowance. The whole program still runs sequentially.</p>
<pre><code>class Slots:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity &lt; 0:
            raise ValueError("capacity must be a nonnegative integer")
        self.remaining = capacity

    def take(self):
        if self.remaining == 0:
            return False
        self.remaining -= 1
        return True

morning = Slots(2)
cover = morning
evening = Slots(2)
print(cover.take(), morning.remaining, evening.remaining)  # True 1 2</code></pre>
<p>The indented definitions inside <code>class Slots:</code> belong to the class. Calling <code>Slots(2)</code> creates a new instance and automatically calls its initialiser <code>__init__</code> with that instance and 2. The initialiser prepares the instance. It finishes without returning a value of its own. <code>self</code> is the conventional name of the first parameter. The dot in <code>self.remaining</code> selects an attribute, a name attached here to this instance. The local <code>capacity</code> goes out of scope after initialisation but the attribute remains accessible through the object.</p>
<p><code>type(capacity) is not int</code> rejects any other type, including a Boolean. Python would otherwise permit <code>True - 1</code> and give 0. The word <code>or</code> stops after a true first test, so an input like “two” never reaches the comparison with zero. <code>raise ValueError(...)</code> interrupts the call to report invalid input. <a href="?lesson=python-debugging">Lesson 2.5</a> will trace how that signal travels.</p>
<figure><pre tabindex="0">Names                  Instances after cover.take()
morning ─┐
         ├───────────→ Slots (remaining = 1)
cover ───┘
evening ─────────────→ Slots (remaining = 2)</pre>
<figcaption>Assignment gave the first allowance a second name. Calling Slots twice created two independent allowances.</figcaption></figure>
<p>A <strong>method</strong> is a function used through an object. For this class, <code>cover.take()</code> calls the same operation as <code>Slots.take(cover)</code>. Python supplies the object to the first parameter automatically in the dotted call. The expression <code>cover.take</code> alone gives the bound method, an operation that remembers the recipient. Parentheses run it. The subtraction assignment computes the old value minus one and rebinds this instance's attribute to the resulting integer. An unrelated local assignment <code>remaining = 0</code> inside the method would leave that attribute untouched. [<a href="https://docs.python.org/3.14/tutorial/classes.html">Python classes and method objects</a>]</p>
<h3>Locate shared state before a shift starts</h3>
<p>A name assigned in a class body belongs to the class. When an instance has no attribute of that name, an ordinary lookup can find the class attribute. Observe what happens when two supposedly independent journals use a single list.</p>
<pre><code>class Journal:
    history = []

first = Journal()
second = Journal()
first.history.append("review")
print(second.history)  # ['review']</code></pre>
<p>Both lookups reach the list created when Python ran the class body. Appending mutates that shared object. To give every shift its own list, remove the class-level assignment and write <code>self.history = []</code> in <code>__init__(self)</code>. Each call to the initialiser then creates a new list. Repeat the experiment and expect an empty second history. Clearing the shared list when a shift opens would also erase entries belonging to an active shift.</p>
<h3>Check the rule after every call</h3>
<p>An <strong>invariant</strong> is a property we require at each stable point, here after construction and after each method returns. The remaining allowance must be between zero and its starting value. Begin at 2. Subtract 1 for the first success to reach 1, then subtract 1 again to reach 0. The third call returns False and leaves 0. Two successes plus zero remaining equals two initial slots. Starting at zero exercises that last branch immediately.</p>
<p>Keeping the update behind <code>take()</code> is a form of <strong>encapsulation</strong>. Callers can use a decision without coordinating the check and the subtraction themselves. Python still permits <code>morning.remaining = -9</code>. This example assumes callers observe the interface. A leading underscore on an attribute signals internal use by convention. Neither convention nor an in-memory instance provides coordination across independent processes. A deployed service with multiple writers needs one coordinated check and reservation, for example a conditional database update, plus protection against repeating the same request.</p>

<h2 id="desk-record">Represent one observation with a data class</h2>
<p>The allowance changes. A recorded observation of a ticket's wait should stay stable so we can replay it later. A pair such as <code>("A", 29)</code> works until someone reverses its fields. A dictionary supplies names but a spelling error can create an extra key. Start by writing the assignments yourself.</p>
<pre><code>class Observation:
    def __init__(self, key, minutes):
        self.key = key
        self.minutes = minutes

first = Observation("A", 29)
second = Observation("A", 29)
print(first.key, first == second)  # A False</code></pre>
<p>These objects carry equal field values. The plain class inherits the default comparison based here on identity, so two separate instances compare unequal. We could write our own comparison and display functions. Python's standard <code>dataclasses</code> library generates these repetitive methods from declared fields. Use this implementation for the rest of the exercise.</p>
<pre><code>from dataclasses import dataclass

@dataclass(frozen=True)
class Ticket:
    key: str
    minutes: int

    def __post_init__(self):
        if not isinstance(self.key, str) or not self.key.strip():
            raise ValueError("key must be nonblank text")
        if type(self.minutes) is not int or self.minutes &lt; 0:
            raise ValueError("minutes must be a nonnegative integer")

first = Ticket(key="A", minutes=29)
second = Ticket("A", 29)
print(first, first == second, first is second)
# Ticket(key='A', minutes=29) True False</code></pre>
<p><code>@dataclass(frozen=True)</code> configures a decorator. The annotations after each field name tell readers and type-checking tools what goes there. The generated initialiser accepts the two arguments in declaration order or by name. It assigns the fields, then calls <code>__post_init__</code> because we supplied it. Our checks enforce the rules at runtime. The call <code>isinstance(self.key, str)</code> checks that the identifier is a string or an instance of a type derived from strings. The word <code>not</code> reverses the truth of the check. A key consisting only of spaces becomes an empty string for the second test after stripping. The original identifier is stored as supplied. Decide separately whether a source should trim identifiers before constructing records.</p>
<p>The generated equality test compares the declared fields for instances of the same class. Change only the wait from 29 to 30 and the observations compare unequal even though they describe the same ticket key. For duplicate detection by ticket use that key explicitly. A frozen data class rejects ordinary reassignment such as <code>first.minutes = 30</code>. If a field held a list, appending to the list could still change its contents. Strings and integers here avoid that nested mutation. A generated display also shows the field values. Use synthetic identifiers in demonstrations and omit sensitive fields from logs. [<a href="https://docs.python.org/3.14/library/dataclasses.html">Data classes, post-initialisation and frozen instances</a>]</p>

<h2 id="desk-contract">Specify what callers may rely on</h2>
<p>A shift manager proposes “review tickets waiting at least 30 minutes”. Tomorrow another team may use a different source of urgency. Write down what the desk needs from either team. Given a validated ticket, return True or False for eligibility. Do not consume capacity, mutate the observation or send anything for review. This small public agreement is the <strong>interface</strong>. Describing eligibility without exposing the rule's calculations is <strong>abstraction</strong>.</p>
<pre><code>from typing import Protocol

class Policy(Protocol):
    def eligible(self, ticket: Ticket) -&gt; bool:
        ...

class WaitPolicy:
    def __init__(self, minimum):
        if type(minimum) is not int or minimum &lt; 0:
            raise ValueError("minimum must be a nonnegative integer")
        self.minimum = minimum

    def eligible(self, ticket):
        return ticket.minutes &gt;= self.minimum</code></pre>
<p>The protocol describes the shape an implementation must support. The arrow introduces the promised result type. The ellipsis marks the place where a real implementation supplies the work. <code>WaitPolicy</code> can satisfy the interface just by providing the appropriate operation. A static checker can inspect the method signatures ahead of execution. Ordinary Python calls still use the actual object. Supplying an object with only a <code>score</code> method will fail when the desk looks for <code>eligible</code>. Returning the string <code>"False"</code> is more dangerous. A nonempty string counts as true in a condition, so the program could accept an ineligible ticket without an exception. Test return types as well as values at untrusted boundaries. [<a href="https://docs.python.org/3.14/library/typing.html#typing.Protocol">Python protocols</a>]</p>
<p>Check the limits by hand. At 29 minutes the comparison with 30 fails. At 30 the two values are equal and the inclusive comparison succeeds. At 31 it succeeds again. Two eligible tickets consume zero slots during this calculation. Only the desk may reserve capacity. If there is a single rule with no configuration, a function passed as an argument is often sufficient. A policy object becomes useful when several calls share validated settings or a group of related operations.</p>

<h2 id="desk-inheritance">Extend a rule and trace method lookup</h2>
<p>The incident team adds a list of urgent keys. Any matching ticket qualifies immediately. All other tickets follow the existing wait rule. <strong>Inheritance</strong> lets a derived class reuse operations from a base class. In this example the new policy is still usable wherever the desk accepts an eligibility policy. We explicitly specialise the original rule.</p>
<pre><code>class EscalationPolicy(WaitPolicy):
    def __init__(self, minimum, urgent_keys):
        super().__init__(minimum)
        self.urgent_keys = frozenset(urgent_keys)

    def eligible(self, ticket):
        return ticket.key in self.urgent_keys or super().eligible(ticket)

case = Ticket("B", 4)
for policy in [WaitPolicy(30), EscalationPolicy(30, {"B"})]:
    print(policy.eligible(case))  # False, then True on separate lines</code></pre>
<p>The class in parentheses supplies the base behaviour. Defining <code>eligible</code> again <strong>overrides</strong> that operation. Python looks up the method on the actual object and its class hierarchy. The same call works for both objects and can select different implementations. This is <strong>polymorphism</strong>. The shared interface can also support unrelated implementations.</p>
<ol>
  <li>Creating the derived object runs its own initialiser. <code>super()</code> continues lookup after the current class in the resolution order. Here that reaches <code>WaitPolicy</code> and sets <code>minimum</code> on the same instance. Omitting this call leaves that attribute unset.</li>
  <li>We assume the caller supplies a collection of validated identifiers. <code>frozenset</code> takes a fixed snapshot for membership checks. Later edits to the caller's original set cannot change this shift.</li>
  <li>For B, the membership test is true. The <code>or</code> expression ends there. For a ticket with key C and a wait of 30, the first test fails, so the inherited rule compares the wait with the stored minimum. Calling <code>self.eligible(ticket)</code> here would select the override again and repeat until Python stops the recursion.</li>
</ol>
<p>Omit the base initialiser in a scratch copy. Compare <code>policy.eligible(Ticket("B", 4))</code> and <code>policy.eligible(Ticket("C", 30))</code> after constructing <code>policy = EscalationPolicy(30, {"B"})</code>. B can still pass because the missing field is never read on that path. C exposes the error, an <code>AttributeError</code> when the base method tries to read <code>self.minimum</code>. This is why a passing test on the special case alone gives weak evidence. A caller promised exactly “wait at least 30” would be surprised by B. Expose the wider policy contract to callers that can accept either rule. If wait rules and overrides change independently, another design is to pass any fallback policy into an escalation wrapper. That avoids a separate subclass for every combination.</p>

<h2 id="desk-composition">Assemble the desk and test a substitution</h2>
<p>A desk uses a policy and an allowance. <strong>Composition</strong> builds a larger behaviour from collaborating objects. With <strong>dependency injection</strong> the caller supplies the collaborators, so the desk can use the same logic for an ordinary shift, an incident or a scripted test. The caller also chooses whether two desks share one allowance.</p>
<pre><code>class Desk:
    def __init__(self, policy: Policy, slots: Slots):
        self.policy = policy
        self.slots = slots

    def route(self, ticket: Ticket) -&gt; str:
        if not self.policy.eligible(ticket):
            return "routine"
        if self.slots.take():
            return "review"
        return "defer"</code></pre>
<figure><pre tabindex="0">Ticket ──→ Desk.route ──→ policy.eligible
                             ├─ False ──→ routine
                             └─ True ───→ slots.take
                                            ├─ True ──→ review
                                            └─ False ─→ defer</pre>
<figcaption>Eligibility runs first. Only an eligible ticket reaches the operation that spends capacity. Deferred tickets still need attention.</figcaption></figure>
<p>Run the following in arrival order with the two-slot allowance. A return ends the method immediately. If eligibility raises an error, execution stops before reaching <code>take</code>, preserving the budget. A routine case costs zero slots. An eligible case costs one only when a slot remains.</p>
<pre><code>desk = Desk(EscalationPolicy(30, {"B"}), Slots(2))
for case in [Ticket("A", 29), Ticket("B", 4), Ticket("C", 30), Ticket("D", 31)]:
    print(case.key, desk.route(case), desk.slots.remaining)</code></pre>
<table>
  <caption>Reconcile each call with the opening allowance</caption>
  <thead><tr><th scope="col">Input</th><th scope="col">Eligibility trace</th><th scope="col">Route</th><th scope="col">Balance</th></tr></thead>
  <tbody>
    <tr><td>A at 29</td><td>Absent, 29 below 30</td><td>routine</td><td>2 − 0 = 2</td></tr>
    <tr><td>B at 4</td><td>Present</td><td>review</td><td>2 − 1 = 1</td></tr>
    <tr><td>C at 30</td><td>Absent, 30 equals 30</td><td>review</td><td>1 − 1 = 0</td></tr>
    <tr><td>D at 31</td><td>Absent, 31 exceeds 30</td><td>defer</td><td>0 − 0 = 0</td></tr>
  </tbody>
</table>
<p>Three of four tickets qualify. Divide 3 by 4 to get 0.75, or 75% after multiplying by 100. Two of four receive a slot, so the review fraction is 2 ÷ 4 = 0.5, or 50%. The gap is one deferred case. Reporting just the second percentage hides excess demand. If an urgent case arrives last, this arrival-order allocator can defer it. A system that guarantees priority must either reserve space or reorder the work before spending the slots.</p>
<p>Building the key set takes expected work and storage proportional to the number of input keys for distinct, ordinary, bounded-length identifiers. Each subsequent set lookup has constant expected cost. Routing a stream of n tickets then takes expected work proportional to n and a fixed amount of additional state beyond the policy, provided we write each result immediately. The example list holds four tickets for readability. A policy that scans all urgent keys on each call would multiply the ticket count by the number of keys in a full scan.</p>
<h3>Control the dependency in a test</h3>
<pre><code>class RejectAll:
    def eligible(self, ticket):
        return False

desk = Desk(RejectAll(), Slots(1))
print(desk.route(Ticket("Z", 99)), desk.slots.remaining)  # routine 1</code></pre>
<p>This substitute returns a known answer. A “routine” result for a long wait shows that the desk consulted the supplied policy. Now simulate a changing sequence with the standard testing library.</p>
<pre><code>from unittest.mock import create_autospec

policy = create_autospec(Policy, instance=True, spec_set=True)
policy.eligible.side_effect = [False, True, True]
desk = Desk(policy, Slots(1))
for key in "XYZ":
    print(desk.route(Ticket(key, 0)))
print(policy.eligible.call_count)  # 3</code></pre>
<p>The mock is a substitute that also records calls. <code>instance=True</code> asks for a stand-in for one instance. The specification restricts the available methods and checks how they are called. <code>side_effect</code> supplies the next answer each time. Predict routine, review, defer. A duplicate call would consume the sequence too early. A passing test establishes how the desk uses the interface. Test the real policy separately for correct cutoffs and escalation keys. [<a href="https://docs.python.org/3.14/library/unittest.mock.html#create-autospec">Automatic mock specifications</a>]</p>

<h2 id="desk-practice">Run the shift and repair a broken design</h2>
<p>Save <a href="./examples/phase-02/review_desk.py" download>review_desk.py</a> and <a href="./examples/phase-02/test_review_desk.py" download>test_review_desk.py</a> together. Run these commands from that directory. The first prints the four rows in the table as key, route and balance. The second runs six checks and should end with OK. Lesson 2.5 explains the testing syntax.</p>
<pre><code>python3 review_desk.py
python3 -m unittest -v test_review_desk</code></pre>
<ol>
  <li>Change only the starting capacity to zero. Write the four routes before running. Compare the count of qualifying tickets with the count routed to review.</li>
  <li>In a copy, try reserving a slot before checking eligibility. Trace A and C. Run the boundary test and locate the first state discrepancy even if the printed route for A looks right. Restore the order.</li>
  <li>Implement <code>EitherPolicy(left, right)</code> using two injected policies. Return True if either accepts. Stop after the first acceptance. Test with a right-hand substitute that raises if called. Give the same combined policy to two desks sharing one slot and prove that two accepted candidates cannot both spend it.</li>
</ol>
<details><summary>Check your reasoning and compare an implementation</summary>
<p>With zero slots expect routine, defer, defer, defer. Three qualify and zero receive review. Reserving too early spends a slot on A, leaving one for B and none for C. A return-value check alone can miss A's side effect.</p>
<pre><code>class EitherPolicy:
    def __init__(self, left, right):
        self.left = left
        self.right = right

    def eligible(self, ticket):
        return self.left.eligible(ticket) or self.right.eligible(ticket)

right = create_autospec(Policy, instance=True)
right.eligible.side_effect = AssertionError("unexpected call")
rule = EitherPolicy(WaitPolicy(0), right)
shared = Slots(1)
print(Desk(rule, shared).route(Ticket("U", 0)))
print(Desk(rule, shared).route(Ticket("V", 0)))
right.eligible.assert_not_called()</code></pre>
<p>The threshold of zero accepts both cases immediately. One desk prints review, the other defer. Replace that threshold with one and a zero-minute ticket should expose the deliberate failure on the right.</p></details>
<h2 id="desk-revision">Revision sheet</h2>
<ul>
  <li>Draw a box for each instance and an arrow for each reference. Put per-instance mutable state inside the initialiser. A list defined on the class and mutated through instances can leak one shift's events into another.</li>
  <li>Use a data class for named observations. Validate inputs explicitly. Compare keys when the business question concerns identity across observations.</li>
  <li>State the interface, including side effects and failure behaviour. Trace overrides through the actual class and the next implementation reached through super.</li>
  <li>Inject collaborators to control sharing and isolate tests. Check the returned decision, the resulting state and the agreement with the real implementation.</li>
</ul>`
};
