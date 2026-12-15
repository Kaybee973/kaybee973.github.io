export function addItems({ concept, choice, truth, number }) {
  const layout = concept("array-layout", "Shape, element type and indexing",
    "Rows [[2, 6], [5, 7], [8, 4]] form three tickets by two fields. Size is 3 × 2 = 6. Row index 1 and field index 0 give 5. Validate minutes before requesting int64.");
  layout("elements", number("A duration array has shape (7, 3), one row per ticket. How many separate measurements does it hold?", 21,
    "Each of seven rows holds three values. Multiply 7 × 3 = 21 elements."));
  layout("fraction", choice("A supplier sends 2.75 minutes in a batch that promises whole minutes. The validator only sees integers after conversion. Where should the contract be enforced?", 2, [
    ["After summing the integer array", "The discarded fraction is already lost."],
    ["On the supplied values before casting", "The fraction is still visible at the boundary."],
    ["By checking the array has two columns", "Shape cannot distinguish a fractional value."]
  ], "An integer cast can turn 2.75 into 2 and reduce the reported wait by 0.75 minute.", { scenarioType: "debugging" }));
  layout("position", { ...number("The columns represent wait, service and follow-up minutes in order. Which value does this retrieval produce?", 9,
    "Index 1 selects the second ticket [3, 9, 4]. Index 1 again selects its service value, 9."),
    code: "import numpy as np\nx = np.array([[8, 1, 7], [3, 9, 4]])\nprint(x[1, 1])" });
  layout("lists", choice("A feature builder receives a Python list row = [4, 6]. What will row + [2, 1] supply to the next stage?", 3, [
    ["[6, 7]", "Elementwise addition would require a different operation, such as adding compatible numerical arrays."],
    ["[10, 3]", "Neither input is summed."],
    ["[4, 6, 2, 1]", "List addition concatenates both inputs in order."]
  ], "Check operand types before interpreting the plus sign."));
  layout("field-order", choice("An exporter swaps the wait and service columns. Both contain valid whole minutes. Which checks could expose the swap? Select all that apply.", [1, 3], [
    ["Validate the ordered header against the expected field sequence.", "The field names encode which positions should be used."],
    ["Require a two-dimensional array of width two.", "Swapping two fields preserves the dimensions."],
    ["Check a known ticket with distinct wait and service against its named source fields.", "Unequal field values make a swap observable."]
  ], "Identifiers and field meanings can disappear during conversion. Preserve these facts at the boundary.", { scenarioType: "design" }));
  layout("overflow", truth("A long-running service uses a fixed-width signed integer array. The engineer concludes any possible lifetime sum will fit because each row fits.", false,
    "Adding representable terms can exceed the accumulator's range.", "The total needs its own bound.",
    "For a maximum of 9,999 per row, bound the total by row count × 9,999 and compare with the accumulator range."));
  layout("boolean", choice("A source sends [True, 7] to a validator requiring two ordinary whole-number measurements. Which check rejects the first value?", 1, [
    ["Require type(value) is int for each cell.", "True has type bool."],
    ["Require 0 <= value <= 9999.", "True compares numerically like 1."],
    ["Require isinstance(value, int).", "Python treats bool as a subclass of int."]
  ], "Reject a status flag before it can masquerade as one minute.", { scenarioType: "debugging" }));

  const sharing = concept("array-sharing", "Indexing, memory ownership and copies",
    "For x = np.array([[4, 1], [8, 2]]), editing x[:, 0] changes x. Editing a saved x[:, 0].copy() changes only that saved array. Use np.shares_memory to check the claim.");
  sharing("alias", { ...number("A reporting job edits a working column. What does the original array print?", 12,
    "The basic slice is a view. Its second entry refers to the original wait at x[1, 0], which becomes 12."),
    code: "import numpy as np\nx = np.array([[1, 3], [6, 7]])\nwork = x[:, 0]\nwork[1] = 12\nprint(x[1, 0])" });
  sharing("retention", choice("You need to retain 20 rows for a week after releasing a very large numerical array. The sample will be edited independently. Which design meets both goals?", 3, [
    ["Keep x[:20] and drop the name x.", "A view can retain the whole buffer."],
    ["Keep x under a new name and delete x.", "Another name still references all rows."],
    ["Save x[:20].copy() and release all remaining references to the source.", "The small slice acquires its own storage."]
  ], "Separate ownership requires allocating new storage. Account for every surviving view.", { scenarioType: "design" }));
  sharing("sample", { ...number("A reviewer edits the gathered sample. What value remains in the source?", 8,
    "The list [2, 0] triggers advanced indexing. Its result is a separate array, so the source at row 2 still contains 8."),
    code: "import numpy as np\nx = np.array([[3], [5], [8]])\ny = x[[2, 0], 0]\ny[0] = 0\nprint(x[2, 0])", difficulty: "intermediate" });
  sharing("write", truth("In a writable (4, 2) NumPy array, column 0 holds positive waits. The statement x[[1, 3], 0] = 0 directly changes both selected waits in the source.", true,
    "This is an assignment into the source array.", "Retrieving a separate sample and later editing it would behave differently.",
    "Locate the assignment target. Here x itself receives values at the selected positions."));
  sharing("column", choice("A downstream function requires a two-dimensional column of shape (8, 1) from x of shape (8, 3). It must share the second field's data. Which selection works?", 2, [
    ["x[:, 1]", "Integer indexing removes the field dimension."],
    ["x[:, 1:2]", "The slice keeps a length-one field axis and shares storage."],
    ["x[:, [1]]", "The index list retrieves a copy with the requested shape."]
  ], "Test both shape and shared storage. The shape alone cannot identify a view.", { scenarioType: "debugging" }));
  sharing("before", choice("A test intends to detect accidental mutation of x by plan(x). What should the test do? Select all that apply.", [1, 2], [
    ["Capture before = x.copy() before calling plan.", "The original bytes survive a later write."],
    ["Compare x with the captured independent snapshot after the call.", "A change to any cell becomes observable."],
    ["Set before = x before the call and compare its contents with x afterwards.", "Both references follow the same edits."]
  ], "Keep the expected baseline independent of the operation under test."));
  sharing("stride", { ...number("A row-by-row dense array stores five int64 fields per ticket. How many bytes separate corresponding waits in consecutive rows?", 40,
    "Each field occupies 64 ÷ 8 = 8 bytes. A row spans 5 × 8 = 40 bytes. A column view steps one whole row."),
    inputLabel: "Enter whole bytes", difficulty: "intermediate" });

  const broadcast = concept("array-broadcast", "Broadcasting and row versus field semantics",
    "For two rows [[2, 4], [6, 8]], adding flat [1, 3] adds one to the first field and three to the second. Fees shaped (2, 1) instead add one to both fields of row one and three to both fields of row two.");
  broadcast("last", { ...number("A flat field allowance is added to each ticket. What planned value does this print?", 11,
    "The final column receives 4 in every row. The last ticket's second field becomes 7 + 4 = 11."),
    code: "import numpy as np\nx = np.array([[3, 8], [5, 7]])\nprint((x + np.array([2, 4]))[1, 1])" });
  broadcast("square", choice("A 3-by-3 array stores three fields per ticket. Flat fees of [1, 6, 9] should apply one fee per ticket across all fields. The result has the right shape but wrong values. Which correction and check are appropriate?", 1, [
    ["Use fees[:, None] on the fee array and check that all fields of the second ticket rise by 6.", "Shape (3, 1) repeats the second fee within the second row."],
    ["Leave fees flat and verify the grand total.", "Each fee occurs three times either way, hiding the swap."],
    ["Use fees[None, :] and verify the result is 3-by-3.", "Shape (1, 3) still aligns fees with fields."]
  ], "Equal axis lengths allow the wrong operation to succeed. Check one row against the fee contract.", { scenarioType: "debugging", difficulty: "advanced" }));
  broadcast("conflict", choice("Why does adding a flat six-ticket fee array to observations of shape (6, 2) fail?", 2, [
    ["Broadcasting always requires the same number of axes.", "Leading singleton dimensions can be implicit."],
    ["The trailing lengths 2 and 6 are unequal and neither is 1.", "The flat vector meets the field dimension first."],
    ["NumPy rejects adding arrays with different element counts.", "A length-two allowance could apply to all six tickets."]
  ], "Insert a field axis to turn (6,) into (6, 1)."));
  broadcast("outer", { ...number("A column of four base costs has shape (4, 1). A flat array has three alternative fees. How many candidate costs does their sum contain?", 12,
    "Right alignment gives (4, 1) plus (1, 3), expanding to (4, 3). Each base receives each fee, giving 4 × 3 = 12."),
    difficulty: "intermediate" });
  broadcast("scalar", number("A planner adds scalar 2 to an array of four tickets with three fields each. By how many minutes does the sum of all entries rise?", 24,
    "There are 4 × 3 = 12 cells. Each gains two minutes, so the increase is 12 × 2 = 24."));
  broadcast("in-place", truth("After adjusted = values + extras on compatible ordinary numerical arrays, changing adjusted[0, 0] also changes values[0, 0].", false,
    "The sum creates a separate result.", "Editing the sum leaves the source untouched.",
    "Ordinary array addition allocates the result. An in-place update to values itself would change the baseline."));
  broadcast("fields", choice("With input shape (10, 3), which allowance shapes apply one distinct allowance per field to every ticket? Select all that apply.", [2, 3], [
    ["(10, 1)", "This supplies one allowance per ticket."],
    ["(1, 3)", "The single row is reused across ten tickets."],
    ["(3,)", "The missing leading axis acts like a length-one row dimension."]
  ], "Match the three field positions and expand the row dimension."));

  const reduction = concept("array-reduction", "Axis reductions and interpretation",
    "In [[2, 7], [3, 6]], summing axis 0 gives [5, 13] across tickets. Summing axis 1 gives [9, 9] per ticket. Both add to 18, so test the individual quantities too.");
  reduction("handling", { ...number("The columns are wait and handling minutes. What total does the print statement produce?", 14,
    "Summing down the rows gives [1 + 8 + 4, 7 + 5 + 2] = [13, 14]. Index 1 selects handling."),
    code: "import numpy as np\nx = np.array([[1, 7], [8, 5], [4, 2]])\nprint(x.sum(axis=0)[1])" });
  reduction("centre", choice("For x of shape (5, 2), subtract each row's own mean from both entries in that row. Which expression works?", 3, [
    ["x - x.mean(axis=0)", "This removes each field's mean across tickets."],
    ["x - x.mean(axis=1)", "Shape (5,) cannot align with the trailing length 2."],
    ["x - x.mean(axis=1, keepdims=True)", "A (5, 1) result matches the five tickets and expands across fields."]
  ], "Combine the fields, then preserve the axis needed to distribute each mean back to its own row.", { scenarioType: "debugging", difficulty: "advanced" }));
  reduction("agents", choice("Observed [wait, service] rows are [8, 2] and [5, 3]. Waiting uses no agent. Which staffing input captures only observed agent-minutes?", 2, [
    ["18", "That adds waiting to service."],
    ["5", "Service consumes 2 + 3 agent-minutes."],
    ["13", "This is the sum of customer waits."]
  ], "Identify the resource consumed by each field before combining them."));
  reduction("averages", { ...number("A row [9, 3] is centred by subtracting its own mean. What is the new second entry?", -3,
    "The row mean is (9 + 3) ÷ 2 = 6. Subtract it from the second entry to get 3 − 6 = −3."),
    difficulty: "intermediate", inputLabel: "Enter a signed integer" });
  reduction("one-row", choice("A one-ticket batch has shape (1, 4). Its caller needs a one-dimensional array with one total for each ticket. Which expression supplies that contract?", 1, [
    ["x.sum(axis=1)", "Combining four fields leaves the ticket axis of length one."],
    ["x.sum()", "All axes disappear, giving a scalar."],
    ["x.sum(axis=0)", "The ticket axis disappears, leaving four fields."]
  ], "Even a single-ticket result must retain its ticket axis for the next operation."));
  reduction("reconcile", truth("A test confirms the sum of per-ticket totals equals the sum of per-field totals on a small integer fixture. This proves the field order matches the producer.", false,
    "Reordering fields preserves the grand total.", "A separate check on a known field is necessary.",
    "Swap two fields and recalculate. Each observation still contributes once, so totals alone cannot detect the error."));
  reduction("audit", choice("A report must return elapsed minutes per ticket for a batch with two non-overlapping durations per ticket. Which tests exercise the axis choice? Select all that apply.", [1, 3], [
    ["Check for three outputs on a three-ticket fixture.", "A field sum would give two."],
    ["Check that all totals are nonnegative on nonnegative input.", "A sum on the wrong axis also passes."],
    ["Compare every output with a loop adding the two values of each ticket.", "This tests values and their association with rows."]
  ], "Use a non-square fixture and a separate reference calculation.", { scenarioType: "design" }));

  const cost = concept("array-cost", "Storage accounting and equivalent benchmarks",
    "A (100, 2) int64 input holds 100 × 2 × 8 = 1,600 payload bytes. A separate adjusted array adds another 1,600. Benchmark arithmetic on prepared inputs, then time conversion too if the caller sends lists.");
  cost("payload", number("A batch stores 25 rows of three int64 values each. How many bytes of element data does the dense array hold?", 600,
    "The array holds 25 × 3 = 75 numbers. Each needs 64 ÷ 8 = 8 bytes. Multiply 75 × 8 = 600.", "Enter whole bytes"));
  cost("service", choice("A service receives lists and returns lists. A benchmark on ready-made arrays reports a threefold speedup for 40,000 rows. Most requests contain four rows. What evidence would support replacing the loop for all requests?", 2, [
    ["Compare the two calculations at four and 40,000 rows, starting with prepared data.", "This covers the sizes but omits conversion costs the service will pay."],
    ["Time identical requests at representative sizes through both complete paths and check output equality.", "Both paths now cross the same boundaries and include the common short requests."],
    ["Time list-to-list processing on 40,000 rows with and without the change.", "This answers the large-batch question alone. Conversion costs can matter more on four rows."]
  ], "Check the caller's real input sizes, validation, conversions and output format. A large-batch speedup can coexist with a slowdown on the typical request.", { scenarioType: "design", difficulty: "professional" }));
  cost("per-call", { ...number("A timer reports 0.045 seconds for a batch of 15 calls. What was the average duration per call in milliseconds?", 3,
    "Divide 0.045 seconds by 15 to obtain 0.003 seconds per call. Multiply by 1,000 to get 3 milliseconds.", "Enter whole milliseconds"),
    difficulty: "intermediate" });
  cost("shared", truth("Taking a basic column view of a large dense array immediately allocates another dense buffer holding every value of that column.", false,
    "A basic slice shares the existing data.", "The view describes positions in the source buffer.",
    "Distinguish a view's visible element bytes from additional storage. Keeping a view alive can retain the source."));
  cost("bounded", choice("The adjusted array no longer fits in memory. The caller only needs one running grand total of small integers known to fit. Which changes help? Select all that apply.", [1, 2], [
    ["Process a bounded number of rows at a time.", "The adjusted temporary can now be limited to a block."],
    ["Accumulate a partial sum and release each processed block.", "The consumer only needs one running result."],
    ["Keep every adjusted block in a list until the end.", "All adjusted values remain live together."]
  ], "Count live allocations, including objects retained by containers.", { scenarioType: "design" }));
  cost("growth", number("Each ticket needs two field adjustments and one addition to combine the fields. With 1,200 tickets, how many additions does this model of the calculation require?", 3600,
    "The work is 2 + 1 = 3 additions per ticket. Multiply 1,200 × 3 = 3,600."));
  cost("repeat", choice("Five comparable timing samples fluctuate sharply and the loop sometimes wins. What should the report include?", 3, [
    ["Only the run with the largest advantage for arrays", "This hides how the result varies."],
    ["A claim that doubling input always doubles elapsed time exactly", "Operation counts alone do not establish wall time."],
    ["All samples, input sizes, environment and timed boundaries", "These allow a reviewer to interpret noise and repeat the measurement."]
  ], "Check numerical equivalence first. Measure at relevant sizes and disclose the variation."));

  for (const [rows, fields] of [[16, 2], [35, 4], [125, 3], [80, 5]]) {
    const matrix = rows * fields * 8;
    const totals = rows * 8;
    cost(`buffers-${rows}-${fields}`, {
      ...number(`A report keeps a dense int64 input of shape (${rows}, ${fields}), a separate adjusted copy of equal size and one independent int64 total per row. How many payload bytes are held by those three arrays together?`,
        2 * matrix + totals, `One matrix uses ${rows} × ${fields} × 8 = ${matrix} bytes. The row totals use ${rows} × 8 = ${totals}. Both matrices plus totals give ${matrix} + ${matrix} + ${totals} = ${2 * matrix + totals} bytes.`, "Enter whole bytes"),
      difficulty: "advanced"
    });
  }
}
