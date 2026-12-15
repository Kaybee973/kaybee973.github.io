export const lesson = {
  id: "python-plots",
  title: "Matplotlib",
  prerequisites: [
    "Use the environment from 2.7 with requirements-lock.txt installed. The verified examples use Matplotlib 3.11.2.",
    "Revisit paired measurements from 2.8 and the clean and rejected frames from 2.9. Keep ticket_tables.py in your working folder."
  ],
  objectives: [
    "Translate a reporting question into labelled axes and calculate the coordinates or intervals of each mark.",
    "Diagnose misleading order, scales, counts and pairings before presenting a staffing recommendation.",
    "Build, inspect and export a three-panel figure and test its underlying data, dimensions and cleanup."
  ],
  html: `
<h2 id="plot-axes">Turn a question into a drawing</h2>
<p>A supervisor is wondering whether longer handling times explain the wait at 11:00. A graph of average wait alone hides which ticket had the longest wait. A graph of handling times alone loses the hour. Use three views of the same small shift to decide what to investigate next. Start by writing a sentence about what each mark means.</p>
<table>
  <caption>Complete tickets from the shift export in 2.9</caption>
  <thead><tr><th scope="col">Ticket</th><th scope="col">Hour (UTC)</th><th scope="col">Wait (min)</th><th scope="col">Handling (min)</th></tr></thead>
  <tbody>
    <tr><th scope="row">T1</th><td>9</td><td>2</td><td>6</td></tr>
    <tr><th scope="row">T2</th><td>10</td><td>5</td><td>7</td></tr>
    <tr><th scope="row">T3</th><td>11</td><td>8</td><td>4</td></tr>
    <tr><th scope="row">T4</th><td>12</td><td>1</td><td>3</td></tr>
  </tbody>
</table>
<p>A <strong>figure</strong> is the whole page of the drawing. In Matplotlib an <strong>Axes</strong> object is a plotting panel on that page. Its horizontal axis describes the x coordinate, read from left to right. Its vertical axis describes the y coordinate, read from bottom to top. The word <strong>tick</strong> means a small reference mark at a value on an axis. Tick labels tell us where we are on the scale. An axis label tells us which variable and which unit the numbers describe. A figure title gives context shared by the panels.</p>
<figure>
  <img src="./examples/phase-02/shift.png" style="max-width:100%;height:auto" width="1440" height="480" alt="The four waits rise from 2 to 5 to 8 then fall to 1 minute. Each two-minute interval holds one ticket. The longest wait is paired with four minutes of handling.">
  <figcaption>Four complete tickets out of six. T5 lacks a wait measurement and T6 has unparseable wait text. All panels use the same four rows. <a href="./examples/phase-02/shift.png">Open the full-size chart</a>.</figcaption>
</figure>
<p>Trace T2 by hand. In the left panel one dot represents a ticket at (hour, wait), so move across to 10 and up to 5. The centre panel groups waits by interval. T2 adds one ticket to the bar spanning 4 up to 6. In the right panel a cross represents (wait, handling), so move across to 5 and up to 7. The same measurement can be a height in one graph and a horizontal position in another. The table provides an accessible way to recover every exact value.</p>
<p>Choose a <strong>linear scale</strong> when a step of one minute should use the same physical distance throughout an axis. Imagine an 80-pixel tall panel with a vertical scale from 0 through 8 minutes. A pixel is one cell of a digital image. Divide the height by the range to find 80 ÷ (8 − 0) = 10 pixels per minute. A wait of 5 is (5 − 0) × 10 = 50 pixels above the bottom. With limits 4 through 8 the scale becomes 80 ÷ (8 − 4) = 20 pixels per minute. The same wait now sits (5 − 4) × 20 = 20 pixels above the bottom. The zoom also removes waits 1 and 2 from view. Make zooms explicit and inspect omitted observations before comparing panels.</p>

<h2 id="plot-time">Draw only the connections you can defend</h2>
<p>A line plot draws the supplied points and connects consecutive ones in input order. Use it for an ordered sequence when connections have an interpretation. Draw a dot at each observation so the reader can see the measurement times. Here each of the four consecutive hours contains one complete ticket. The line guides us through their order. It gives no evidence of a measurement at 10:30.</p>
<pre aria-label="Ordering hours with their waits"><code>input rows       (11,8) → (9,2) → (12,1) → (10,5)
sorted by hour   ( 9,2) → (10,5) → (11,8) → (12,1)
change in wait          +3        +3        −7 minutes</code></pre>
<p>Subtract the earlier wait from the later one. From hour 9 to 10 the change is 5 − 2 = 3 minutes. From 10 to 11 it is 8 − 5 = 3. From 11 to 12 it is 1 − 8 = −7. The negative sign means a fall. Sorting just the hours would pair hour 9 with the 8 minutes observed at 11. Sort entire rows first, then extract columns. If the export covers several days, hour alone loses the order across midnight. Use dates together with times and an agreed time zone.</p>
<p>Start a script alongside <a href="./examples/phase-02/ticket_tables.py" download>ticket_tables.py</a>. Run the Python blocks in order. The first call selects the Agg file renderer for a machine without a display. Do this before importing the plotting interface. The clean rows come from the <a href="?lesson=python-pandas#frame-validity">same validation used for the numerical report</a>.</p>
<pre><code>import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from ticket_tables import SHIFT, read_shift, split_rows

clean, rejected = split_rows(read_shift(SHIFT))
ordered = clean.sort_values("hour")
hours = ordered["hour"].tolist()
waits = ordered["wait"].tolist()

fig, (trend, distribution, pairs) = plt.subplots(
    1, 3, figsize=(12, 4), layout="constrained"
)
fig.suptitle(f"Shift sample · {len(clean)} complete tickets · {len(rejected)} excluded")
trend.plot(hours, waits, marker="o")
trend.set(xlabel="Hour of day (UTC)", ylabel="Wait (min)",
          xticks=hours, ylim=(0, None))</code></pre>
<p><code>subplots</code> creates one row and three columns. It returns the figure and, with these dimensions, a one-dimensional array of three panels. Unpacking gives each a descriptive name. The first two lists each contain four numbers. <code>plot</code> pairs them by position. <code>marker="o"</code> places a circle at each pair. The lower y limit is zero and Matplotlib chooses the upper limit. Constrained layout makes room for labels. Inspect the result at its intended reading size. [<a href="https://matplotlib.org/stable/users/explain/quick_start.html">Figure and axes guide</a>] [<a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.plot.html">Line plotting</a>]</p>
<p>The full example rejects repeated hours, gaps and empty input. An alternative for several tickets in an hour is to compute the hourly mean and display the count with it. For waits of 1 and 9, the mean is (1 + 9) ÷ 2 = 5 minutes. Relabel the graph so readers know each dot summarises an hour. If 11 has no records, inserting zero implies immediate service. Use a visible break, for example a missing value at 11, or show individual points without joining them. A gap due to ingestion failure needs investigation even when a graph can still be drawn.</p>

<h2 id="plot-bins">Count a distribution before asking a library to draw it</h2>
<p>A <strong>histogram</strong> shows how many observations lie in each numerical interval, called a bin. Each interval has two boundaries called edges. Choose equal widths here so that comparing heights and comparing areas give the same relative counts. Start at zero and step by two minutes to eight. Five edges create four intervals. Include the left edge of every interval. Include the right edge only in the last interval. This gives every observation in range one place, including the maximum.</p>
<table>
  <caption>Manual assignment using edges 0, 2, 4, 6 and 8</caption>
  <thead><tr><th scope="col">Wait (min)</th><th scope="col">Test that matches</th><th scope="col">Running counts from left to right</th></tr></thead>
  <tbody>
    <tr><th scope="row">2</th><td>2 ≤ 2 &lt; 4</td><td>[0, 1, 0, 0]</td></tr>
    <tr><th scope="row">5</th><td>4 ≤ 5 &lt; 6</td><td>[0, 1, 1, 0]</td></tr>
    <tr><th scope="row">8</th><td>6 ≤ 8 ≤ 8</td><td>[0, 1, 1, 1]</td></tr>
    <tr><th scope="row">1</th><td>0 ≤ 1 &lt; 2</td><td>[1, 1, 1, 1]</td></tr>
  </tbody>
</table>
<p>The symbol ≤ means less than or equal to, while &lt; excludes equality. Check the total of the four bars. It must be 1 + 1 + 1 + 1 = 4 tickets in this chart. Build a counter for the validated waits and these fixed edges first.</p>
<pre><code>edges = [0, 2, 4, 6, 8]
counts = [0] * (len(edges) - 1)
for wait in waits:
    if not edges[0] &lt;= wait &lt;= edges[-1]:
        raise ValueError("bin range misses a wait")
    for index, right in enumerate(edges[1:]):
        if wait &lt; right or index == len(counts) - 1:
            counts[index] += 1
            break
print(counts)</code></pre>
<p>After checking the outer limits we only need to find the first right edge above the wait. Earlier comparisons already ruled out the lower bins. The final interval also accepts equality at the maximum. <code>break</code> ends the inner loop immediately after a match. The number of right edges examined in the worst case is the number of waits times the number of bins. Four waits and four bins need at most 4 × 4 = 16 edge checks. This loop is helpful for tracing boundaries. Large reports benefit from a library implementation.</p>
<pre><code>heights, boundaries, bars = distribution.hist(
    waits, bins=edges, edgecolor="white"
)
print(heights.tolist(), boundaries.tolist())
if heights.tolist() != counts:
    raise RuntimeError("bin totals disagree")
distribution.set(xlabel="Wait (min)", ylabel="Tickets", xticks=edges,
                 yticks=range(max(counts) + 1))</code></pre>
<p>For this small sample use whole-number tick marks for tickets. The largest count is 1. Adding 1 to that endpoint gives <code>range(2)</code>, which supplies the tick positions 0 and 1. For thousands of tickets choose fewer ticks so the labels stay readable.</p>
<p><code>hist</code> returns the heights, edges and drawn bars for this input. The defaults give counts. Supplying fixed edges keeps the same boundaries across shifts. Values outside that range can disappear from the bars, so the manual check refuses the export if a wait exceeds eight. Widen the common range and recompute both shifts when needed. Keep count bars anchored at zero because readers compare their lengths. [<a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.hist.html">Histogram boundaries and outputs</a>]</p>
<details class="details"><summary>Predict how the picture changes with edges 0, 3, 6, 9</summary>
<p>Waits 1 and 2 now share the first bin. Wait 5 occupies the second and 8 the last. Counts become [2, 1, 1]. The same sample can look flat or concentrated on short waits depending on the boundaries. Four records give little reason to expect either shape to persist. To answer “how many waited at least five minutes?” count directly from the data, including 5 and 8. The middle bar alone mixes values below and above that threshold.</p>
</details>

<h2 id="plot-pairs">Preserve pairs and challenge the explanation</h2>
<p>A <strong>scatterplot</strong> puts one mark at each observed pair. The coordinates now both use minutes. T1 contributes (2, 6), T2 (5, 7), T3 (8, 4) and T4 (1, 3). Joining these by a line could imply an order that the comparison does not need.</p>
<pre><code>pairs.scatter(waits, ordered["handling"], marker="x")
pairs.set(xlabel="Wait (min)", ylabel="Handling (min)",
          xlim=(0, None), ylim=(0, None))</code></pre>
<p>Independently sorting waits to [1, 2, 5, 8] and handling times to [3, 4, 6, 7] would invent a steady rise and a point at (8, 7). Both lists would still have the correct totals. Verify pairs by ticket ID before converting to positional inputs. Two tickets with identical pairs can also land on exactly the same spot. Include counts or group repeated coordinates into a frequency table when overlap matters. [<a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.axes.Axes.scatter.html">Scatter coordinates</a>]</p>
<p>Return to the supervisor's question. T3 waited longest, yet T2 took longest to handle. T3's own handling began after its wait. An earlier job could have occupied an agent, or a surge in arrivals could have increased the queue. Collect arrival and service timestamps, agents available and outstanding work across comparable shifts before deciding whether to change staffing. The point pairs alone cannot establish a cause. Missing waits on later tickets further limit what we can infer about the afternoon.</p>

<h2 id="plot-export">Export a report that another engineer can verify</h2>
<pre><code>try:
    fig.savefig("shift.png", format="png", dpi=120, facecolor="white")
finally:
    plt.close(fig)</code></pre>
<p>PNG stores a grid of pixels. At 120 dots per inch, a 12-inch wide and 4-inch tall figure gives 12 × 120 = 1,440 pixels across and 4 × 120 = 480 down with the standard full-figure bounds. That is 1,440 × 480 = 691,200 pixels. Doubling the resolution doubles both dimensions and multiplies the pixel count by four. File size also depends on compression. Cropping to tightly fitted content can change dimensions. Save the specific figure object and close it even when writing fails. Repeated open figures can consume memory in a long-running job. [<a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.figure.Figure.savefig.html">Figure export</a>] [<a href="https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.close.html">Closing figures</a>]</p>
<p>Download <a href="./examples/phase-02/ticket_charts.py" download>ticket_charts.py</a> and <a href="./examples/phase-02/test_ticket_charts.py" download>test_ticket_charts.py</a> alongside the table module. Run <code>python ticket_charts.py</code> from a working folder where you can write shift.png. The script prints the full path. Run <code>python -m unittest -v test_ticket_charts</code>. The reference checks the edge order, closes a partially constructed figure on failure and leaves successful figures to the caller. Its tests inspect line coordinates, bar heights, point pairs and labels. A separate test opens the exported image and checks its first two dimensions in row, column order, giving (480, 1440). A file can open successfully and still carry the wrong data.</p>
<p>For repeat runs record the input snapshot, exclusions, time zone, code revision, package versions, renderer, fonts, bin edges and output settings. Compare the numerical marks and read the rendered labels. Differences in font installation can move labels even when the calculations match. Include the table or a plain-language explanation with the saved figure.</p>

<h2 id="plots-practice">Practice and revision</h2>
<ol>
  <li>Calculate the counts for waits [0, 2, 4, 6, 8] at the original edges. Check them with <code>count_bins</code>. Predict what adding 9 will do.</li>
  <li>Debug a copy of <code>draw</code> that uses <code>sorted(waits)</code> only in the scatter call. Identify one fabricated point and the test that catches it.</li>
  <li>Change the export to 150 dots per inch. Update the dimension test and explain why passing that test still leaves work for a human reviewer.</li>
  <li>In a copy of the shift, move T3 to hour 10 and change T4's wait to zero. Prepare a report for hours 9 through 12. Specify the row unit in each panel, and distinguish the gap at 11 from the observation at 12.</li>
</ol>
<details class="details"><summary>Compare your answers and design</summary>
<p>The counts are [1, 1, 1, 2]. Both 6 and 8 enter the last bin. A wait of 9 raises a range error. The broken scatter call pairs sorted wait 1 with T1's handling time of 6, inventing (1, 6). The test of mark coordinates fails. At 150 dots per inch expect height 4 × 150 = 600 and width 12 × 150 = 1,800. Check that labels fit and the correct shift is named.</p>
<p>One defensible design shows hourly means with counts and a break at 11. The histogram and scatterplot still use individual complete tickets. State those different units, the exclusion count and why 11 has no observations if known. Use the following code after the first chart has been saved and closed. Run it next to the two downloaded modules.</p>
<pre><code>from ticket_charts import hourly_profile

shift = clean.copy()
shift.loc["T3", "hour"] = 10
shift.loc["T4", "wait"] = 0
profile = hourly_profile(shift, range(9, 13))
print(profile)
fig, ax = plt.subplots(layout="constrained")
try:
    ax.plot(profile.index, profile["mean_wait"], marker="o")
    labels = [f"{hour} (n={count})" for hour, count in profile["tickets"].items()]
    ax.set_xticks(profile.index, labels)
    ax.set(xlabel="Hour (UTC) and observed ticket count",
           ylabel="Mean wait (min)",
           title=f"Practice shift · {len(rejected)} excluded")
    fig.savefig("hourly.png", dpi=120)
finally:
    plt.close(fig)</code></pre>
<p>The <a href="?lesson=python-pandas#frame-groups">grouping step</a> gives 2 minutes at 9, then (5 + 8) ÷ 2 = 6.5 at 10, then 0 at 12. The helper checks that the reporting window contains every ticket and uses <code>reindex</code> to insert hour 11. Its count is zero and its mean is undefined because there are no observations to average. Matplotlib breaks the line at the missing mean. At 12 the one ticket waited zero minutes, so the plot shows a dot at zero. The label <code>n</code> is the number of observations in each hour. A count of zero alone cannot tell us whether a feed failed or no tickets arrived.</p>
</details>
<p><strong>Revision.</strong> State the unit of observation. Label both axes. Sort rows together. Check gaps, bin edges and overlapping points. Verify the numbers behind each mark, save the intended figure and release it.</p>
`
};
