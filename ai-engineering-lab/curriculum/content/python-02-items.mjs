export function addItems({ concept, choice, truth, number }) {
  const values = concept("ticket-values", "Values and missing observations",
    "In [0, None, 4], two tickets have a completed duration. Testing for truth retains only 4. Testing for absence removes just None and preserves the zero.");
  values("pending", choice("A feed guarantees either a nonnegative integer wait or None. Which test retains every completed wait, including immediate replies?", 2, [
    ["if wait", "Zero fails this condition."],
    ["if wait is not None", "Both zero and positive waits pass."],
    ["if wait is None", "This selects pending tickets."]
  ], "Distinguish absence from a valid zero before computing totals.", { difficulty: "beginner" }));
  values("contract", choice("A supplier sends 0, True, '0' and None. The contract admits exact nonnegative integers and pending None only. Which records should be rejected? Select all that apply.", [2, 3], [
    ["0", "Zero is a nonnegative integer."],
    ["True", "This is a Boolean, although Python permits True + 1."],
    ["'0'", "The supplied value is a string."],
    ["None", "Pending tickets are explicitly allowed."]
  ], "Check absence first, then require type(wait) is int and wait >= 0.", { scenarioType: "design" }));
  values("zero-id", truth("A partner treats '5' and '05' as distinct IDs. Converting both to integers before deduplication preserves the partner's identity rule.", false,
    "Both conversions produce 5.", "The conversion discards a meaningful character.", "Preserve the original text for comparisons."));
  values("flags", choice("Which imported value unexpectedly enters the true branch of if archived when a developer thinks every option means false?", 3, [
    ["0", "Numeric zero evaluates to false."], ["''", "An empty string evaluates to false."],
    ["'False'", "This string contains five characters."]
  ], "Decode flag text according to the schema before testing it."));
  values("rounding", choice("A daily job compares 0.1 + 0.2 with 0.3 in seconds and sees False. The inputs are defined in whole milliseconds. Which change preserves that resolution for exact comparisons?", 1, [
    ["Store 100, 200 and 300 as integer milliseconds.", "The integer sum is exactly 300."],
    ["Compare the objects using is.", "Identity does not measure numerical distance."],
    ["Use int on each fractional second value.", "All three become zero, erasing the durations."]
  ], "Use a unit in which all defined quantities can be represented as integers.", { scenarioType: "troubleshooting" }));
  values("mean", number("A dashboard averages completed waits in [0, 9, None, 3]. How many minutes should it report?", 4,
    "Skip None. The three valid waits sum to 0 + 9 + 3 = 12 minutes. Divide by 3 to get 4.", "Enter whole minutes"));
  values("cleaning", truth("A team runs channel.strip() on a string with leading and trailing spaces, discards the result and stores channel. The stored text still contains those spaces.", true,
    "The original string stays intact.", "strip produces another value.", "Bind the cleaned result before using it as a key."));

  const sequences = concept("ticket-sequences", "Order, slicing and comprehensions",
    "For waits [4, 6, 9], [-1] reads 9, [0:2] selects 4 and 6, and [::2] visits positions 0 and 2. A comprehension can filter before transforming these values.");
  for (const [id, expression, answer, reason, difficulty] of [
    ["latest", "waits[-1]", 12, "Counting one place backwards from the end finds 12.", "beginner"],
    ["stride", "sum(waits[1:5:2])", 9, "Positions 1 and 3 are 2 and 7. Stop before 5 and add 2 + 7 = 9.", "intermediate"],
    ["clip", "len(waits[3:20])", 3, "Only positions 3, 4 and 5 remain, giving three items.", "beginner"],
    ["reverse", "waits[::-1][2]", 7, "Reversing gives 12, 9, 7, 5, 2, 0. Position 2 holds 7.", "intermediate"],
    ["scaled", "sum([x * 2 for x in waits if x >= 7])", 56, "Double 7, 9 and 12 to get 14, 18 and 24. Add them to get 56.", "advanced"],
    ["overlap", "len(waits[:4] + waits[3:])", 7, "The first list has four items and the second has three. Joining them counts position 3 twice.", "intermediate"],
    ["tail", "sum(waits[-3:-1])", 16, "Start at the third last value 7, include 9 and stop before the last value. Add 7 + 9 = 16.", "intermediate"]
  ]) {
    sequences(id, {
      ...number("Which integer does the sampling script print? Here sum adds all selected numbers and len counts elements.", answer, reason),
      code: `waits = [0, 2, 5, 7, 9, 12]\nprint(${expression})`, difficulty, scenarioType: "code"
    });
  }
  sequences("tuple", choice("A one-channel configuration must stay a tuple even when it contains just web. Which expression meets that contract?", 2, [
    ["('web')", "These parentheses group a string."], ["('web',)", "The comma creates the tuple."],
    ["['web']", "This creates a list."]
  ], "Keep the trailing comma for a one-element tuple."));

  const keys = concept("ticket-keys", "Dictionary fields and set membership",
    "For {'minutes': None} the field exists and denotes pending. An empty dictionary has no field. Check membership or use a required lookup before interpreting the value.");
  keys("present", choice("A row {} must fail validation and {'minutes': None} must count as pending. Which check separates them?", 3, [
    ["row.get('minutes') is None", "Both rows satisfy this test."], ["bool(row.get('minutes'))", "Both give False."],
    ["'minutes' in row", "Only the pending record contains the key."]
  ], "Verify presence independently from meaning."));
  keys("overwrite", choice("A job builds {row['id']: row for row in rows} from IDs X, Y, X. The two X records disagree. Which observations hold? Select all that apply.", [1, 3], [
    ["Only two keys survive.", "X and Y are distinct."], ["The dictionary raises a duplicate-key error.", "Assignment replaces a prior value."],
    ["A separate check before insertion can detect the conflict.", "A seen set can flag the second X."]
  ], "Reject or reconcile repeated IDs while the conflicting input is still visible.", { scenarioType: "debugging", difficulty: "advanced" }));
  keys("pair", choice("Which value can serve as a dictionary key for a tenant plus its local ticket ID while keeping both strings distinct?", 1, [
    ["('east', '02')", "This tuple of strings is hashable."], ["['east', '02']", "Lists are unhashable."],
    ["('east', ['02'])", "The tuple includes an unhashable list."]
  ], "Use immutable hashable components for a composite key."));
  keys("order", truth("A queue keeps only a set of incoming IDs. The operator can reliably reconstruct the arrival order from iteration over this set.", false,
    "A set provides no insertion-order contract.", "Membership loses arrival order.", "Keep an ordered list for the sequence and a set for fast membership."));
  keys("equality", { ...number("How many keys remain in the imported status lookup?", 1,
    "True equals 1 and hashes alike. The second assignment replaces the first value under the same key."),
    code: "states = {1: 'numeric'}\nstates[True] = 'flag'\nprint(len(states))", difficulty: "intermediate", scenarioType: "code" });
  keys("empty", choice("The first call to seen.add('A') fails because seen = {} created the wrong container. What initialisation fits this method?", 2, [
    ["seen = []", "Lists have append."], ["seen = set()", "An empty set supports add."],
    ["seen = ()", "A tuple has fixed slots."]
  ], "Use set() for the initially empty collection of distinct IDs.", { scenarioType: "debugging" }));
  keys("replay", truth("A job calls seen.add(ticket_id) before testing if ticket_id in seen. Every successfully added ID will trigger its duplicate branch.", true,
    "Even a previously unseen ID is now present.", "The test observes the updated set.", "Check membership before inserting."));

  const copies = concept("ticket-copies", "Aliasing, mutation and copy depth",
    "If original = {'tags': []} and draft = original.copy(), their tag lists are identical objects. Appending through draft changes both views. Replacing draft['tags'] affects only that dictionary.");
  copies("alias", { ...number("How many elements does the original list contain after review?", 2,
    "The alias points to the same list. The append takes its length from one to two."),
    code: "original = ['open']\nreview = original\nreview.append('urgent')\nprint(len(original))", scenarioType: "code" });
  copies("repair", choice("A row has string fields and a list of string tags. Which working copies allow draft['tags'].append('seen') without changing the source? Select all that apply.", [1, 3], [
    ["Use deepcopy on the whole row.", "It creates a separate list for the tags."],
    ["Use row.copy() alone.", "The shallow copy still shares tags."],
    ["Use row.copy(), then replace draft['tags'] with row['tags'].copy().", "Both mutable layers to be edited are now separate."]
  ], "Follow each path to the object that receives append. Give the draft ownership of that list.", { scenarioType: "design" }));
  copies("identity", truth("Two separate empty lists are equal in content. This means that appending a tag to one also changes the other.", false,
    "Equality says nothing about sharing here.", "Separate lists can change independently.", "Use is to inspect object identity and == to compare contents."));
  copies("rebind", { ...number("How many tags remain on the source row?", 1,
    "The initial list is shared. Assigning [] replaces only the draft slot, so the source retains 'a'."),
    code: "source = {'tags': ['a']}\ndraft = source.copy()\ndraft['tags'] = []\nprint(len(source['tags']))", scenarioType: "code", difficulty: "intermediate" });
  copies("repeat", { ...number("How many tasks appear in the last bucket?", 2,
    "All three slots reference one list. The two appends change it from empty to ['a', 'b']."),
    code: "buckets = [[]] * 3\nbuckets[0].append('a')\nbuckets[1].append('b')\nprint(len(buckets[2]))", difficulty: "intermediate", scenarioType: "debugging" });
  copies("tuple-list", truth("A tuple ('A', []) stores an editable review history. Appending to the history list can succeed even though replacing a tuple slot would fail.", true,
    "The list can change in place.", "Tuple immutability applies to its slots.", "Follow the second slot to the mutable list."));
  copies("memo", { ...number("What does this attempt to isolate review buckets print?", 1,
    "The source has one list referenced twice. deepcopy builds one new list and points both copied slots at it. The append is visible through slot 1."),
    code: "from copy import deepcopy\nsource = [[]] * 2\ncopy = deepcopy(source)\ncopy[0].append(9)\nprint(len(copy[1]))", difficulty: "advanced", scenarioType: "code" });

  const frequency = concept("ticket-frequency", "Counting and growth of work",
    "For web, mail, web, a counter stores two keys with counts 2 and 1. A distinct-only set loses the second web observation. Scanning a list of earlier IDs examines 0 + 1 + 2 entries for three new IDs.");
  frequency("observed", number("A shift includes mail, web, mail, web, mail. The first mail ticket is pending and all others are complete. What count belongs in the completed mail bucket?", 2,
    "There are three mail tickets. Remove the one pending ticket to leave two."));
  frequency("memory", choice("A shift is too large to retain a second list of channels. The job must still reject every repeated ID within that shift. Which design meets both needs?", 2, [
    ["Keep only the channel counters.", "These discard IDs needed to detect duplicates."],
    ["Update the counts as valid tickets arrive and retain a set of seen IDs.", "This saves the channel list while retaining one ID per distinct ticket."],
    ["Convert the channels to a set and count each member once.", "This loses the frequency of repeated channels and cannot check IDs."]
  ], "A running tally needs one cell per category. Exact duplicate detection has a separate memory cost.", { scenarioType: "design" }));
  for (const size of [5, 9, 20, 50, 100, 250, 1000]) {
    const pairs = size * (size - 1) / 2;
    frequency("scan-" + size, {
      ...number(`A script tests each of ${size} distinct IDs against a list of all earlier IDs before appending. How many earlier entries does it examine in total?`, pairs,
        `The first search examines zero and the last examines ${size - 1}. Doubling the sum by pairing it with its reverse gives ${size} × ${size - 1} = ${pairs * 2}. Divide by 2 to get ${pairs} comparisons.`),
      difficulty: "intermediate"
    });
  }
  frequency("counter", truth("A standard Counter has no key 'phone'. Reading counts['phone'] immediately raises KeyError just as an ordinary dictionary would.", false,
    "A missing counter entry reads as zero.", "Counter supplies zero for a missing key through square brackets.", "Decide whether an absent category should be counted as zero or reported as missing data."));
}
