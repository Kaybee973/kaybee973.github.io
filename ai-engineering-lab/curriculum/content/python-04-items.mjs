export function addItems({ concept, choice, truth, number }) {
  const state = concept("desk-state", "Instance state and method calls",
    "With a = Slots(2) and b = a, b.take() spends one of a’s two slots. A separate Slots(2) still holds both. Mark the receiver of each call before subtracting.");
  state("alias", { ...number("Slots.take spends one available slot. How many slots does a have after these calls?", 2,
    "a and b refer to one allowance. Subtract two successful calls from four. c has its own allowance."),
    code: "a = Slots(4)\nb = a\nc = Slots(4)\nb.take()\nc.take()\na.take()" });
  state("history", choice("Two desks unexpectedly show each other’s events. Both append through self.history, and history = [] appears in the class body. Which fix isolates shifts?", 2, [
    ["Clear history whenever a desk opens.", "Clearing the shared object also erases the other desk’s events."],
    ["Assign self.history = [] in each initialiser.", "Each initialisation evaluates a new list expression."],
    ["Use a different local name for each desk.", "Different names still reach the class-level list."]
  ], "Trace the location where each list is constructed.", { scenarioType: "debugging" }));
  state("bound", truth("A scheduler stores callback = allowance.take for a fresh Slots(1) instance named allowance and queues it without invoking it. A slot has already been spent.", false,
    "Looking up a bound method only captures the receiver.", "The subtraction happens when callback() runs.",
    "Find the parentheses that invoke the operation. Merely storing the method delays the call."));
  state("rebinding", { ...number("A successful take subtracts one. What is old.remaining after the replacement?", 1,
    "old still references the original object after its single successful call. The new object starts at seven, then falls to six."),
    code: "day = Slots(2)\nold = day\nday.take()\nday = Slots(7)\nday.take()", difficulty: "intermediate" });
  state("receiver", choice("When refactoring a normal instance method, which expression invokes the same operation as allowance.take() for an instance of Slots?", 3, [
    ["Slots.take()", "The method requires the receiving instance."],
    ["allowance.take(allowance)", "A bound method already supplies the receiver."],
    ["Slots.take(allowance)", "Lookup on this class leaves the instance argument explicit."]
  ], "Write out the first parameter self and count how many arguments the call supplies."));
  state("local", choice("The balance always prints five, even after take returns True. Which edit updates the attribute read by the next call?", 1, [
    ["self.remaining -= 1", "This assigns the new integer back to the receiver."],
    ["remaining = self.remaining - 1", "The local disappears when the method returns."],
    ["self.remaining - 1", "This expression discards its result."]
  ], "Look at the assignment target. It must be the attribute the next call reads.", { scenarioType: "debugging" }));
  state("workers", choice("Two independent processes each construct Slots(3) for a single three-slot shift. Which changes or observations apply? Select all that apply.", [1, 3], [
    ["Together they could approve six cases.", "Two independent objects each start with three."],
    ["Renaming both instances shift enforces the cap.", "Process-local names cannot coordinate state."],
    ["One shared reservation service can enforce a coordinated check and update.", "It can own the authoritative allowance across callers."]
  ], "Twice three gives six potential admissions. The invariant must cover both workers.", { scenarioType: "design", difficulty: "advanced" }));

  const record = concept("desk-record", "Data classes, validation and equality",
    "Ticket('A', 5) and a second Ticket('A', 5) compare equal by their fields. They are distinct objects. A later Ticket('A', 6) has the same business key but different fields. Validate minutes during construction.");
  record("key", choice("Two snapshots Ticket('Q', 3) and Ticket('Q', 8) describe one case. How should an audit count distinct case IDs?", 3, [
    ["Compare the objects with is.", "Each snapshot is a different instance."],
    ["Compare the complete records with generated equality.", "The minute fields disagree."],
    ["Count the distinct key values.", "The key remains Q in both observations."]
  ], "Specify the unit of analysis before choosing an equality test.", { difficulty: "beginner" }));
  record("nested", truth("A frozen data class stores an ordinary list of tags. A caller holding that same list can still append a new tag.", true,
    "The nested list retains its own mutation methods.", "Freezing blocks field reassignment but leaves nested lists mutable.",
    "Follow the reference into the list. Use a tuple of immutable elements for a fixed snapshot."));
  record("annotations", choice("An import constructs a data class whose only field is minutes: int. It accepts '8' as text. What enforces whole nonnegative minutes at construction?", 1, [
    ["Check the exact integer type and range in __post_init__.", "The generated initialiser invokes this validation."],
    ["Use frozen=True alone.", "Freezing affects assignment after construction."],
    ["Add -> int to a display method.", "The return annotation cannot validate constructor inputs."]
  ], "Decide whether a boundary should reject or parse text and implement that rule explicitly.", { scenarioType: "debugging" }));
  record("bool", number("Ticket accepts nonblank key 'A' and minutes only when type(minutes) is int and minutes >= 0. How many of 0, False, 1.0, -1 and 4 pass independently?", 2,
    "Zero and four pass. False and 1.0 fail the exact type check. Minus one fails the range check."));
  record("equality", choice("A plain Observation class defines only __init__. Two separate observations with identical fields compare unequal. Which changes would support value comparisons? Select all that apply.", [1, 2], [
    ["Compare the corresponding field pairs explicitly.", "This tests the chosen values directly."],
    ["Use a data class with default equality and those declared fields.", "Its generated equality checks fields for the same class."],
    ["Replace == with is.", "The instances are still distinct."]
  ], "Plain object equality here follows identity. A field comparison expresses the intended equivalence."));
  record("repr", truth("A team logs every generated data-class representation. Setting frozen=True is enough to hide customer notes declared as ordinary fields.", false,
    "A frozen record still displays ordinary fields by default.", "Display and assignment are separate behaviours.",
    "Use an explicit log message that includes only approved fields."));
  record("sequence", choice("A data class validates a nonempty key in __post_init__. A developer replaces its generated __init__ with a hand-written one that only assigns fields. Blank keys now pass. Why?", 2, [
    ["Post-initialisation runs automatically only on frozen records.", "The generated initialiser can call it in mutable records too."],
    ["The replacement initialiser never invokes the validation.", "The generated method previously supplied that call."],
    ["Blank strings always satisfy an annotation of str, so a validation function cannot reject them.", "Explicit checks can reject a blank string."]
  ], "Inspect the construction path and restore explicit validation or the generated initialiser.", { scenarioType: "debugging", difficulty: "advanced" }));

  const contract = concept("desk-contract", "Interfaces and behavioural contracts",
    "For a 30-minute inclusive cutoff, 29 fails and 30 passes. Both tests must return a Boolean and leave the allowance unchanged. A callable method with an incompatible result can break this agreement.");
  contract("boundary", number("A policy admits waits of at least 15 minutes. How many of 0, 14, 15, 15 and 20 qualify before applying capacity?", 3,
    "Both values equal to 15 pass. Twenty passes too. Add 2 + 1 = 3."));
  contract("text", choice("A policy returns the string 'False' on rejection. The desk uses if not policy.eligible(t) and has a slot. Which outcome and cause match Python?", 2, [
    ["Routine, because the word means false.", "Python tests the string’s truth value."],
    ["Review, because the nonempty string is truthy.", "The routine branch is skipped and the slot can be taken."],
    ["An immediate type error from the annotation.", "Ordinary annotations do not enforce runtime types."]
  ], "Check the actual result type in the substitute and in the real implementation.", { scenarioType: "debugging", difficulty: "advanced" }));
  contract("structural", truth("A new class provides eligible(ticket) with the required Boolean result and no side effects. It can be used by the desk even without explicitly inheriting Policy.", true,
    "The desk uses the method the object supplies.", "The protocol supports structural compatibility.",
    "Compare the available operation and its behaviour with what the caller needs."));
  contract("side-effect", choice("A policy computes a correct eligibility Boolean but reserves a slot before returning True. The desk also reserves a slot. What failed?", 3, [
    ["The ticket has an invalid identity.", "The error occurs with one valid ticket."],
    ["The cutoff is too low.", "A different threshold still permits two reservations."],
    ["The policy violated the side-effect agreement.", "The desk should own the single reservation."]
  ], "A signature alone cannot guarantee the number of writes.", { scenarioType: "debugging" }));
  contract("missing", choice("An injected predictor exposes only score(ticket), a Python float from zero to one. Which adapter satisfies the desk if scores of 0.8 or higher qualify?", 1, [
    ["Define eligible(ticket) returning score(ticket) >= 0.8.", "The comparison maps a valid score to the required Boolean."],
    ["Rename the object Policy.", "A binding name adds no methods."],
    ["Return the raw score from eligible.", "A positive 0.2 would count as true."]
  ], "Adapt both the method name and the result semantics.", { scenarioType: "design" }));
  contract("probes", choice("Which tests directly check the contract of a pure inclusive 10-minute eligibility rule? Select all that apply.", [2, 3], [
    ["Assert that the implementation stores a list named settings.", "The contract permits different internal representations."],
    ["Require an actual Boolean True for a 10-minute ticket.", "This tests the boundary and result type."],
    ["Check that evaluating the ticket leaves capacity unchanged.", "The operation must have no reservation side effect."]
  ], "Test promises that callers depend on, including values and observable changes."));
  contract("capacity", number("A dry run calls a conforming eligibility policy for 40 tickets. It returns True 17 times. Starting with 12 slots, how many remain if no desk ran?", 12,
    "Eligibility alone consumes zero slots, so 12 − 0 = 12."));

  const inheritance = concept("desk-inheritance", "Overrides and lookup order",
    "Escalation checks the key first. B can pass immediately. For an unknown key, super().eligible(ticket) uses the parent wait rule on this same instance, so the parent’s initialisation must have run.");
  inheritance("calls", number("An escalation override tests membership before using or to fall back to its base rule. The urgent keys are A and B. For arrivals A, Z, B, C, D, how many base calls occur?", 3,
    "A and B short-circuit. Z, C and D reach the fallback, for three calls."));
  inheritance("missing", choice("An override accepts urgent keys. Every other key triggers an error about a missing minimum on the same object. What explains the split?", 1, [
    ["The subclass omitted base initialisation, and only fallback reads minimum.", "An urgent match skips the read."],
    ["All urgent tickets have negative waits.", "The urgent path consults the key."],
    ["Inheritance copies every attribute into every instance automatically.", "The assignment in the base initialiser must execute."]
  ], "Exercise both paths through the or expression.", { scenarioType: "debugging", difficulty: "advanced" }));
  inheritance("recursion", choice("The fallback inside an override named eligible calls self.eligible(ticket) for the same unlisted key. How should it reach the inherited implementation?", 3, [
    ["Call self.eligible(ticket) twice.", "The first call already repeats."],
    ["Use self.eligible without parentheses.", "This gives a bound method instead of a decision."],
    ["Call super().eligible(ticket).", "This continues lookup beyond this override."]
  ], "Trace the receiver and lookup start each time the method runs.", { scenarioType: "debugging" }));
  inheritance("polymorphism", choice("A four-minute B ticket goes first to WaitPolicy(30) and then to EscalationPolicy(30, {'B'}). Which Boolean pair is returned?", 2, [
    ["False, False", "The second rule recognises the urgent key."],
    ["False, True", "The first comparison fails and the second policy accepts by key."],
    ["True, True", "The ordinary policy has no escalation logic."]
  ], "Each receiver selects its own implementation."));
  inheritance("snapshot", truth("An escalation rule saves frozenset(keys) when keys contains only the two strings A and B. Adding 'X' to the caller's original set later automatically escalates a new zero-minute X under a 30-minute cutoff.", false,
    "The saved membership snapshot excludes the later addition.", "X falls through to a failing wait check.",
    "Track the copied collection and compare 0 with 30."));
  inheritance("combination", choice("Urgency may be combined independently with many interchangeable fallback rules. Which design avoids writing an escalation subclass per rule?", 1, [
    ["Inject a fallback policy and call its eligible method for unlisted tickets.", "The wrapper accepts different implementations through one interface."],
    ["Hard-code WaitPolicy.eligible in every wrapper.", "This fixes the fallback to a single rule."],
    ["Require the desk to branch on every possible class name.", "Every new rule then requires a desk edit."]
  ], "A collaborating policy lets one wrapper support many combinations.", { scenarioType: "design", difficulty: "advanced" }));
  inheritance("strength", truth("A caller requires eligibility exactly when wait is at least 60. An override that also admits urgent zero-minute tickets preserves that exact promise.", false,
    "The override changes the result below 60 for urgent keys.", "A zero-minute urgent ticket is a counterexample.",
    "Substitution must preserve the agreement the caller actually uses."));

  const composition = concept("desk-composition", "Composition, capacity and test doubles",
    "For scripted answers False, True, True and one slot, a desk returns routine, review, defer. Verify the calls, route sequence and final balance to catch double spending.");
  composition("script", number("Two desks share three slots. One routes eligible, ineligible, eligible. The other then routes eligible, eligible. Only eligible arrivals with no slot defer. How many defer?", 1,
    "The first desk spends two. The second spends the last slot on its first ticket. Its next eligible ticket defers."));
  composition("fake", choice("A scripted substitute yields False then True. The first ticket is routine, but the second exhausts the script before a decision. Which checks isolate extra evaluations? Select all that apply.", [1, 3], [
    ["Check eligible.call_count after each route.", "Any unexpected extra evaluation becomes visible."],
    ["Give the script ten more values and assert only the final balance.", "That can hide unexpected calls."],
    ["Run a single ticket with just one scripted result.", "A second call on the same ticket will expose the exhausted sequence."]
  ], "Match one eligibility call to each arrival and inspect the first deviation.", { scenarioType: "debugging", difficulty: "advanced" }));
  composition("early", truth("A desk starts with one slot. It reserves the slot before evaluating a routine ticket and keeps the reservation on rejection. The full allowance remains available for the next ticket.", false,
    "Even rejected tickets spend slots in this design.", "A single routine arrival with one slot exposes the loss.",
    "Compare the balance before and after a negative decision."));
  composition("injection", choice("Which setup can verify that an eligibility failure leaves the desk’s allowance untouched?", 2, [
    ["Only check that the desk was constructed.", "Construction never invokes eligibility."],
    ["Inject a raising policy, check the error, then compare the balance with its starting value.", "Both the failure and the state guarantee are exercised."],
    ["Inject a policy that always accepts.", "This bypasses the failure path."]
  ], "Control the dependency and observe the state after failure.", { scenarioType: "design" }));
  composition("demand", number("Eight tickets arrive. Six qualify and four receive review. What percentage of all arrivals qualify?", 75,
    "Six divided by eight equals 0.75. Multiply by 100 to get 75. The four completed reviews describe a different measure.", "Enter a percentage from 0 to 100"));
  composition("priority", choice("An urgent ticket arrives last when earlier eligible cases have filled every slot. Which design guarantees space for one urgent case when capacity is positive?", 3, [
    ["Evaluate urgency twice on arrival.", "Re-evaluation cannot free a spent slot."],
    ["Increase the ordinary cutoff by one minute.", "Earlier tickets could still all exceed the revised cutoff."],
    ["Reserve one slot exclusively for the first urgent arrival.", "Ordinary arrivals cannot spend the protected slot."]
  ], "Distinguish recognising urgency from reserving capacity for it.", { scenarioType: "design", difficulty: "advanced" }));
  composition("isolation", truth("A test scripts True on a mock for every ticket and checks routing. Its success verifies the real policy’s cutoff equality.", false,
    "The mock supplied the result independently of the wait.", "The real comparison was never exercised.",
    "Run a separate test on the real rule at the exact cutoff."));
}
