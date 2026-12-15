export function addItems({ concept, choice, truth, number }) {
  const axes = concept("plot-axes", "Figure structure, scales and units",
    "One figure can hold three Axes panels. On a linear 100-pixel scale from 0 to 20 minutes, each minute occupies 100 ÷ 20 = 5 pixels. A wait of 6 sits 6 × 5 = 30 pixels above the bottom.");
  axes("panels", number("An analyst calls plt.subplots(2, 3) to compare queue performance. How many plotting panels are created in the figure?", 6,
    "The layout has two rows with three panels in each. Multiply 2 × 3 = 6."));
  axes("limits", { ...number("A panel is 120 pixels tall. Its linear wait axis starts at 10 minutes and ends at 30. How many pixels above the bottom is a 15-minute wait?", 30,
    "The range is 30 − 10 = 20 minutes. Divide 120 by 20 for 6 pixels per minute. The wait is 15 − 10 = 5 minutes above the baseline, so 5 × 6 = 30 pixels.", "Enter whole pixels"),
    difficulty: "intermediate" });
  axes("seconds", choice("A monitoring feed switches from minutes to seconds. The dashboard must still show minutes. What should change?", 3, [
    ["Keep the second values and keep the minute label.", "A wait of 120 seconds would be reported as 120 minutes."],
    ["Divide only the tick labels by 60 and leave minute-based threshold coordinates untreated alongside raw seconds.", "Data and threshold positions would use different numerical units."],
    ["Divide incoming durations by 60 and verify a 120-second wait lands at 2 minutes.", "Both plotted values and the existing minute axis use the same unit."]
  ], "Convert measurements once at the boundary. Check a known point against its unit.", { scenarioType: "debugging" }));
  axes("zoom", truth("A linear wait chart changes its vertical limits from 0–20 to 5–15 at fixed panel height. The visual distance from 7 to 9 minutes doubles.", true,
    "Halving the visible range doubles the distance per minute.", "The time difference is unchanged, but the scale has changed.",
    "A two-minute change covers 2 ÷ 20 = 10% of the first height and 2 ÷ 10 = 20% of the second."));
  axes("labels", choice("Three panels show time of day, a distribution and paired measurements from a shift. Which details make this figure interpretable? Select all that apply.", [1, 3], [
    ["Label each axis with its own quantity and unit.", "A horizontal position may represent an hour in one panel and minutes in another."],
    ["Label every y axis Minutes because the source table contains durations.", "A histogram may count tickets on the vertical axis."],
    ["Report the shift's time zone and exclusions.", "These define the time reference and population represented."]
  ], "State the unit of each mark and disclose shared sample information.", { scenarioType: "design" }));
  axes("title", choice("One page contains three panels, all computed on the same 92 complete tickets. Where should a shared sample description go?", 1, [
    ["fig.suptitle with the common sample description", "The figure owns the page-wide title."],
    ["Set the third panel's y label to the sample description.", "This would erase the measurement name on one axis."],
    ["Replace time ticks with the number of complete tickets.", "The tick labels would lose their time interpretation."]
  ], "Use panel labels for coordinate meanings and the figure title for shared context."));
  axes("comparison", choice("Two same-size panels use linear vertical scales with limits of 0–10 and 0–100 minutes. Both lines rise by half the panel height. What conclusion follows?", 2, [
    ["Both waits grew by five minutes.", "The larger range changes the meaning of half the height."],
    ["The first rose by five minutes and the second by fifty.", "Half of 10 is 5. Half of 100 is 50."],
    ["Both final waits must equal half the maximum.", "The starting values are unspecified."]
  ], "Read each axis before comparing visual distances. Use common limits for direct visual comparisons."));

  const time = concept("plot-time", "Ordering, gaps and temporal summaries",
    "Rows (11, 6), (9, 2), (10, 4) become (9, 2), (10, 4), (11, 6) when sorted together. The changes are +2 and +2. A gap requires a visible break or a different representation.");
  time("fall", number("A time plot shows a wait of 11 minutes at hour 14 and 4 minutes at hour 15. What signed change, later minus earlier, should the caption report?", -7,
    "Subtract the earlier value from the later one. The change is 4 − 11 = −7 minutes, a decrease.", "Enter signed whole minutes"));
  time("gaps", choice("A sensor stopped sending tickets at 11. Valid points exist at 10 and 12. Which actions avoid presenting an invented measurement? Select all that apply.", [1, 3], [
    ["Show a gap at 11 and disclose the outage.", "The break distinguishes missing observation from measured service."],
    ["Plot a measured wait of zero at 11.", "An outage supplies no wait measurement."],
    ["Show only observed points with time labels and explain the gap.", "No connecting line or inserted value implies a measurement at 11."]
  ], "Define what an absent record means before connecting the available points.", { scenarioType: "design" }));
  time("shuffle", choice("Input (hour, wait) rows are (12, 8), (10, 3), (11, 5). A developer sorts the hours alone and plots the original waits. What error appears at hour 10?", 3, [
    ["It shows 3, the observed value.", "The original first wait is 8."],
    ["It shows 5 from hour 11.", "Five remains in the third position."],
    ["It shows 8 from hour 12.", "The first sorted hour pairs with the original first wait."]
  ], "Sort whole records so the two coordinates travel together.", { scenarioType: "debugging" }));
  time("mean", number("An hourly summary has three complete waits of 1, 5 and 12 minutes at 09:00. What height represents that hour's mean wait?", 6,
    "Sum 1 + 5 + 12 = 18 minutes. Divide by three tickets for 6 minutes.", "Enter whole minutes"));
  time("overnight", truth("Sorting UTC hour numbers alone in ascending order puts 23:00 on Monday before 01:00 on Tuesday in chronological order.", false,
    "Ascending hour numbers place 1 before 23.", "The date determines which hour comes first across midnight.",
    "Use a complete timestamp including date and a common time reference."));
  time("interpolation", choice("A line connects 2 minutes at 10:00 to 8 minutes at 11:00. A manager reads 5 minutes at 10:30. What does the drawing establish?", 1, [
    ["Five lies midway on the drawn straight segment. No 10:30 measurement was supplied.", "Half of the six-minute rise is three, giving 2 + 3 = 5."],
    ["Exactly one ticket at 10:30 waited five minutes.", "No ticket at that time appears in the inputs."],
    ["Every wait in the interval lay between two and eight.", "The two observations do not constrain unobserved waits."]
  ], "Identify observed points before making claims about intermediate times."));
  time("repeat", choice("A chart expects one observation per hour. Two tickets arrive at 14, one waits 1 minute and one waits 9. The team wants a single hourly average point. What should it show?", 2, [
    ["10 minutes labelled average wait", "This is the sum of both waits."],
    ["5 minutes labelled hourly mean, with sample count 2", "The plotted unit is one hour summarising two tickets."],
    ["9 minutes labelled average wait", "This selects the maximum."]
  ], "The mean is (1 + 9) ÷ 2 = 5. Label both the statistic and its denominator."));

  const bins = concept("plot-bins", "Histogram edges, counts and scale",
    "With edges 0, 3, 6 and waits 0, 3, 5, 6 the first bin holds 0. The last includes both endpoints, so it holds 3, 5, 6. Counts [1, 3] sum to four tickets.");
  bins("internal", number("A count histogram uses edges 0, 4, 8, 12 and waits 2, 4, 5, 7, 8, 12. How many tickets enter the middle bin?", 3,
    "The middle bin includes 4 and excludes 8. The waits 4, 5 and 7 contribute three tickets."));
  bins("tail", choice("A plot has 100 valid nonnegative waits, yet the heights sum to 98. Bin edges span 0 through 20. Two waits equal 25. What should the engineer do?", 1, [
    ["Extend the common bin range and check that all 100 observations contribute.", "The two waits above the final edge were excluded."],
    ["Treat the two extra waits as zero.", "That moves the longest waits into the shortest interval."],
    ["Increase the y-axis maximum.", "Changing the count scale cannot recover observations outside the bin range."]
  ], "Reconcile the bar total with the eligible population before interpreting the distribution.", { scenarioType: "debugging", difficulty: "advanced" }));
  bins("final", number("A wait histogram has edges 0, 5 and 10. Observations are 0, 4, 5, 5, 10. What is the last bar's height in tickets?", 3,
    "The final interval includes 5 and 10. Two fives plus one ten give 3 tickets."));
  bins("border", truth("With edges 0, 2, 4, 6 a wait of exactly four minutes contributes to both bars touching four.", false,
    "The interval ending at the interior edge excludes that edge.", "The wait belongs only in the interval starting at four.",
    "The second interval runs from 2 inclusive to 4 exclusive. The final interval includes 4 through 6."));
  bins("threshold", choice("A histogram bin covers 4 up to 8 minutes and contains ten tickets. The manager wants the exact count of waits at least 6 minutes. What additional work is needed?", 3, [
    ["Count all ten because six lies in that interval.", "Some waits may be below six."],
    ["Count half because six splits the width equally.", "Equal widths do not imply equal counts."],
    ["Apply the threshold to the raw waits or rebuild the bins with six as an interior edge.", "This separates observations on the correct side of the threshold."]
  ], "A bar loses positions within its interval. Use a boundary aligned with the decision."));
  bins("bars", choice("Counts of 90 and 100 tickets are drawn as bars starting at 80. How does this affect the apparent comparison?", 2, [
    ["Their visible lengths retain the ratio 90 to 100.", "Subtracting 80 changes both lengths."],
    ["The second bar looks twice as long even though it represents only ten more tickets.", "The visible lengths are 90 − 80 = 10 and 100 − 80 = 20."],
    ["The source counts become 10 and 20.", "Axis limits affect presentation, while the observations stay fixed."]
  ], "Start count bars at zero so length remains proportional to count."));
  bins("shifts", choice("Two shifts contain the same number of complete tickets. Which checks support a direct comparison of count histograms? Select all that apply.", [1, 2], [
    ["Use identical equal-width boundaries spanning both samples.", "Heights then refer to the same intervals."],
    ["Reconcile each sum of bar counts with its own complete ticket count.", "This detects silently omitted tails."],
    ["Let each chart choose unrelated boundaries and compare the tallest bars.", "The bars could cover different ranges and widths."]
  ], "Define a shared scale and check coverage before describing differences.", { scenarioType: "design" }));

  const pairs = concept("plot-pairs", "Scatterplots and paired evidence",
    "Pairs (2, 8) and (7, 3) become invented points (2, 3) and (7, 8) after sorting each column independently. Check the original ticket IDs. Identical pairs may overlap.");
  pairs("coordinate", number("T7 waited 9 minutes and took 4 minutes to handle. The horizontal axis is handling and the vertical axis is wait. What is the point's y coordinate?", 9,
    "The vertical coordinate is wait. T7's point is (4, 9), so y is 9.", "Enter whole minutes"));
  pairs("causality", choice("A scatterplot pairs each ticket's wait with its later handling duration. Long waits often appear beside long durations. What should a staffing review conclude?", 3, [
    ["The later handling caused that ticket's earlier wait.", "The proposed cause occurs after that wait."],
    ["Reducing handling by a minute will always reduce that ticket's wait by a minute.", "The plot alone supplies no such intervention estimate."],
    ["The variables co-vary in this sample. Examine prior workload, arrivals and available staff.", "These measurements can help distinguish explanations for the pattern."]
  ], "Check event order and alternative explanations before proposing a causal remedy.", { scenarioType: "design" }));
  pairs("overlap", number("Five tickets have (wait, service) pairs (1, 4), (2, 7), (1, 4), (2, 7), (2, 8). How many distinct coordinate positions do the marks occupy?", 3,
    "The first two pairs each occur twice. The distinct positions are (1, 4), (2, 7) and (2, 8), giving three."));
  pairs("sort", choice("Waits [7, 1, 4] and handling times [2, 9, 5] share ticket order. The plot sorts each list separately. Which plotted pair is invented?", 2, [
    ["(4, 5)", "This pair belongs to the third ticket."],
    ["(1, 2)", "The wait of 1 originally paired with 9. The value 2 belonged to wait 7."],
    ["(7, 2)", "This is a real source pair, though the faulty plot omits it."]
  ], "The independently sorted points are (1, 2), (4, 5) and (7, 9). Preserve whole rows.", { scenarioType: "debugging" }));
  pairs("units", truth("Reversing both coordinate lists together preserves the set of ticket pairs in an unconnected scatterplot.", true,
    "Each original pair moves as one unit.", "Both coordinates undergo the same permutation.",
    "For example, (1, 9), (4, 3) become (4, 3), (1, 9). Drawing order changes, and the coordinates stay paired."));
  pairs("source", choice("Wait and service durations arrive from two exports in different orders. Which safeguards protect the plotted relationship? Select all that apply.", [1, 3], [
    ["Validate unique ticket IDs and require appropriate ID coverage before pairing.", "The relationship depends on a shared ticket."],
    ["Verify both lists have equal lengths, then pair by position.", "Different permutations can have the same length."],
    ["Spot-check a plotted coordinate against both raw records for the same ID.", "A known ticket can expose a swap."]
  ], "Match records by identity before extracting numerical coordinates.", { scenarioType: "design" }));
  pairs("density", choice("Most tickets share just a few identical integer coordinate pairs. Which addition helps a reader judge how common each pair is?", 1, [
    ["A table of ticket counts per coordinate pair", "It makes repeated marks countable."],
    ["A line connecting each pair in file order", "Connections add an arbitrary ordering without disclosing multiplicity."],
    ["Replace each repeated pair with one row and discard the frequency.", "The displayed positions cannot recover discarded counts."]
  ], "Two points at one coordinate can look like a single observation. Report multiplicity."));

  const output = concept("plot-export", "Reproducible export and figure lifecycle",
    "A full 8-by-3 inch PNG at 100 dots per inch is 800 pixels wide and 300 high. Check coordinates, labels and dimensions, then close the owned figure even if saving fails.");
  output("width", number("A full-size PNG is saved from a 9-inch wide figure at 120 dots per inch without cropping. How many pixels wide is it?", 1080,
    "Multiply 9 inches × 120 pixels per inch = 1,080 pixels.", "Enter whole pixels"));
  output("failure", choice("A scheduled export sometimes fails during savefig. Open figure counts rise after failed writes. What should change?", 2, [
    ["Close the figure only after savefig returns successfully.", "A failed save bypasses this cleanup."],
    ["Save in a try block and close the owned figure in finally.", "Cleanup runs on success and failure."],
    ["Clear the destination filename after a failure.", "Changing a name leaves the figure registered."]
  ], "The code that owns a figure should release it on every exit path.", { scenarioType: "debugging" }));
  output("dimensions", choice("A full 10-by-4 inch image uses 100 dots per inch. A test checks the first two dimensions of the loaded pixel array in row, column order. What should it expect?", 3, [
    ["(1000, 400)", "This puts image width first."],
    ["(10, 4)", "These lengths are in inches."],
    ["(400, 1000)", "Height is 4 × 100 = 400 rows and width is 10 × 100 = 1,000 columns."]
  ], "Distinguish the width-first figure size from the height-first pixel array."));
  output("pixels", number("An uncropped export keeps the same figure size and triples the dots per inch. By what factor does the number of pixels grow?", 9,
    "Width triples and height triples. Pixel count grows by 3 × 3 = 9 times.", "Enter the whole-number factor"));
  output("test", choice("A PNG opens at the expected dimensions, yet a chart may have paired one ticket's wait with another ticket's handling time. On a fixture with known, distinct pairs, which tests directly address that risk? Select all that apply.", [1, 3], [
    ["Inspect the plotted offsets against expected (wait, handling) pairs.", "This checks the data coordinates used by the marks."],
    ["Check that the sum of each plotted column agrees with the input.", "Reordering one column leaves its sum unchanged."],
    ["Shuffle input rows together and compare the resulting pairs with the reference set, retaining frequencies.", "A valid row permutation preserves pair identities and counts."]
  ], "Use an independently calculated fixture and test the marks in addition to the image dimensions.", { scenarioType: "design", difficulty: "professional" }));
  output("fonts", truth("Two engineers reproduce the same plotted coordinates and limits. This guarantees identical PNG bytes even when fonts and renderers differ.", false,
    "Text layout and rendering can change pixels.", "Numerical agreement alone cannot guarantee identical files.",
    "Record fonts, rendering environment and settings. Test the data and inspect readability."));
  output("ownership", choice("A worker creates a chart and a diagnostic figure. The wrong file appears when it saves whichever figure is active. Which fix targets the intended report?", 1, [
    ["Keep the chart reference and call chart.savefig on it.", "The operation targets the report object explicitly."],
    ["Increase the dots per inch.", "Resolution cannot select the figure."],
    ["Change the report title.", "A title does not control which active figure gets saved."]
  ], "Pass the intended figure through the export boundary.", { scenarioType: "debugging" }));

  for (const [step, waits, index] of [[2, [0, 2, 3, 4, 6], 2], [5, [1, 5, 6, 9, 10, 15], 1],
                                      [3, [0, 1, 3, 7, 9], 0], [4, [1, 4, 5, 8, 9, 11, 12], 2]]) {
    const edges = [0, step, 2 * step, 3 * step];
    const left = edges[index];
    const right = edges[index + 1];
    const last = index === edges.length - 2;
    const selected = waits.filter(value => value >= left && (last ? value <= right : value < right));
    bins(`interval-${step}-${index}`, {
      ...number(`An export uses edges [${edges.join(", ")}] and waits [${waits.join(", ")}] minutes. What is the count in the bin starting at ${left} minutes?`,
        selected.length, `Include ${left} and ${last ? "include" : "exclude"} the upper bound ${right}. The matching waits are ${selected.join(", ")}, giving ${selected.length} tickets.`),
      difficulty: "intermediate"
    });
  }
}
