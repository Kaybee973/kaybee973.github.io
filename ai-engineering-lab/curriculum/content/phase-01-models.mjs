export const models = {
  id: "ai-models-and-training",
  title: "Models, Parameters and Algorithms",
  prerequisites: ["Read Machine Learning Lifecycle. Recall the separate roles of training and inference.", "You can add, multiply, divide and work with signed numbers and decimal values. This lesson explains squaring, averages and local slope as it uses them."],
  objectives: [
    "Distinguish a training algorithm, the resulting model and the inference process.",
    "Calculate a linear prediction with explicit units and explain how a weight or bias changes it.",
    "Trace errors, a loss function, an objective, and a full gradient-descent iteration without prior calculus.",
    "Fit a small model manually in Python, compare with a library and recognise when to use a different procedure.",
  ],
  html: `
<h2 id="model-algorithm">Separate the recipe from what it produces</h2>
<p>A support team needs to estimate how long a quick diagnostic will take. With one failed check, a technician can look up the status and retry the check. With more failed checks, the work often takes longer. A small learned model might estimate minutes from the number of failed checks. That estimate can help staff plan. The queueing application still chooses what to schedule and when to ask a technician for judgement.</p>
<p>An <strong>algorithm</strong> is a specified procedure for turning given inputs into a result. Finding the smallest of three known numbers is an algorithm. An <strong>ML model</strong> is a representation of an input-to-output relationship whose behaviour can depend on values learned from examples. One model might be a line, another could make a small decision tree. The line is the form of the relationship. Its stored numbers determine which particular line it draws. A <strong>training algorithm</strong> receives examples and changes or selects those numbers to improve an objective. The fitted model can then be shipped and applied to new inputs during <strong>inference</strong>. Inference is a run of a prediction procedure using the stored fitted values.</p>
<table>
  <caption>Three stages of estimating support effort</caption>
  <thead><tr><th scope="col">Stage</th><th scope="col">Input</th><th scope="col">What it produces</th></tr></thead>
  <tbody>
    <tr><td>Choose a model form</td><td>Domain assumptions and an available count</td><td>A line with a weight and bias, or another form to compare</td></tr>
    <tr><td>Run the training algorithm</td><td>Observed examples, the form, and training settings</td><td>The fitted weight and bias and evidence about how they were learned</td></tr>
    <tr><td>Run inference</td><td>A new count and the fitted numbers</td><td>An estimate of minutes for that case</td></tr>
  </tbody>
</table>
<p>Several algorithms can fit the same family of lines. One can try a grid of weights and biases and keep the best pair. Another can move in many small steps that reduce error. A third can solve the corresponding least-squares system directly. Every approach needs a way to compare predictions to observations. The serving system can use the same prediction formula regardless of how its stored values were obtained. A new fit may change values even when the source code and model form stay fixed.</p>
<p>A <strong>parameter</strong> is a value that defines a particular fitted model. A <strong>hyperparameter</strong> is a choice that configures a model family or the procedure that fits it. The maximum depth of a decision tree, the learning rate and the training iteration count are examples. Training adjusts the fitted parameters. A development workflow can use validation to choose hyperparameters. A score cutoff applied by the routing application after a prediction may be a policy setting in a separate versioned component. Exact terminology depends on the boundary. When describing a value, say which component owns it and how it was chosen.</p>

<h2 id="linear-parameters">Calculate predictions with a weight and a bias</h2>
<p>Start with the line <code>y = wx + b</code>. Write it as <code>ŷ = w × x + b</code> when an observed target <code>y</code> appears alongside the predicted value. Read <code>ŷ</code> as “y hat”. Here <code>x</code> is the number of failed checks, <code>ŷ</code> is the predicted number of minutes, <code>w</code> is the <strong>weight</strong> in minutes per additional failed check, and <code>b</code> is the <strong>bias</strong> in minutes. The bias is also called the intercept. It gives the value at zero checks. The term “bias” has a specific algebraic meaning here. The responsible AI lesson discusses bias in data and decisions separately.</p>
<table>
  <caption>Predict for two cases with weight 2 and bias 1</caption>
  <thead><tr><th scope="col">Failed checks</th><th scope="col">Multiply</th><th scope="col">Add the bias</th><th scope="col">Estimated time</th><th scope="col">Observed time</th></tr></thead>
  <tbody>
    <tr><td>0</td><td>2 × 0 = 0</td><td>0 + 1</td><td>1 minute</td><td>1 minute</td></tr>
    <tr><td>2</td><td>2 × 2 = 4</td><td>4 + 1</td><td>5 minutes</td><td>5 minutes</td></tr>
  </tbody>
</table>
<p>Predict for three checks before reading on. Multiply 2 by 3 to get 6 and add 1 to get 7 minutes. Change just <code>w</code> from 2 to 3. The estimate at zero checks stays 1, because both weights multiply zero. At three checks the prediction changes to 3 × 3 + 1 = 10. Restore <code>w</code> to 2 and change just <code>b</code> from 1 to 4. The line shifts up by 3 minutes for every input. A slope can therefore explain how predictions change with the given model input. It does not prove that failure counts cause the extra time.</p>
<p>Use only plausible input values and check the predicted range. A line can predict negative time with some parameters or unfamiliar input. A 7-minute estimate for three checks extends the two training examples and needs independent verification. Escalation, staff experience and incident complexity can make the real relationship nonlinear. A useful line is a simple baseline whose errors reveal where a more flexible model or better data may be necessary.</p>

<h2 id="learning-objective">Choose an error measure and training objective</h2>
<p>A <strong>loss function</strong> turns a prediction and its reference target into a number representing a penalty. For this example define signed error <code>e = ŷ − y</code>, using minutes. A positive error means overestimation. A negative error means underestimation. Adding signed errors can hide mistakes because a negative and positive value can cancel. Squaring an error multiplies it by itself. The loss <code>e² / 2</code> is always nonnegative and gives a larger penalty to large errors. Its units here are squared minutes. Halving is a teaching convenience for the slope calculation. It does not change which model minimises the penalty on fixed data.</p>
<p>An <strong>objective function</strong> is the value an optimisation procedure tries to reduce or increase. Here it is the mean of the per-case losses. Let <code>n</code> be the number of training cases. Add the squared errors, then divide by <code>2 × n</code> to both halve and average them. Other objectives may add a penalty for very large weights or prioritise one kind of mistake. A separate operational metric, like mean minutes of delay from unnecessary escalation, can determine whether improving the objective actually helps the service. <strong>Optimisation</strong> means searching for settings that improve the objective.</p>
<table>
  <caption>Initial errors when w = 0 and b = 0</caption>
  <thead><tr><th scope="col">x</th><th scope="col">Observed y</th><th scope="col">Prediction ŷ</th><th scope="col">Signed error e</th><th scope="col">Squared error e²</th></tr></thead>
  <tbody>
    <tr><td>0 checks</td><td>1 minute</td><td>0 × 0 + 0 = 0</td><td>0 − 1 = −1</td><td>(−1) × (−1) = 1</td></tr>
    <tr><td>2 checks</td><td>5 minutes</td><td>0 × 2 + 0 = 0</td><td>0 − 5 = −5</td><td>(−5) × (−5) = 25</td></tr>
  </tbody>
</table>
<p>There are two rows, so the initial objective is (1 + 25) ÷ (2 × 2) = 26 ÷ 4 = 6.5. This loss measures the chosen penalty on these two examples. It is mainly useful for comparing models with the same objective and dataset. Use error in minutes and performance by ticket type when explaining operational impact.</p>

<h2 id="learning-update">Take a gradient descent step without calculus prerequisites</h2>
<p>Think of the objective as a height above each pair of coordinates <code>(w, b)</code>. Lower height means smaller average training loss. A local <strong>slope</strong> answers how quickly height changes near the current settings as one value moves upwards. Imagine checking each direction with a tiny trial movement. Increase just the weight from 0 to 0.1 at the starting point. The predictions become 0 and 0.2, so the objective changes from 6.5 to (1 + 23.04) ÷ 4 = 6.01. The average slope over that small move is (6.01 − 6.5) ÷ 0.1 = −4.9. Its negative sign says increasing the weight lowered the loss in this neighbourhood.</p>
<p>The exact local slopes in this example are easier to compute from the signed errors. When the weight moves by a tiny amount <code>d</code>, prediction changes by <code>x × d</code> in each row. In the squared loss, expanding <code>(e + x × d)² / 2</code> gives the old loss <code>e² / 2</code>, a first-order change <code>e × x × d</code> and a smaller term <code>(x × d)² / 2</code>. Divide the first-order change by the step size <code>d</code> to get <code>e × x</code>. The squared term becomes negligible per unit of movement as the step shrinks. The same reasoning for the bias replaces <code>x</code> with 1, because adding a tiny amount to the bias changes every prediction by that amount. The two averaged slopes form the <strong>gradient</strong>. The mathematics phase develops the formal derivative rules.</p>
<ol>
  <li>At <code>w=0</code> and <code>b=0</code>, the weight terms are (−1 × 0) = 0 and (−5 × 2) = −10. Average them to obtain (0 − 10) ÷ 2 = −5.</li>
  <li>The bias terms are the two signed errors. Average them to obtain (−1 − 5) ÷ 2 = −3.</li>
  <li><strong>Gradient descent</strong> subtracts the slope scaled by a positive <strong>learning rate</strong>, the step size multiplier. With rate 0.1, new <code>w</code> is 0 − (0.1 × −5) = 0.5 and new <code>b</code> is 0 − (0.1 × −3) = 0.3. Compute both slopes from the same old parameter values before updating them.</li>
  <li>The new predictions are (0.5 × 0) + 0.3 = 0.3 and (0.5 × 2) + 0.3 = 1.3. The new errors are −0.7 and −3.7. Their squares are 0.49 and 13.69. Add them and divide by 4 to obtain 3.545. One iteration reduced the loss by 6.5 − 3.545 = 2.955.</li>
</ol>
<p>Here one <strong>training iteration</strong> processes both rows and updates the parameters once. It is called a batch iteration because it uses the entire training set for each update. A larger rate can overshoot. With rate 1, the same initial slopes give <code>w=5</code> and <code>b=3</code>. Predictions become 3 and 13, so errors are 2 and 8. The loss rises to (4 + 64) ÷ 4 = 17. An extremely small rate can take many iterations to make progress. The useful step size depends on the data and objective. Observe the loss during training and verify generalisation using a separate set.</p>

<h2 id="training-implementation">Implement the fit, then compare the library</h2>
<pre><code>def predict(x, weight, bias):
    return weight * x + bias


def batch_statistics(rows, weight, bias):
    squared_errors = weight_terms = bias_terms = 0.0
    for x, target in rows:
        error = predict(x, weight, bias) - target
        squared_errors += error * error
        weight_terms += error * x
        bias_terms += error
    count = len(rows)
    return squared_errors / (2 * count), weight_terms / count, bias_terms / count


weight, bias = 0.0, 0.0
for _ in range(iterations):
    loss, weight_slope, bias_slope = batch_statistics(rows, weight, bias)
    weight -= rate * weight_slope
    bias -= rate * bias_slope
</code></pre>
<p>Each row contains a scalar feature <code>x</code> and its scalar target. The three running totals make one pass through the data and keep no per-row gradients. The averages put the full-batch slope on the same scale even when the batch has more examples. <code>range(iterations)</code> repeats the update for the configured number of training steps. It does not run during inference. The fit over <em>n</em> rows and <em>t</em> iterations performs work proportional to <em>n</em> times <em>t</em>. After holding the training rows in memory, the implementation uses a fixed number of extra scalar values. A production fit may use numerical arrays and more scalable solvers or shared batches. This does not change the meanings of features, targets and prediction shapes.</p>
<p>Download <a href="./examples/phase-01/linear_training.py" download>linear_training.py</a> and run <code>python3 linear_training.py</code>. The first update should report <code>w=0.500</code>, <code>b=0.300</code>, and <code>loss 3.545</code>. After 300 iterations, it prints the parameters near <code>w=2.000</code> and <code>b=1.000</code>, and 7 minutes for input 3, rounded to three decimal places. The script rejects nonfinite inputs, empty training data, invalid iteration settings and nonfinite updates. A useful debugging exercise is to replace subtraction with addition in the update rules. First predict the sign of the change at the starting point and then run one iteration. Check that the first-step test fails for the intended reason.</p>
<p>With scikit-learn 1.8.0 installed, use the sample's <code>library_fit</code>. It calls <code>LinearRegression().fit([[0], [2]], [1, 5])</code>. There are two rows of one feature each, plus a flat list of targets. Read <code>coef_[0]</code> and <code>intercept_</code> to inspect the fitted line. Ordinary least squares minimises the sum of squared residuals. Our mean half-squared objective rescales the same sum by the positive constant <code>2 × n</code>, so both have the same minimum for this training data. The library's solver finds that fit by a different route than our gradient-descent loop. Use <code>predict([[3]])</code> to get the fitted estimate. Download <a href="./examples/phase-01/test_lifecycle_models.py" download>test_lifecycle_models.py</a> and <a href="./examples/phase-01/lifecycle.py" download>lifecycle.py</a> into the same directory, then run <code>python3 -m unittest -v test_lifecycle_models.LinearTests</code> to verify the manual calculations and the optional library fit. [<a href="https://scikit-learn.org/1.8/modules/generated/sklearn.linear_model.LinearRegression.html">Scikit-learn 1.8 LinearRegression reference</a>]</p>

<h2 id="classifier-fit">Compare gradient descent with a threshold search</h2>
<p>A straight line estimates a number. A threshold model can choose between two classes using one comparison. Its objective can count wrong classifications, which makes the penalty jump at each boundary rather than change smoothly. For the few cases below, enumerating the possible splits is easy to explain and verify. The complete lifecycle still needs independent data and a live business policy.</p>

<h2 id="threshold-example">Fit a one-feature classifier by hand</h2>
<p>For a small exercise, imagine that the intake system can count the number of failed operations reported in a structured field. A reviewer supplied an urgency label for seven past examples. This is synthetic data. In practice, one failure can be critical, and reported counts can be missing or wrong. Here we limit the model to the statement “predict urgent if the count is greater than or equal to the threshold.”</p>
<table>
  <caption>Training features and reference labels</caption>
  <thead><tr><th scope="row">Reported failures</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr></thead>
  <tbody><tr><th scope="row">Urgent label</th><td>No</td><td>No</td><td>No</td><td>Yes</td><td>No</td><td>Yes</td><td>Yes</td></tr></tbody>
</table>
<p>Two different thresholds anywhere strictly between counts 3 and 4 split these integer examples identically. Use the midpoint, found by adding 3 and 4 to get 7 and dividing by 2 to get 3.5. Generate equivalent candidates between all adjacent counts and add a candidate on either end to allow constant predictions. Then count the <strong>training mistakes</strong>, one point for each mismatch between prediction and label. To derive an error rate, divide mistakes by the number of examples.</p>
<table>
  <caption>Candidate threshold search, with a lower-threshold tie-break</caption>
  <thead><tr><th scope="row">Threshold</th><td>0.5</td><td>1.5</td><td>2.5</td><td>3.5</td><td>4.5</td><td>5.5</td><td>6.5</td><td>7.5</td></tr></thead>
  <tbody><tr><th scope="row">Mistakes</th><td>4</td><td>3</td><td>2</td><td>1</td><td>2</td><td>1</td><td>2</td><td>3</td></tr></tbody>
</table>
<p>At 3.5, counts 1, 2 and 3 are predicted routine, and 4 through 7 are predicted urgent. Only count 5 disagrees with its label, so the error rate is 1 ÷ 7, approximately 14.3%. At 5.5 the only disagreement is count 4, which is urgent and predicted routine. Our training rule selects the first candidate with the smallest mistake count, so the model stores 3.5. The smaller threshold in this example also avoids the missed urgent case on training. In a real workflow, a cost-based objective can make that business preference explicit.</p>
<p>Now use four previously unseen rows with counts 1, 3, 4 and 6 and labels routine, urgent, routine and urgent. The trained model predicts routine, routine, urgent and urgent. Rows with counts 3 and 4 disagree, giving 2 ÷ 4 = 50% error. The same threshold has different errors because the examples differ. Four examples illustrate the mechanism. A deployment decision needs a much larger representative evaluation and error analysis.</p>
<p>When a deployed model reports a score, the application can apply the same comparison to that score instead of to a raw count. Suppose the policy selects scores 0.80 and above and receives 0.73, 0.80, 0.88 and 0.45. The two scores in the middle of this list qualify, so the total is two. The raw-count threshold 3.5 was a parameter fitted by the example model. The 0.80 score cutoff in this new policy is a separate setting applied after a model produces its scores.</p>

<h2 id="threshold-implementation">Reproduce the threshold search in Python</h2>
<p>The example code first checks that it received a nonempty list of integer counts from 0 to 1,000,000 and Boolean labels. That range lets floating-point midpoints separate any two neighbouring counts. <code>sorted</code> orders the distinct observed counts. <code>zip(values, values[1:])</code> pairs each value with its successor. For each threshold the algorithm loops through all training rows and counts disagreements. The dictionary associates each threshold with its mistakes. <code>min</code> compares the stored mistake counts and returns the earliest candidate when several tie.</p>
<pre><code>def count_mistakes(examples, threshold):
    count = 0
    for value, urgent in examples:
        prediction = value &gt;= threshold
        if prediction != urgent:
            count += 1
    return count</code></pre>
<p>For <em>n</em> rows and <em>k</em> distinct counts, generating sorted candidates takes sorting work proportional to <em>k</em> times its logarithm, and each of the <em>k</em> + 1 candidates scans <em>n</em> rows. Candidate and mistake storage grows with <em>k</em>. When nearly every count differs, counting from scratch for each candidate grows quadratically with dataset size. After sorting, a faster search can update the error count as it passes each observed value. At inference this model uses one comparison per ticket. Use small enough feature values in this teaching version for the floating-point midpoint to distinguish consecutive integers.</p>
<p>A professional model can use a decision tree limited to one split. Each row in <code>features</code> is a list with one value. <code>labels</code> contains one Boolean per row in the same order. Calling <code>fit</code> learns from these lists. With default Gini impurity, a split is rewarded for creating groups whose labels are more concentrated in a single class. It chooses 3.5 on this training set and sends values at most 3.5 to the left group. The manual model chooses 3.5 by smallest mistake count. The opposite equality conventions have equivalent predictions for the integer features shown here and the criteria can select different splits on other data. [<a href="https://scikit-learn.org/1.8/modules/generated/sklearn.tree.DecisionTreeClassifier.html">Scikit-learn 1.8 decision tree reference</a>]</p>
<pre><code>from sklearn.tree import DecisionTreeClassifier

features = [[value] for value, _ in TRAIN]
labels = [urgent for _, urgent in TRAIN]
tree = DecisionTreeClassifier(max_depth=1, random_state=0)
tree.fit(features, labels)
print(tree.predict([[1], [3], [4], [6]]))
# [False False  True  True]</code></pre>
<p>Download <a href="./examples/phase-01/learning.py" download>learning.py</a> and run <code>python3 learning.py</code> from the script directory. It prints <code>3.5</code>, one mistake out of seven training rows and two mistakes out of four test rows. To try the library implementation in a Python environment with scikit-learn 1.8.0 installed, import <code>TRAIN</code> and <code>fit_tree</code> from the script and run the same predictions. The <a href="./examples/phase-01/test_phase_01.py" download>verification tests</a> also check the library example when the package is available. The <a href="https://scikit-learn.org/1.8/install.html">scikit-learn installation guide</a> shows how to set up a separate environment.</p>

<h2 id="models-practice">Practice and revision</h2>
<ol>
  <li>A line starts at <code>w=3</code> and <code>b=2</code>. Calculate predictions at inputs 0 and 4. Repeat with <code>w=2</code> and the same bias, then explain why one prediction is unchanged.</li>
  <li>For the two-row training fixture, run one update at rate 1. Test the worked prediction that the objective rises to 17. Compare the stored numbers and loss to the rate 0.1 run. Explain what the learning rate changes and what remains fixed during inference.</li>
  <li>For the urgency classifier, relabel count 5 as urgent. Count mistakes by hand at thresholds 2.5, 3.5 and 5.5 before verifying with <code>learning.py</code>.</li>
  <li>Debug a training function that sorts counts but leaves the labels in their original order. Construct a pair of examples that changes after the sort. Explain how to preserve each training row.</li>
  <li>The fitted line predicts 7 minutes for three checks. Specify a validation plan that checks the feature range, one group with a known delay and conditions in which the service should use a human estimate.</li>
</ol>
<details class="details">
  <summary>Check your worked practice</summary>
  <ol>
    <li>At input 0 the prediction is 2 in both cases, because zero times either weight is zero. At input 4, changing the weight moves the estimate from 3 × 4 + 2 = 14 to 2 × 4 + 2 = 10.</li>
    <li>Rate 1 gives <code>w=5</code>, <code>b=3</code>, and loss 17. Rate 0.1 gives <code>w=0.5</code>, <code>b≈0.3</code>, and loss 3.545. The rate scales the update during fitting. Inference reads the fitted weight and bias and performs a multiplication and addition.</li>
    <li>At 2.5, count 3 is incorrectly flagged, giving one mistake. At 3.5 there are no mistakes. At 5.5, counts 4 and 5 are missed, giving two mistakes.</li>
    <li>Starting with <code>[(5, True), (1, False)]</code>, sorting counts alone gives the invalid pairs <code>[(1, True), (5, False)]</code>. Sort the original pairs as units to obtain <code>[(1, False), (5, True)]</code>.</li>
    <li>Check a held-out range of low and high counts, report errors in minutes separately for the high-delay group, and require human review for unsupported channels, missing measurements and inputs outside the model's checked range.</li>
  </ol>
</details>
<p><strong>Revision.</strong> The model form specifies the prediction rule, parameters describe the fitted version and hyperparameters guide model building. A loss describes a prediction's penalty and the objective tells training what to optimise. Gradient descent changes parameters in steps based on the current slopes. Independent evaluation measures whether those learned values are useful for new cases.</p>
`,
};
