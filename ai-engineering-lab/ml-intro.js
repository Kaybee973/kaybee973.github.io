window.COURSE_UNITS ||= [];

window.COURSE_UNITS.push({
  "id": "ai-ml-foundations",
  "phase": "ml",
  "title": "AI and machine learning foundations",
  "summary": "Recognize the major kinds of AI and choose a learning setup for a concrete problem.",
  "minutes": 75,
  "objectives": [
    "Distinguish AI, machine learning, deep learning, and generative AI.",
    "Explain how search and explicit rules differ from learning from examples.",
    "Recognize supervised, unsupervised, and reinforcement learning.",
    "Identify classification, regression, and clustering from the requested output."
  ],
  "sections": [
    {
      "title": "AI is a family of approaches",
      "body": "<p><strong>Artificial intelligence</strong> is the broad field of building systems that carry out tasks such as planning, recognizing patterns, solving problems, or generating content. A chess program can search possible future moves and compare them using an explicit scoring rule. An expert system can apply rules written by people. These may be AI systems without learning from examples.</p><p><strong>Machine learning</strong> is an approach in which a system fits a model using data or experience. The developer still chooses an objective, allowable inputs, a model family, and an evaluation strategy. The examples help determine specific behavior. In a spam filter, a developer may specify what counts as an error, and the training process learns how strongly the observed patterns should influence a prediction.</p><p><strong>Deep learning</strong> is machine learning using neural networks with multiple layers of learned transformations. It is used for recognition, prediction, and generation. <strong>Generative AI</strong> describes systems that generate outputs such as text, images, audio, or code. The two terms describe different things. A deep model can classify images without generating them. A language model can generate text, then be used inside a larger system that also contains handwritten rules, searches, APIs, or databases.</p>"
    },
    {
      "title": "Pick a method before you reach for a model",
      "body": "<p>If a company rule says only approved payments may be made, build an explicit policy check. You can inspect its result and test its boundary. If the task is to estimate what types of requests humans usually send to manual review, you could fit a model from historical labels. That prediction can inform a decision, while the policy still decides which actions are permitted.</p><p><strong>Search</strong> explores candidate solutions for a goal. A path planner might evaluate possible routes using their known travel costs. <strong>Rule-based software</strong> follows criteria a person wrote, such as a fixed threshold of 30 words. <strong>A learned model</strong> derives a threshold or other parameters from examples. The learned model can still produce deterministic outputs. The relevant distinction is where its behavior came from.</p>"
    },
    {
      "title": "Recognize the three learning setups",
      "body": "<ul><li><strong>Supervised learning</strong> trains on examples with target answers. A bank may know which historical transactions were fraudulent, or a delivery company may know actual delivery times.</li><li><strong>Unsupervised learning</strong> looks for structure in data without a provided target label for each example. Grouping similar support tickets into clusters can help a team see recurring topics. People still need to assess whether the groups are useful.</li><li><strong>Reinforcement learning</strong> involves an agent choosing actions in an environment and receiving rewards over a sequence of decisions. An agent learning how to schedule simulator jobs may trade an immediate reward for a better total outcome later. The reward specifies a learning objective, which can differ from the intended business outcome.</li></ul><p>Some real systems combine setups. A model can first learn broadly from text with prediction targets derived from the text, then be adapted with labeled examples or preferences. For assessments, identify what evidence or feedback the question says is available.</p>"
    },
    {
      "title": "What is the shape of the answer?",
      "body": "<ul><li><strong>Classification</strong> predicts a category from a known set. “Will this ticket need manual review?” asks for one of two categories. A classifier can also output a probability for each category.</li><li><strong>Regression</strong> predicts a numeric quantity. “How many minutes will this job take?” asks for a number. A numeric-looking ID can still represent a category, so consider what the number means.</li><li><strong>Clustering</strong> groups examples by a notion of similarity without labeled target groups. “Find groups of tickets whose authors describe similar problems” is a clustering task if there are no predefined topic labels.</li></ul><p>Writing a new answer in natural language is a generation task. Fetching an existing answer is a search or retrieval task. A single application can retrieve references, generate a response, and apply explicit rules to any proposed external action.</p>"
    },
    {
      "title": "Walk through one example by hand",
      "body": "<p>In the lab, human reviewers labeled requests with 10 and 32 words as <code>quick</code>, and requests with 56 and 90 words as <code>review</code>. One simple classifier estimates a boundary halfway between the largest quick example and the smallest review example. That boundary is <code>(32 + 56) / 2 = 44</code>. A 38-word request falls below it. A 48-word request is at or above it.</p><p>The rule that turns a threshold into a predicted label is handwritten. The threshold value itself is learned. Our dataset deliberately separates the classes. Real short requests can still be complex, so word count alone would miss some cases. Two held-out examples make the procedure visible. They are far too few to estimate real performance.</p>"
    }
  ],
  "lab": {
    "title": "Fit a simple classification boundary from labeled examples",
    "steps": [
      "Create <code>learn_boundary.py</code> and paste the starter. This lab needs no external Python packages.",
      "Complete <code>learn_threshold</code>. Collect lengths by label, check both groups exist, and return the midpoint between the largest quick example and smallest review example. Reject overlapping groups.",
      "Implement <code>classify</code>, then run <code>python3 learn_boundary.py</code> or your Windows Python command.",
      "Compare both classifiers on the same held-out examples. Try one overlapping training example to see why the underlying assumption matters. Restore the original data before running the built-in checks."
    ],
    "starter": "# Each pair is (request length in words, human-assigned label).\nTRAIN = [(10, \"quick\"), (32, \"quick\"), (56, \"review\"), (90, \"review\")]\nTEST = [(38, \"quick\"), (48, \"review\")]\n\n\ndef learn_threshold(examples):\n    # TODO: find the largest quick example and the smallest review example.\n    # Reject missing or overlapping training groups.\n    raise NotImplementedError\n\n\ndef classify(length, threshold):\n    # TODO: return \"review\" when length is at or above the threshold.\n    raise NotImplementedError\n\n\ndef accuracy(examples, threshold):\n    correct = sum(classify(length, threshold) == label for length, label in examples)\n    return correct / len(examples)\n\n\nif __name__ == \"__main__\":\n    handwritten_threshold = 30\n    trained_threshold = learn_threshold(TRAIN)\n    print(f\"Learned boundary: {trained_threshold:g} words\")\n    print(f\"Handwritten accuracy: {accuracy(TEST, handwritten_threshold):.0%}\")\n    print(f\"Trained accuracy: {accuracy(TEST, trained_threshold):.0%}\")\n    assert trained_threshold == 44\n    assert classify(44, trained_threshold) == \"review\"\n    assert accuracy(TEST, trained_threshold) == 1.0\n",
    "solution": "# Each pair is (request length in words, human-assigned label).\nTRAIN = [(10, \"quick\"), (32, \"quick\"), (56, \"review\"), (90, \"review\")]\nTEST = [(38, \"quick\"), (48, \"review\")]\n\n\ndef learn_threshold(examples):\n    quick = [length for length, label in examples if label == \"quick\"]\n    review = [length for length, label in examples if label == \"review\"]\n    if not quick or not review:\n        raise ValueError(\"Training data must contain both labels\")\n    last_quick, first_review = max(quick), min(review)\n    if last_quick >= first_review:\n        raise ValueError(\"The two groups overlap on this feature\")\n    return (last_quick + first_review) / 2\n\n\ndef classify(length, threshold):\n    return \"review\" if length >= threshold else \"quick\"\n\n\ndef accuracy(examples, threshold):\n    correct = sum(classify(length, threshold) == label for length, label in examples)\n    return correct / len(examples)\n\n\nif __name__ == \"__main__\":\n    handwritten_threshold = 30\n    trained_threshold = learn_threshold(TRAIN)\n    print(f\"Learned boundary: {trained_threshold:g} words\")\n    print(f\"Handwritten accuracy: {accuracy(TEST, handwritten_threshold):.0%}\")\n    print(f\"Trained accuracy: {accuracy(TEST, trained_threshold):.0%}\")\n    assert trained_threshold == 44\n    assert classify(44, trained_threshold) == \"review\"\n    assert accuracy(TEST, trained_threshold) == 1.0\n",
    "verify": "The script reports a 44-word boundary, 50% handwritten accuracy, and 100% learned accuracy on exactly two held-out examples. A 44-word request predicts review."
  },
  "exercises": [
    {
      "prompt": "A system estimates tomorrow’s number of delivery orders from recent history. Name the task and why.",
      "hint": "What form does the prediction take?",
      "answer": "This is regression if the model predicts a quantity such as tomorrow’s order count. The target is a numeric value even if delivery orders are counted in whole numbers."
    },
    {
      "prompt": "A team has thousands of unlabeled tickets and wants to discover similar groups. Which setup fits?",
      "hint": "The group names and assignments are not provided.",
      "answer": "Unsupervised learning, specifically clustering, fits the goal. A human should still inspect whether the resulting groups describe useful patterns."
    },
    {
      "prompt": "What happens if you add (40, 'review') to TRAIN? Compute the new threshold by hand before rerunning.",
      "hint": "The midpoint depends on the closest examples across the boundary.",
      "answer": "The largest quick input is 32 and the smallest review input is now 40, so the new threshold is 36. The 38-word held-out quick request would now be predicted as review. This new training example changes the fitted behavior, and the original assertions would need their expected values updated in a separate experiment."
    }
  ],
  "quiz": [
    {
      "prompt": "Which claim is most accurate?",
      "options": [
        "All AI systems use neural networks",
        "Deep learning is a form of machine learning",
        "A rule-based program trains by definition"
      ],
      "correct": 1,
      "explanation": "AI includes strategies such as search and explicit rules. Deep learning is part of ML and uses layered neural networks."
    },
    {
      "prompt": "What best describes predicting whether a support ticket is urgent using past labeled tickets?",
      "options": [
        "Supervised classification",
        "Unsupervised clustering",
        "Reinforcement learning"
      ],
      "correct": 0,
      "explanation": "Historical labels supply target answers, and the requested output is a category."
    },
    {
      "prompt": "Which scenario most directly calls for reinforcement learning?",
      "options": [
        "Estimating a known price from past prices",
        "Grouping articles without category labels",
        "Choosing successive actions in a simulator to maximize long-term reward"
      ],
      "correct": 2,
      "explanation": "Reinforcement learning concerns the effect of actions over time. Labeled examples and clustering use different kinds of feedback."
    },
    {
      "prompt": "Which part of the lab was learned rather than given as a fixed value?",
      "options": [
        "The labels supplied by reviewers",
        "The threshold used by the trained classifier",
        "The Python executable"
      ],
      "correct": 1,
      "explanation": "The training examples determine the threshold. The labels and the implementation of the threshold classifier are supplied."
    }
  ],
  "resources": [
    {
      "label": "Google introduction to machine learning",
      "url": "https://developers.google.com/machine-learning/intro-to-ml"
    },
    {
      "label": "scikit-learn clustering guide",
      "url": "https://scikit-learn.org/stable/modules/clustering.html"
    },
    {
      "label": "Google guide to machine-learning approaches",
      "url": "https://developers.google.com/machine-learning/intro-to-ml/what-is-ml"
    }
  ],
  "deliverable": "A runnable classification experiment and a one-paragraph explanation of what the algorithm learned, what was decided by you, and what the tiny test set cannot establish."
});

window.COURSE_UNITS.push({
  "id": "train-model",
  "phase": "ml",
  "title": "Training your first model",
  "summary": "Fit a linear regression model, compare it with a baseline, and explain its limits.",
  "minutes": 90,
  "objectives": [
    "Identify examples, features, labels, parameters, and hyperparameters.",
    "Distinguish training from inference and generalization.",
    "Explain a loss and implement one gradient-descent update.",
    "Compare linear and logistic regression, decision trees, and ensembles."
  ],
  "sections": [
    {
      "title": "Turn a question into a dataset",
      "body": "<p>Suppose you want to predict how long a service request will take. One <strong>example</strong> is one past request. A <strong>feature</strong> is a value the model may use for prediction, such as the request’s payload size or the queue depth just before the request arrived. A <strong>label</strong> is the answer used during training, here the measured processing time. At prediction time, the label is what you are trying to estimate.</p><p>A usable feature must exist at the moment of inference. A field calculated after processing, such as the request’s actual completion time, can leak the answer into training. Define the instant when the prediction must occur and keep fields produced afterward out of the model’s inputs.</p>"
    },
    {
      "title": "Training and inference are different jobs",
      "body": "<p><strong>Training</strong> uses examples and their labels to fit parameters. <strong>Inference</strong> applies the trained function to input features to produce a prediction. In linear regression with one input, the function is <code>prediction = weight * input + bias</code>. The weight is the slope, the bias is the intercept, and both are parameters that training changes. The learning rate and the number of training steps are hyperparameters you choose.</p><p><strong>Generalization</strong> means the model works on relevant unseen examples. Compare a candidate against a simple baseline on the same data. For this squared-error example, the baseline predicts the training labels’ mean for every request. Use training data for fitting, validation data for model decisions, and test data for final evaluation. This tiny teaching lab uses fixed hyperparameters and two splits so you can see the mechanics.</p>"
    },
    {
      "title": "Tell the model what counts as a mistake",
      "body": "<p>The <strong>residual</strong> here is prediction minus the target. If a model predicts <code>13</code> ms but the target is <code>10</code> ms, the residual is <code>3</code> ms. If it predicts <code>7</code> ms, the residual is <code>-3</code> ms. Both contribute a squared error of <code>9</code>. <strong>Mean squared error</strong> is the mean of these squared values over the examples. Its units are squared milliseconds here. Taking its square root gives root mean squared error in milliseconds.</p><p><strong>Gradient descent</strong> changes each parameter in the direction that locally lowers the training loss. For each training row with residual <code>e</code> and input <code>x</code>, the squared error’s derivative with respect to the weight is <code>2 * e * x</code>. The derivative with respect to the bias is <code>2 * e</code>. Calculate both means with the current parameters and subtract each mean multiplied by the learning rate. Repeat. A very small rate can learn slowly. A very large one can overshoot and make the process unstable.</p><p>For a single row with <code>x = 2</code>, <code>y = 16</code>, and initial parameters <code>weight = 0</code> and <code>bias = 0</code>, the error is <code>-16</code>. The two derivatives are <code>-64</code> and <code>-32</code>. With a learning rate of <code>0.1</code>, the next parameters would be <code>6.4</code> and <code>3.2</code> if we trained only on that row for one step. The actual lab averages across all training rows first.</p>"
    },
    {
      "title": "Four model families you should recognize",
      "body": "<ul><li><strong>Linear regression</strong> predicts a numeric quantity as a weighted sum plus an intercept. A simple starting point when changes in inputs relate approximately linearly to a numeric outcome.</li><li><strong>Logistic regression</strong> is commonly used for classification. For binary classification it applies a sigmoid to a linear score, producing a value between zero and one. A decision threshold turns the score into a class label. Despite the name, its typical task is classification.</li><li><strong>Decision trees</strong> split data with learned tests. An internal node might split a queue at a learned depth threshold. A leaf then returns a class or numeric estimate based on its training data. Very deep trees can fit noise, so evaluate them on unseen data.</li><li><strong>Ensembles</strong> combine multiple models. A random forest trains trees with variation in examples and features, then combines their predictions. Boosting adds models sequentially to improve the current ensemble. Ensembles add training or inference work and should earn that cost with measured improvements.</li></ul><p>Choose from the problem, performance requirements, and whether people must explain individual decisions. The strongest first model may be much simpler than the one you expected to use.</p>"
    },
    {
      "title": "Read the evidence with its limits",
      "body": "<p>The lab uses synthetic training points on a clean line and evaluates on a few unseen inputs inside the training range. Nearly zero error is expected under that design. Real datasets include noise, missing values, shifts in traffic, and less predictable relationships. A sharp increase from training loss to validation loss is a signal to investigate overfitting, data leakage, split design, and whether unseen examples reflect what users will submit.</p><p>Report the target, features, baseline, metric, split, result, and failure modes together. For this lab, a useful report says “The fitted line beat a training-mean baseline on three synthetic held-out examples.” It makes no claim that the same model would predict real request timings.</p>"
    },
    {
      "title": "Choose a model for the decision",
      "body": "<p>A support lead wants to route tickets likely to miss a two-hour deadline. Define the prediction time as ticket arrival and the label as whether the deadline was eventually missed. Start with a simple baseline using the training period, then compare logistic regression with a tree-based model using features available at arrival. A tree can represent interactions, such as long queues mattering more for a specific ticket type. Confirm that the extra complexity improves validation performance enough to justify it.</p><p>Train on earlier tickets and validate on later tickets. If the team can review only 20 alerts each day, compare how many of the first 20 alerts are real deadline misses and how many of all misses that catches. Keep the final period for evaluating the chosen model and alert policy.</p>"
    }
  ],
  "lab": {
    "title": "Train a one-feature linear model with gradient descent",
    "steps": [
      "Create <code>fit_latency.py</code> and copy the starter. Keep the training and test datasets separate.",
      "Complete <code>fit</code> using separate weight and bias gradient accumulators. Compute both gradients from parameters at the start of the step, then update both parameters after processing the training examples. Divide by the number of training rows.",
      "Run <code>python3 fit_latency.py</code> or your Windows Python command. Read the slope, intercept, training loss, and test losses.",
      "Modify the number of training steps in a copy. Record how loss changes before interpreting it. Restore the provided step count and write down one example of a feature you could use in a real system before its request finishes."
    ],
    "starter": "# Each pair is (normalized load, measured processing time in milliseconds).\nTRAIN = [(-2.0, 4.0), (-1.0, 7.0), (0.0, 10.0), (1.0, 13.0), (2.0, 16.0)]\nTEST = [(-1.5, 5.5), (0.5, 11.5), (1.5, 14.5)]\n\n\ndef predict(load, weight, bias):\n    return weight * load + bias\n\n\ndef mse(examples, weight, bias):\n    squared = [(predict(x, weight, bias) - y) ** 2 for x, y in examples]\n    return sum(squared) / len(squared)\n\n\ndef fit(examples, learning_rate=0.1, steps=250):\n    weight = 0.0\n    bias = 0.0\n    for _ in range(steps):\n        # TODO: calculate the mean derivatives for weight and bias.\n        # The error e is prediction minus target.\n        # Per row, the derivatives are 2 * e * x and 2 * e.\n        # Subtract learning_rate times each mean derivative from its parameter.\n        raise NotImplementedError\n    return weight, bias\n\n\nif __name__ == \"__main__\":\n    baseline_bias = sum(y for _, y in TRAIN) / len(TRAIN)\n    weight, bias = fit(TRAIN)\n    baseline_test_loss = mse(TEST, 0.0, baseline_bias)\n    model_test_loss = mse(TEST, weight, bias)\n\n    print(f\"Slope: {weight:.3f}, intercept: {bias:.3f}\")\n    print(f\"Training MSE: {mse(TRAIN, weight, bias):.4f}\")\n    print(f\"Baseline test MSE: {baseline_test_loss:.2f}\")\n    print(f\"Fitted model test MSE: {model_test_loss:.4f}\")\n    print(f\"Prediction for load 1.25: {predict(1.25, weight, bias):.2f} ms\")\n    assert model_test_loss < baseline_test_loss\n    assert abs(predict(1.25, weight, bias) - 13.75) < 0.01\n",
    "solution": "# Each pair is (normalized load, measured processing time in milliseconds).\nTRAIN = [(-2.0, 4.0), (-1.0, 7.0), (0.0, 10.0), (1.0, 13.0), (2.0, 16.0)]\nTEST = [(-1.5, 5.5), (0.5, 11.5), (1.5, 14.5)]\n\n\ndef predict(load, weight, bias):\n    return weight * load + bias\n\n\ndef mse(examples, weight, bias):\n    squared = [(predict(x, weight, bias) - y) ** 2 for x, y in examples]\n    return sum(squared) / len(squared)\n\n\ndef fit(examples, learning_rate=0.1, steps=250):\n    weight = 0.0\n    bias = 0.0\n    for _ in range(steps):\n        weight_gradient = 0.0\n        bias_gradient = 0.0\n        for x, y in examples:\n            error = predict(x, weight, bias) - y\n            weight_gradient += 2 * error * x\n            bias_gradient += 2 * error\n        weight -= learning_rate * weight_gradient / len(examples)\n        bias -= learning_rate * bias_gradient / len(examples)\n    return weight, bias\n\n\nif __name__ == \"__main__\":\n    baseline_bias = sum(y for _, y in TRAIN) / len(TRAIN)\n    weight, bias = fit(TRAIN)\n    baseline_test_loss = mse(TEST, 0.0, baseline_bias)\n    model_test_loss = mse(TEST, weight, bias)\n\n    print(f\"Slope: {weight:.3f}, intercept: {bias:.3f}\")\n    print(f\"Training MSE: {mse(TRAIN, weight, bias):.4f}\")\n    print(f\"Baseline test MSE: {baseline_test_loss:.2f}\")\n    print(f\"Fitted model test MSE: {model_test_loss:.4f}\")\n    print(f\"Prediction for load 1.25: {predict(1.25, weight, bias):.2f} ms\")\n    assert model_test_loss < baseline_test_loss\n    assert abs(predict(1.25, weight, bias) - 13.75) < 0.01\n",
    "verify": "You should see slope ≈ 3, intercept ≈ 10, baseline test MSE 14.25, fitted test MSE near 0, and a prediction of 13.75 ms for load 1.25. The assertions pass with the supplied training settings."
  },
  "exercises": [
    {
      "prompt": "Which is a feature and which is a label: queue depth at submission, and processing time after completion?",
      "hint": "Ask which value exists before the prediction takes place.",
      "answer": "Queue depth at submission is a candidate feature. The recorded processing time is the label the model is asked to predict."
    },
    {
      "prompt": "What happens to the model if you replace fit(TRAIN) with fit(TRAIN, steps=0)?",
      "hint": "Look at the initial parameters and the only place they change.",
      "answer": "The weight and bias stay at zero. The model predicts zero for every example, its test MSE exceeds the training-mean baseline, and the original assertions fail."
    },
    {
      "prompt": "You need to flag requests likely to take longer than 100 ms. Compare a regression-plus-threshold option with a classifier.",
      "hint": "Write down the target for each approach.",
      "answer": "Regression predicts elapsed time in ms, then a threshold turns that estimate into a flag. Classification learns a target such as whether actual elapsed time exceeded 100 ms. Compare the approaches on the operational goal, such as how often slow requests are caught and how many false alarms they cause."
    },
    {
      "prompt": "A logistic model and a boosted tree catch the same number of deadline misses within the team's alert budget. The tree is slower. How would you choose?",
      "hint": "Compare performance on important groups and include an operational cost.",
      "answer": "Check whether either model does materially better on important ticket types and whether the observed difference is stable. If their useful performance is similar, the simpler, faster model is a reasonable choice. Record the decision and evaluate the chosen model once on the final holdout."
    }
  ],
  "quiz": [
    {
      "prompt": "You rerun the latency lab on new training rows with the same learning rate and step count. Which value is fitted again by training?",
      "options": [
        "The number of training steps",
        "The weight multiplying the input",
        "The label written in TEST"
      ],
      "correct": 1,
      "explanation": "The optimization updates the weight and bias. The step count is a hyperparameter, and labels are observed target answers."
    },
    {
      "prompt": "You compared three learning rates on validation data and picked one. When should you use the final test set?",
      "options": [
        "To choose the best learning rate after every run",
        "To fit the model before reporting its performance",
        "To evaluate the chosen model after training and tuning"
      ],
      "correct": 2,
      "explanation": "A final test set provides evidence about unseen examples. Tuning on it makes the final score partly depend on repeated exposure to those examples."
    },
    {
      "prompt": "A teammate proposes logistic regression to flag tickets as urgent or routine. Which claim supports that choice?",
      "options": [
        "It is commonly used for classification",
        "It can only predict unbounded numeric quantities",
        "It does not require a labeled target in supervised training"
      ],
      "correct": 0,
      "explanation": "Binary logistic regression produces a class score through a sigmoid, and a threshold can turn that score into a class prediction."
    },
    {
      "prompt": "Your latency model has a test MSE of 12. You also evaluate a training-mean baseline on the same rows. What does that comparison tell you?",
      "options": [
        "To guarantee the fitted model always wins",
        "To measure whether the fitted model adds value on the same unseen examples",
        "To replace the need for test labels"
      ],
      "correct": 1,
      "explanation": "A meaningful baseline puts a model score in context. The train-mean baseline uses only training data and offers a simple comparison under squared error."
    }
  ],
  "resources": [
    {
      "label": "Google’s gradient descent walkthrough",
      "url": "https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent"
    },
    {
      "label": "scikit-learn supervised model guide",
      "url": "https://scikit-learn.org/stable/supervised_learning.html"
    },
    {
      "label": "scikit-learn model evaluation guide",
      "url": "https://scikit-learn.org/stable/modules/model_evaluation.html"
    }
  ],
  "deliverable": "A working training script, a baseline comparison table, and a short explanation of why evidence from this synthetic split does not establish real-world performance."
});
