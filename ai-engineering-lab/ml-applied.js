window.COURSE_UNITS ||= [];

{
  const fixture = String.raw`from math import isclose, sqrt
from statistics import median

# Scores come from a fictional model predicting whether a component needs review.
LABELS = [1, 0, 1, 1, 0, 0, 0, 0]
SCORES = [0.90, 0.80, 0.70, 0.45, 0.42, 0.30, 0.20, 0.10]
TRAIN_DURATIONS = [3, 4, 5]
ACTUAL_DURATIONS = [2, 4, 6]
MODEL_DURATIONS = [2, 3, 10]


def check():
    at_60 = binary_metrics(LABELS, SCORES, 0.60)
    at_40 = binary_metrics(LABELS, SCORES, 0.40)
    baseline = binary_metrics(LABELS, [0.0] * len(LABELS), 0.60)
    assert at_60["matrix"] == {"tp": 2, "fp": 1, "fn": 1, "tn": 4}
    assert at_40["matrix"] == {"tp": 3, "fp": 2, "fn": 0, "tn": 3}
    assert isclose(at_60["accuracy"], 0.75)
    assert isclose(at_60["precision"], 2 / 3)
    assert isclose(at_60["recall"], 2 / 3)
    assert isclose(at_40["recall"], 1.0)
    assert isclose(at_40["f1"], 0.75)
    assert isclose(at_40["precision"], 0.60)
    assert isclose(baseline["accuracy"], 0.625) and baseline["recall"] == 0
    assert isclose(roc_auc(LABELS, SCORES), 13 / 15)
    assert isclose(roc_auc([1, 0], [0.25, 0.25]), 0.5)
    assert roc_auc([0, 0], [0.25, 0.50]) is None
    model = regression_metrics(ACTUAL_DURATIONS, MODEL_DURATIONS)
    constant = median(TRAIN_DURATIONS)
    naive = regression_metrics(ACTUAL_DURATIONS, [constant] * len(ACTUAL_DURATIONS))
    assert isclose(model["mae"], 5 / 3) and isclose(model["rmse"], sqrt(17 / 3))
    assert isclose(naive["mae"], 4 / 3) and isclose(naive["rmse"], sqrt(8 / 3))
    print("Threshold 0.60:", at_60)
    print("Threshold 0.40:", at_40)
    print("ROC-AUC:", round(roc_auc(LABELS, SCORES), 3))
    print("Model and baseline regression errors:", model, naive)
    print("All evaluation checks passed.")


`;

  window.COURSE_UNITS.push({
    id: "ml-evaluation",
    phase: "ml",
    title: "Evaluate a machine learning model",
    summary: "Choose an honest data split, diagnose generalization, and calculate the metrics you’ll see in ML assessments.",
    minutes: 125,
    objectives: [
      "Choose training, validation, and test data that match future use.",
      "Spot data leakage, underfitting, and overfitting from a workflow or its scores.",
      "Calculate precision, recall, F1, and accuracy from a confusion matrix.",
      "Explain decision thresholds, ROC-AUC, MAE, RMSE, and baseline comparisons.",
    ],
    sections: [
      {title:"Train, tune, and test",body:`<p>A supervised model learns from rows with features and known targets. A <strong>training split</strong> supplies examples for fitting its weights and any learned transformations. A <strong>validation split</strong> helps you compare features, hyperparameters, or classification thresholds. A <strong>test split</strong> gives an estimate on unseen examples after those choices are settled.</p>
<p>Let the deployment situation decide what “unseen” means. A random split is reasonable for independent rows drawn in the same way as future inputs. A stratified split is useful for approximately preserving class proportions. Use a <strong>group split</strong> when rows from the same customer, device, or document could otherwise appear on both sides. Use a <strong>time split</strong> when the model has to predict the future. Fit on earlier data and evaluate on a later period. Cross-validation repeats training and validation across several folds while respecting the same group or time boundary.</p>
<p>For example, if a sensor sends 50 readings per machine and the model will be deployed on machines it has never seen, hold out entire machines. A random split of readings may place near-duplicate observations of the same machine in training and test and inflate the result.</p>`},
      {title:"Prevent leakage and diagnose poor generalization",body:`<p><strong>Leakage</strong> puts information into training or evaluation that would be unavailable at the real prediction moment. A ticket’s resolution time is an inappropriate feature for a prediction made at intake. A related issue arises if you fit scaling, imputation, or feature selection using the full dataset before splitting. Fit those transformations on training data and apply the already-fitted transformations to validation and test data. With cross-validation, fit the preprocessing within each training fold.</p>
<p><strong>Underfitting</strong> occurs when a model fails to capture useful signal. Weak training and validation performance is a clue, though weak features or incorrect labels can produce the same pattern. <strong>Overfitting</strong> occurs when a fitted model captures details specific to its training samples. A large train–validation gap is a clue, and you should also check that the splits match the intended population. In the bias–variance lens, a restrictive model can make systematic errors, while a highly flexible model can change greatly when the training sample changes.</p>
<p>Suppose a decision tree gets 99% training accuracy and 73% validation accuracy. A smaller tree, more representative training data, or stronger regularization might help. Compare those candidates on validation data with the same split and a clear baseline. Repeatedly trying ideas against the test set turns that test into a second validation set.</p>`},
      {title:"Read a confusion matrix before trusting a score",body:`<p>For a classifier that flags a component for review, the positive class is “needs review.” A <strong>true positive</strong> is a flagged component that actually needs review. A <strong>false positive</strong> is a flag for a component that did not need review. A <strong>false negative</strong> is a missed component that needed review. A <strong>true negative</strong> is a component correctly left unflagged.</p>
<ul><li><strong>Accuracy</strong> = (TP + TN) / all examples. It counts all correct decisions.</li><li><strong>Precision</strong> = TP / (TP + FP). Of the flags, how many were right?</li><li><strong>Recall</strong> = TP / (TP + FN). Of the cases needing review, how many were found?</li><li><strong>F1</strong> = 2 × precision × recall / (precision + recall). This harmonic mean stays low if either part is low.</li></ul>
<p>Imagine 100 cases, with 10 actually positive. The model flags 20 cases and six flags are right. Then TP = 6, FP = 14, FN = 4, and TN = 76. Accuracy is 82%, precision is 30%, recall is 60%, and F1 is 40%. Always predicting negative yields 90% accuracy and catches zero positives. Compare baselines and the costs of missed cases and extra flags before selecting an operating point.</p>`},
      {title:"Pick an operating point and compare baselines",body:`<p>A model can produce a continuous score. Your policy takes an action at a chosen threshold. Moving that threshold changes decisions and the confusion matrix while leaving the original scores unchanged. In the lab, lowering the threshold from 0.60 to 0.40 finds one extra positive at the cost of one extra false flag. Both settings have 75% accuracy, so accuracy alone hides the tradeoff.</p>
<p>The <strong>ROC curve</strong> plots true-positive rate (recall) against false-positive rate, <code>FP / (FP + TN)</code>, as the threshold varies. Its area, <strong>ROC-AUC</strong>, summarizes ordering. For binary scores, it is the probability that a randomly chosen positive scores above a randomly chosen negative, counting ties as half. Choose your threshold and assess probability calibration separately. For rare positives, a precision–recall curve is often helpful because it shows how many flags are correct at each recall level.</p>
<p>For numeric predictions, <strong>MAE</strong> averages absolute errors. <strong>RMSE</strong> squares errors, averages the squares, and takes a square root. Both return to the target’s units, but RMSE gives more influence to large misses. With actual durations <code>[2, 4, 6]</code> and predictions <code>[2, 3, 10]</code>, the absolute errors are <code>[0, 1, 4]</code>. MAE is 5/3 minutes and RMSE is √(17/3) minutes. A constant predictor fitted to the training median for MAE or training mean for RMSE is a useful baseline. If your model cannot beat it on the same held-out rows, investigate before adding complexity.</p>`},
      {title:"Check calibration and performance after deployment",body:`<p><strong>Calibration</strong> asks whether probabilities match observed frequencies. If a model assigns about 0.8 to many cases, roughly 80% of those cases should be positive in a well-calibrated system. A reliability diagram compares predicted probability with observed frequency in score bins. A model can rank cases well and still produce unreliable probabilities. If probabilities drive a decision, check calibration on held-out examples.</p>
<p>Once deployed, compare recent input distributions, score distributions, and data quality with what you saw during validation. An input shift alone does not establish a drop in accuracy. Once labels arrive, compare recent errors and calibration at the operating threshold, including important groups that the overall average could hide.</p>`},
    ],
    lab: {
      title: "Build a metric calculator from scratch",
      steps: [
        "Create <code>ml_metrics.py</code> and copy the starter. Use <code>python ml_metrics.py</code> or the Python 3 command from your setup lesson. The script uses only the standard library.",
        "Pair each true label and score with <code>zip(..., strict=True)</code>. Classify a score at or above the threshold as positive, count the confusion matrix, and compute the four binary metrics.",
        "Compute ROC-AUC by comparing each positive score with each negative score. Add one point for a correctly ordered pair and half for a tie. If either class is absent, report <code>None</code>.",
        "Calculate MAE and RMSE from the residuals. Compare the model with the training-set median predictor, using the same held-out labels for both. Run the checks and write down what changed when you lowered the threshold.",
      ],
      starter: fixture + String.raw`def binary_metrics(labels, scores, threshold):
    raise NotImplementedError("Count TP, FP, FN and TN, then calculate metrics")


def roc_auc(labels, scores):
    raise NotImplementedError("Score positive-negative pairs")


def regression_metrics(actual, predicted):
    raise NotImplementedError("Compute MAE and RMSE from residuals")


if __name__ == "__main__":
    check()
`,
      solution: fixture + String.raw`def ratio(top, bottom):
    # This lab reports 0.0 for a metric with no relevant examples.
    return top / bottom if bottom else 0.0


def binary_metrics(labels, scores, threshold):
    matrix = {"tp": 0, "fp": 0, "fn": 0, "tn": 0}
    for label, score in zip(labels, scores, strict=True):
        flagged = score >= threshold
        if flagged:
            matrix["tp" if label else "fp"] += 1
        else:
            matrix["fn" if label else "tn"] += 1
    tp, fp, fn, tn = (matrix[key] for key in ("tp", "fp", "fn", "tn"))
    return {
        "matrix": matrix,
        "accuracy": ratio(tp + tn, tp + fp + fn + tn),
        "precision": ratio(tp, tp + fp),
        "recall": ratio(tp, tp + fn),
        "f1": ratio(2 * tp, 2 * tp + fp + fn),
    }


def roc_auc(labels, scores):
    positive, negative = [], []
    for label, score in zip(labels, scores, strict=True):
        (positive if label else negative).append(score)
    if not positive or not negative:
        return None
    points = sum(1.0 if p > n else 0.5 if p == n else 0.0 for p in positive for n in negative)
    return points / (len(positive) * len(negative))


def regression_metrics(actual, predicted):
    residuals = [p - y for y, p in zip(actual, predicted, strict=True)]
    if not residuals:
        raise ValueError("Regression metrics need at least one prediction")
    count = len(residuals)
    return {
        "mae": sum(abs(error) for error in residuals) / count,
        "rmse": sqrt(sum(error ** 2 for error in residuals) / count),
    }


if __name__ == "__main__":
    check()
`,
      verify: "Run the script. Confirm ROC-AUC is about 0.867, recall rises from 0.667 to 1.0, accuracy is 0.75 at both thresholds, and the median baseline beats the model on MAE and RMSE. The script ends with All evaluation checks passed.",
    },
    exercises: [
      {prompt:"Your training data contains 10 photos for each product. The real service evaluates previously unseen products. Choose a split and explain why.",hint:"Decide what entity needs to be new at evaluation time.",answer:"Split by product ID so no product appears in both training and evaluation. A row-level split can leak details of the same product across partitions."},
      {prompt:"Calculate precision, recall, and F1 if a reviewer finds 8 true positives and 2 false positives, but 12 positives were missed.",hint:"Predicted positives total 10. Actual positives total 20.",answer:"Precision is 8/10 = 0.8, recall is 8/20 = 0.4, and F1 is 2 × 0.8 × 0.4 / 1.2 ≈ 0.533."},
      {prompt:"Write a candidate change for two validation reports. Model A scores poorly on training and validation. Model B scores very well on training and much worse on validation.",hint:"One pattern suggests difficulty learning the signal. The other suggests learning details that did not generalize.",answer:"Investigate labels and signals for both. Model A may need stronger features or a more capable model. Model B may benefit from a simpler model, stronger regularization, or more representative examples. Compare both changes using a fixed validation split."},
    ],
    quiz: [
      {prompt:"On Monday you predict demand for the following week. What is the most appropriate validation protocol?",options:["Shuffle all dates and include the latest date in training", "Train on earlier weeks and evaluate on later weeks using only features available at prediction time", "Fit preprocessing on all weeks and pick whichever split looks best", "Tune the model on next week's actual demand whenever it is available"],correct:1,explanation:"A time-ordered split mirrors forecasting. Transformations must also be fitted only on the historical training portion."},
      {prompt:"Of 100 cases, five are positive. A classifier always predicts negative and reports 95% accuracy. What else is true?",options:["Its recall for the positive class is 100%", "Its ROC-AUC must be 0.95", "Its recall for the positive class is 0%", "It catches five positive cases"],correct:2,explanation:"There are zero true positives and five false negatives. Recall is 0 / 5, even though the majority class makes accuracy look high."},
      {prompt:"A team lowers the threshold and catches more positives. It leaves the scores untouched. Which statement is correct?",options:["The ROC-AUC is unchanged because the score ordering is unchanged", "The model must be retrained to compare thresholds", "False-positive counts must decrease", "The original probabilities become better calibrated"],correct:0,explanation:"ROC-AUC summarizes class ranking across thresholds. The new operating point changes the labels and can change recall and precision without changing the scores."},
      {prompt:"Two duration models have similar MAE, but one has a much larger RMSE. What should you investigate?",options:["Whether every prediction of that model is exact", "Whether the models were trained with the same name", "Whether the error measurements use different units by definition", "Whether the model with larger RMSE has more severe large misses"],correct:3,explanation:"The squared penalties inside RMSE emphasize large errors. Compare residual distributions and the shared baseline on the same rows."},
    ],
    resources: [
      {label:"Scikit-learn guide to cross-validation and split strategies",url:"https://scikit-learn.org/stable/modules/cross_validation.html"},
      {label:"Scikit-learn guidance on leakage and preprocessing",url:"https://scikit-learn.org/stable/common_pitfalls.html#data-leakage"},
      {label:"Scikit-learn reference for classification and regression metrics",url:"https://scikit-learn.org/stable/modules/model_evaluation.html"},
      {label:"Scikit-learn guide to choosing a decision threshold",url:"https://scikit-learn.org/stable/modules/classification_threshold.html"},
    ],
    deliverable:"A working ml_metrics.py and a short assessment explanation showing your split, metric, threshold tradeoff, baseline, and what evidence could change your decision.",
  });
}

{
  const fixture = String.raw`from math import exp, log, tanh
from random import Random

# XOR outputs 1 when the two binary inputs are different.
XOR = [((0, 0), 0), ((0, 1), 1), ((1, 0), 1), ((1, 1), 0)]
HIDDEN_UNITS = 4


def sigmoid(z):
    if z >= 0:
        return 1 / (1 + exp(-z))
    e = exp(z)
    return e / (1 + e)


def mean_loss(model):
    total = 0
    for x, y in XOR:
        _, p = model.forward(x)
        p = min(max(p, 1e-12), 1 - 1e-12)
        total += -y * log(p) - (1 - y) * log(1 - p)
    return total / len(XOR)


def check():
    model = TinyNetwork(seed=17)
    before = mean_loss(model)
    for _ in range(1200):
        for x, y in XOR:
            model.train_example(x, y, learning_rate=0.45)
    after = mean_loss(model)
    predictions = [int(model.forward(x)[1] >= 0.5) for x, _ in XOR]
    assert after < 0.1 and after < before / 4
    assert predictions == [y for _, y in XOR]
    print(f"Initial loss {before:.4f}, final loss {after:.4f}")
    for (x, y), prediction in zip(XOR, predictions, strict=True):
        print(x, "expected", y, "predicted", prediction)
    print("All four XOR cases learned.")


`;

  const network = String.raw`class TinyNetwork:
    def __init__(self, seed):
        rng = Random(seed)
        self.hidden_weights = [[rng.uniform(-1, 1) for _ in range(2)] for _ in range(HIDDEN_UNITS)]
        self.hidden_biases = [0.0] * HIDDEN_UNITS
        self.output_weights = [rng.uniform(-1, 1) for _ in range(HIDDEN_UNITS)]
        self.output_bias = 0.0

`;

  window.COURSE_UNITS.push({
    id:"deep-learning",
    phase:"ml",
    title:"Understand and train a neural network",
    summary:"Follow a prediction and a weight update by hand, then train a tiny nonlinear network on XOR.",
    minutes:130,
    objectives:[
      "Describe a perceptron, an affine layer, and a nonlinear activation.",
      "Explain forward pass, loss, backpropagation, and optimizer step.",
      "Distinguish training, validation, and inference.",
      "Connect dense networks, CNNs, RNNs, embeddings, and transformers to different data shapes.",
    ],
    sections:[
      {title:"Make a prediction with one unit",body:`<p>A perceptron is a simple binary classifier. It multiplies each input by a weight, adds those products and a bias, then applies a threshold. With two binary inputs, weights of 1 and 1, and a bias of −1.5, the sum is positive only when both inputs are 1. A single perceptron therefore implements the AND rule.</p>
<p>Its decision boundary is a line in the two-input case. XOR labels the inputs that differ as positive, putting its two positive points on opposite corners of a square. A single line cannot separate them from the other two corners. A multilayer network can combine several intermediate features and separate the corners with a nonlinear boundary.</p>
<p>An <strong>affine layer</strong> is a collection of weighted sums with biases. A <strong>nonlinear activation</strong> such as ReLU or tanh bends the relationship between layers. Several affine layers with no nonlinearity between them collapse to another affine map. Adding a sigmoid only at the end turns a score into a value between zero and one, but thresholding it still gives one linear boundary. The nonlinear <em>hidden</em> layer is what changes the class of solutions in this lab.</p>`},
      {title:"Follow one update from input to new weights",body:`<p>A <strong>forward pass</strong> applies the layers to an input. Here the two inputs feed four tanh hidden units, and a scalar output logit goes through a sigmoid. A logit is an unbounded score before that sigmoid. A <strong>loss</strong> measures the difference between prediction and target. Binary cross-entropy penalizes confident wrong predictions strongly. A prediction of 0.8 for the true label 1 has loss about 0.223, while a prediction of 0.2 has loss about 1.609.</p>
<p><strong>Backpropagation</strong> applies the chain rule from the loss back through the network. Its result is a gradient for each weight and bias. A gradient says how a small increase in that parameter would change the loss locally. With sigmoid output and binary cross-entropy, the gradient at the output logit simplifies to <code>p − y</code>. If <code>p = 0.8</code> and the target is 1, that gradient is −0.2. With a positive learning rate, the update rule subtracts the scaled gradient, so the output bias increases for this example.</p>
<p>An <strong>optimizer</strong> uses gradients to update parameters. The lab uses stochastic gradient descent, performing one update per example. A full pass through all four examples is one <strong>epoch</strong>. The learning rate sets the step size. A large step can overshoot, and a tiny step can take a long time to make progress. Compute the hidden gradients from the current output weights before changing the parameters.</p>`},
      {title:"Separate learning from using the model",body:`<p>Training includes forward passes, losses, and parameter updates. Validation checks performance on separate data and guides choices such as training length or model size. At inference you apply the fitted parameters to new inputs and produce a prediction. You generally have no target or optimizer step at that moment. The same feature preparation used in training must run at inference.</p>
<p>Watch both training and validation curves. If training loss falls while validation loss begins to rise, the model may be overfitting. Saving the best validation checkpoint and using it as a candidate is one response. The toy XOR lab uses the entire four-row truth table to show learning on those exact inputs. It offers a direct check of the update calculation. For claims about a real dataset, add held-out examples and a suitable baseline.</p>`},
      {title:"Match a network family to data structure",body:`<ul><li><strong>Dense network.</strong> Each unit sees the previous layer's features. This fits simple fixed-size inputs like the two-bit XOR example.</li><li><strong>Convolutional neural network (CNN).</strong> A convolution reuses a learned filter at different locations. That shared filter can recognize local features wherever they appear, which is useful for images and other grid-like data.</li><li><strong>Recurrent neural network (RNN).</strong> A recurrent layer reads a sequence in order and carries a state from the previous step. It can use that state to represent earlier observations.</li><li><strong>Transformer.</strong> Attention combines information across sequence positions. Self-attention uses representations from the same sequence to determine which positions influence one another. Position information and masks control order and which tokens a prediction can use. A next-token language model normally masks future positions.</li><li><strong>Embedding.</strong> An embedding maps a discrete item, such as a token ID, to a vector of numbers. The model can learn useful similarities and relationships in those vectors. Token embeddings that enter a model and document embeddings used for retrieval are related ideas with different jobs.</li></ul>
<p>For a design question, start by describing the structure of the input and the goal. A simple tabular baseline may outperform a deep model when data is limited. If the assignment asks you to detect local defects across a grid of pixels, shared filters in a CNN have a natural role.</p>`},
    ],
    lab:{
      title:"Train a tiny network to learn XOR",
      steps:[
        "Save the starter as <code>tiny_network.py</code>. The file already has the data, initialization, and checks. Its two unfinished methods are your work.",
        "In <code>forward</code>, compute each hidden weighted sum and bias, then apply <code>tanh</code>. Multiply the four hidden outputs by their learned output weights, add the output bias, and pass that sum to <code>sigmoid</code>.",
        "In <code>train_example</code>, compute the output error <code>p − y</code>. Differentiate the hidden activation with <code>1 − h²</code>. Store the hidden gradients before changing any weights, then subtract each scaled gradient.",
        "Run <code>python tiny_network.py</code>. Compare initial and final loss. Trace a single example on paper before looking at the entire training run.",
      ],
      starter: fixture + network + String.raw`    def forward(self, x):
        raise NotImplementedError("Compute hidden values and the output probability")

    def train_example(self, x, y, learning_rate):
        raise NotImplementedError("Compute gradients and update every parameter")


if __name__ == "__main__":
    check()
`,
      solution: fixture + network + String.raw`    def forward(self, x):
        hidden = [
            tanh(sum(weight * value for weight, value in zip(row, x, strict=True)) + bias)
            for row, bias in zip(self.hidden_weights, self.hidden_biases, strict=True)
        ]
        logit = sum(weight * value for weight, value in zip(self.output_weights, hidden, strict=True))
        return hidden, sigmoid(logit + self.output_bias)

    def train_example(self, x, y, learning_rate):
        hidden, probability = self.forward(x)
        output_error = probability - y
        hidden_errors = [
            output_error * weight * (1 - h * h)
            for weight, h in zip(self.output_weights, hidden, strict=True)
        ]
        for unit, hidden_error in enumerate(hidden_errors):
            for input_index, value in enumerate(x):
                self.hidden_weights[unit][input_index] -= learning_rate * hidden_error * value
            self.hidden_biases[unit] -= learning_rate * hidden_error
            self.output_weights[unit] -= learning_rate * output_error * hidden[unit]
        self.output_bias -= learning_rate * output_error


if __name__ == "__main__":
    check()
`,
      verify:"The script should report an initial loss near 0.689, a final loss below 0.1, and the four predictions 0, 1, 1, 0. It ends with All four XOR cases learned. The check has no package or GPU requirement.",
    },
    exercises:[
      {prompt:"An output probability is 0.25 and the target is 1. For sigmoid output and binary cross-entropy, compute the logit gradient and decide which way the output bias moves.",hint:"Use p − y, then subtract a positive learning rate times the result.",answer:"The logit gradient is −0.75. The optimizer subtracts a negative value, so the bias increases. Holding the other parameters fixed, that increases the predicted positive probability."},
      {prompt:"Try 10 epochs and then 1,200 with the same seed. Keep the initial model identical for both. Compare loss and identify which values you would tune using validation data in a real project.",hint:"Recreate TinyNetwork(seed=17) each time to reset the weights.",answer:"The longer run should fit the toy target more closely in this setup. For real datasets, use a validation set to choose training length, learning rate, hidden size, or regularization. Use the test set to estimate the selected model’s performance."},
      {prompt:"Choose a first architecture idea for local image scratches, a stream of sensor readings, and next-token prediction. Justify one choice without claiming there is only one valid model.",hint:"Think of shared spatial filters, sequential state, and attention across positions.",answer:"A CNN is a natural image baseline because a scratch can occur anywhere. An RNN can carry sensor history across readings, with simpler forecasting baselines also worth trying. A masked transformer can use prior token positions for next-token prediction."},
    ],
    quiz:[
      {prompt:"You stack three affine layers, add no hidden activation, and apply sigmoid before thresholding the output. Can the classifier separate XOR?",options:["Yes, because it has at least three layers", "No, because the effective decision boundary is still linear", "Yes, because the final probability has decimals", "Only when you threshold at exactly 0.5"],correct:1,explanation:"A composition of affine maps is another affine map. Thresholding a monotonically increasing sigmoid of that score still gives a linear boundary."},
      {prompt:"With a sigmoid output and binary cross-entropy, a training example has p = 0.8 and target y = 1. What is the gradient with respect to its output logit?",options:["0.8", "1.8", "−0.2", "0"],correct:2,explanation:"For this pairing, the derivative simplifies to p − y. The optimizer then uses that gradient to adjust parameters."},
      {prompt:"A deployed image classifier gets a new image with no label. What happens during ordinary inference?",options:["It computes a forward pass with the existing parameters", "It always updates the filters by backpropagation", "It compares with a held-out test label before answering", "It creates a new optimizer state for every request"],correct:0,explanation:"Inference applies the fitted model and preprocessing to inputs. The ordinary prediction path has no target and no optimizer step."},
      {prompt:"An application must predict the next token from earlier tokens. Why use a future-token mask?",options:["To erase the input embeddings", "To update optimizer momentum during inference", "To make every prediction use identical words", "To stop a prediction from reading future positions that would not be available when generating"],correct:3,explanation:"The mask enforces the information boundary appropriate to causal generation. Position information plays a separate role."},
    ],
    resources:[
      {label:"PyTorch guide to layers and nonlinearities",url:"https://docs.pytorch.org/tutorials/beginner/basics/buildmodel_tutorial.html"},
      {label:"PyTorch guide to loss functions and optimization",url:"https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html"},
      {label:"Attention Is All You Need, the original Transformer paper",url:"https://arxiv.org/abs/1706.03762"},
      {label:"PyTorch Embedding reference",url:"https://docs.pytorch.org/docs/stable/generated/torch.nn.Embedding.html"},
    ],
    deliverable:"A running tiny_network.py, its initial and final loss, and a short explanation of why the nonlinear hidden layer changes what the model can learn.",
  });
}
