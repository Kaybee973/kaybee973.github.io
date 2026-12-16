export const lesson = {
  id: "math-algebra",
  title: "Algebra, Functions and Numerical Scale",
  prerequisites: [
    "Use a Python function with a parameter and a return value. Review the NumPy lesson for elementwise arithmetic.",
    "Recall how Phase 3 kept one row per ticket decision and recorded each duration’s unit."
  ],
  objectives: [
    "Trace signed arithmetic in a latency prediction and interpret the direction of its error.",
    "Carry units through ratios and reverse a timing equation to find a feasible batch size.",
    "Calculate a root mean squared error, including the intermediate squared quantities.",
    "Predict how many doublings cover a workload and verify the integer boundary in Python."
  ],
  html: `
<h2 id="algebra-signed">How far off was the timing estimate?</h2>
<p>A worker prepares a batch of requests, then processes them in order. Measurements from batches of zero through eight requests suggest a simple rule. Allow 6 milliseconds to prepare the worker and 4 milliseconds per request. A millisecond (ms) is one thousandth of a second. The service reserves time using this rule. An underestimate can make the next batch start late. An overestimate can leave the worker idle. Keep the direction of the error while investigating.</p>
<p>Write the rule as <code>T(n) = 6 + 4n</code>. A variable names a quantity whose value can change. Here <em>n</em> counts requests, and <em>T(n)</em> means the time predicted when the input count is <em>n</em>. The adjacent symbols 4n mean four multiplied by n. To evaluate the rule for two requests, replace n with 2. Multiply first: 4 × 2 = 8 ms of processing. Add the 6 ms setup to get 14 ms. Adding 6 and 4 first would charge for setup twice.</p>
<table><caption>Two measured batches on the same worker</caption><thead><tr><th>Requests</th><th>Predicted ms</th><th>Observed ms</th><th>Prediction minus observation</th></tr></thead><tbody>
<tr><td>2</td><td>6 + 8 = 14</td><td>11</td><td>14 − 11 = +3 ms</td></tr>
<tr><td>3</td><td>6 + 12 = 18</td><td>22</td><td>18 − 22 = −4 ms</td></tr></tbody></table>
<p>An error of −4 places the prediction four units below the observation on a number line. A reviewer who defines error as observation minus prediction will get the opposite sign. Specify the subtraction order on the chart. Squaring a negative requires care in code. In Python <code>(-4)**2</code> multiplies −4 by −4 and gives 16. In <code>-4**2</code> the power is evaluated first, so the result is −16. A squared duration has units of ms².</p>
<h2 id="algebra-ratios">Which quantity goes in the denominator?</h2>
<p>A fraction a/b divides a numerator a by a nonzero denominator b. It answers how much of a there is for each unit of b. In the first batch the prediction exceeds the observation by 3 ms. Relative to the observation the excess is 3/11 ≈ 0.273. Multiplying by 100 gives about 27.3%. Relative to the reservation it is 3/14 ≈ 21.4%. Either number needs a label that names its denominator. A zero observation makes the first ratio undefined even when the signed difference exists.</p>
<p>The processing rate in our rule is 4 ms/request. Multiply by 3 requests. The request units cancel, leaving 12 ms. A throughput calculation reverses the fraction. For the two batches combined, five requests took 11 + 22 = 33 ms. The observed throughput was 5/33 requests per ms, or about 151.5 requests per second. This assumes one worker ran them consecutively with no idle gap. An unweighted mean of the two batch throughputs gives the short and long intervals equal influence.</p>
<details><summary>Predict the mean signed error, then check the units</summary><p>Add the two signed errors, 3 + (−4) = −1 ms. Divide by the two batches to obtain −0.5 ms per batch. This measures average bias. The two durations were each several milliseconds away from their reservation. Their errors partly cancel in the signed mean.</p></details>
<h2 id="algebra-functions">Read a function in both directions</h2>
<p>The function assigns exactly one estimate to each allowed count. Its domain here is the whole numbers 0 through 8. Its graph consists of points with count on the horizontal axis and latency on the vertical axis. To find the vertical change per horizontal step, compare (2, 14) and (3, 18). The slope is (18 − 14)/(3 − 2) = 4 ms/request. At count zero the height is 6 ms, the intercept. A straight line through the points is an aid to reading the pattern. The worker can only accept whole requests.</p>
<figure><pre>time (ms)
22 |             ●
18 |          ●
14 |       ●
10 |    ●
 6 | ●
   +-----------------
     0  1  2  3  4   requests</pre><figcaption>Each step right adds four milliseconds of predicted work. The axis begins at the six-millisecond setup cost.</figcaption></figure>
<p>Now reverse the problem. The reservation must fit into 21 ms. Start with 6 + 4n ≤ 21. Subtract 6 from both sides to leave 4n ≤ 15. Dividing both sides by positive 4 gives n ≤ 3.75. Test the neighbouring integers. Three requests take 18 ms under the rule. Four take 22 ms. The largest admissible count is three. A budget below 6 ms cannot pay even the setup. If the budget grows to 100 ms, the calculation alone cannot extend the measured domain past eight requests. A duration estimate also supplies no guarantee about an individual batch, as the second observation shows.</p>
<p>Download <a href="./examples/phase-04/scales.py" download>scales.py</a> and <a href="./examples/phase-04/test_scales.py" download>test_scales.py</a> to one directory. Open <code>predict</code> and evaluate it first on 0, then on 8 and 9. The first two return 6 and 38. The third raises ValueError. The type check also rejects True, which Python would otherwise allow in integer arithmetic. See the earlier <a href="?lesson=python-functions">functions lesson</a>.</p>
<h2 id="algebra-roots">Turn squared errors back into milliseconds</h2>
<p>When large errors matter, an engineer can square each error before averaging. For our pair, (+3)² = 9 and (−4)² = 16. Sum them to get 25 ms². Divide by two observations to get a mean squared error of 12.5 ms². To return to milliseconds, take the principal square root. The symbol √x asks for the nonnegative number whose square is x. The root mean squared error (RMSE) is √12.5 ≈ 3.536 ms. Squaring 3.5 gives 12.25, a quick check on the size. The result measures the typical scale under this particular loss. It cannot tell the scheduler whether predictions tend to be high or low.</p>
<p>Separate the operations carefully. √25 = 5 measures the length of the pair of errors and includes no division by two. √(25/2) = 5/√2. Dividing 5 by 2 gives 2.5, whose square is only 6.25. For nonnegative a and b, √a × √b = √(ab). Both sides are nonnegative and their squares both equal ab. For example, √2 × √8 = √16 = 4. To simplify √5 × √10, multiply 5 × 10 = 50, split 50 into 25 × 2 and take √25 × √2 = 5√2. This is the operation used later when multiplying two vector lengths. Addition has a different rule. √(9 + 16) = 5, while √9 + √16 = 3 + 4 = 7.</p>
<pre><code>from math import sqrt
errors = [14 - 11, 18 - 22]
total = 0
for error in errors:
    total += error * error
print(total, total / len(errors), sqrt(total / len(errors)))
# 25 12.5 3.5355339059327378</code></pre>
<p>Trace <code>total</code> from 0 to 9 to 25. Division happens after the loop. Taking a square root at every step would change what you accumulate. The reference implementation first checks that the two input sequences are nonempty and have equal length. A missing observation otherwise changes the denominator. Its loop keeps the signed errors for inspection and uses <code>math.fsum</code> to sum them. Work and storage each grow in proportion to the number of batches. If only the aggregate is needed a stream can retain the count, sum and sum of squares.</p>
<pre><code>from scales import report, numpy_report
for calculate in (report, numpy_report):
    errors, bias, rms = calculate([2, 3], [11, 22])
    print(errors, bias, round(rms, 3))  # [3, -4] or [3.0, -4.0], -0.5, 3.536</code></pre>
<p>In <code>numpy_report</code> both arrays have shape (2,), one entry per batch. Multiplication by 4 acts on each count. Subtracting the actual times pairs matching positions. Squaring with <code>np.square</code> keeps the shape. The mean reduces the array to one number and the square root changes its units. A column of shape (2, 1) minus a row of shape (2,) can produce four differences. Inspect shapes before interpreting the output. See the <a href="?lesson=python-numpy">NumPy lesson</a>.</p>
<h2 id="algebra-growth">How many capacity doublings cover the queue?</h2>
<p>Some changes add a fixed amount per step. Others multiply by a fixed factor. Suppose one worker handles eight jobs per hour, the workload is perfectly divisible, and a scaling step doubles the identical workers. The total capacity after k steps is C(k) = 8 × 2<sup>k</sup> jobs per hour. The exponent k counts factors of two. With zero steps the multiplier is 1. Trace the capacities 8, 16, 32, 64, 128. A target of 64 needs three steps and 65 needs four. Real services incur startup delays and contention. Measure throughput before promising this growth.</p>
<p>A logarithm reverses a power. log₂(8) asks which exponent makes 2 raised to that exponent equal 8. Since 2 × 2 × 2 = 8, log₂(8) = 3. For target 65 first form a ratio in the same units, 65/8 = 8.125. Since 8 &lt; 8.125 &lt; 16, its base-two logarithm is between 3 and 4. Covering the target requires rounding up. A target already covered needs zero further steps. Zero or negative capacity is outside this model. On a graph with a base-two logarithmic vertical scale the equal gaps between 8, 16 and 32 represent equal factors. On an ordinary vertical scale the second gap is twice as large.</p>
<pre><code>from scales import steps
print([steps(8, t) for t in (1, 8, 64, 65)])  # [0, 0, 3, 4]</code></pre>
<p>The loop in <code>steps</code> stores the current capacity as an integer, checks the target, doubles and increments the count. After k iterations the capacity equals the starting capacity times 2<sup>k</sup>. It performs one iteration per required doubling. A floating-point logarithm is convenient for a plot, but very close integer boundaries can round to the same floating-point value. Try <code>float(2**60 + 1) == float(2**60)</code>. An exact capacity policy can check the final integer inequality directly.</p>
<h3>Practice at the worker desk</h3>
<ol><li>Reserve time for four requests. A timer records 25 ms. Find the signed error and percentage error relative to the observation.</li><li>A colleague reports zero mean error on two batches. Give two measured times for counts 0 and 1 that yield exactly zero bias and a nonzero RMSE.</li><li>Change the reference loop in a local copy to divide after taking the square root. Predict which test will fail. Repair the error and run both implementations.</li><li>Starting at 12 jobs per hour, cover 49. Show the capacity on both sides of the crossing and decide which assumption to check on a real queue.</li></ol>
<details><summary>Check the reasoning after working each case</summary><p>Four requests predict 6 + 16 = 22 ms. Subtracting 25 gives −3 ms. Dividing by 25 and multiplying by 100 gives −12%. At 0 and 1 the predictions are 6 and 10. Observations 4 and 12 give errors +2 and −2, bias 0 and RMSE √((4 + 4)/2) = 2 ms. The faulty root placement gives 2.5 on the original pair. The worked-case test expects 5/√2. For capacity, 12 → 24 → 48 → 96 crosses 49 on step three. Check whether throughput really doubles under the observed mix of jobs.</p></details>
<p>Run <code>python scales.py</code> and <code>python -m unittest -v test_scales</code> in the NumPy environment from Phase 2. For revision, label the input and output, keep the sign convention visible, carry units through division, square before averaging and check the neighbouring integers at a capacity boundary.</p>
`
};
