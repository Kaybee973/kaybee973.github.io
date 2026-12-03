window.AI_ML_PRACTICE = [
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "How do AI, machine learning, and deep learning relate?",
    "options": [
      "They are three names for the same thing.",
      "Deep learning is a kind of machine learning, which is one approach within AI.",
      "AI is a kind of deep learning.",
      "Machine learning refers only to chatbots."
    ],
    "correct": 1,
    "explanation": "AI is the wider field. ML learns from data, and deep learning uses neural networks with multiple layers to learn representations."
  },
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "A thermostat always turns on below a temperature set by a person. What distinguishes it from a learned model?",
    "options": [
      "Its decision rule was written by a person and does not learn from examples.",
      "It can only be a model if it produces text.",
      "Every controller trains on historical data.",
      "It always uses reinforcement learning."
    ],
    "correct": 0,
    "explanation": "A rule-based controller applies a specified rule. A learned model estimates parameters from examples or interaction."
  },
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "You have photos labeled “cat” or “dog” and want to predict a label for new photos. What task is this?",
    "options": [
      "Clustering",
      "Unsupervised dimensionality reduction",
      "Supervised regression",
      "Supervised classification"
    ],
    "correct": 3,
    "explanation": "The target is a known category for each training photo, which makes it supervised classification."
  },
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "A shop wants groups of customers with similar buying behavior, with no preassigned group labels. Which method fits?",
    "options": [
      "Binary classification",
      "Supervised regression",
      "Clustering",
      "Tokenization"
    ],
    "correct": 2,
    "explanation": "Clustering discovers groups from similarities in the available features, with no target group labels."
  },
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "What makes reinforcement learning distinct in the usual formulation?",
    "options": [
      "It uses fixed class labels for each input.",
      "An agent chooses actions, receives rewards, and aims for better long-term outcomes.",
      "It needs unlabeled data and never receives feedback.",
      "It is another term for deep learning."
    ],
    "correct": 1,
    "explanation": "Reinforcement learning uses sequential actions and rewards. The best immediate reward may differ from the best long-term policy."
  },
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "A system writes a new summary of a support conversation. What makes this a generative AI task?",
    "options": [
      "The output is always correct because it is new.",
      "The model retrieves an exact copy of a stored paragraph every time.",
      "The output is a numeric prediction.",
      "The model produces new content conditioned on the input."
    ],
    "correct": 3,
    "explanation": "Generation creates a new output such as text, images, or code. The quality of the new content still needs evaluation."
  },
  {
    "topic": "AI concepts",
    "lesson": "ai-ml-foundations",
    "prompt": "Which system can use AI without machine learning?",
    "options": [
      "A rules-and-search solver that plans a route.",
      "A neural network trained on labeled road images.",
      "A model fitted to historical speed data.",
      "A clustering algorithm estimating groups from trips."
    ],
    "correct": 0,
    "explanation": "Search and hand-written rules can solve planning or decision problems. ML is one tool for building AI systems."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "You want to predict the number of minutes a delivery will take. Which category fits?",
    "options": [
      "Ranking only",
      "Clustering",
      "Regression",
      "Image segmentation"
    ],
    "correct": 2,
    "explanation": "Delivery time is a continuous numerical target. Regression estimates that quantity."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "Which set names a feature and its label correctly for predicting whether an invoice will be paid late?",
    "options": [
      "Feature: days until due date at prediction time. Label: whether it was paid late.",
      "Feature: late payment after it happened. Label: invoice amount.",
      "Feature: predicted probability. Label: database row ID.",
      "Feature: whether the computer is online. Label: training batch size."
    ],
    "correct": 0,
    "explanation": "Features are inputs available when predicting. The label is the outcome you want to predict."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "What changes during training a weight-based model?",
    "options": [
      "Labels are rewritten for new inputs.",
      "The test set automatically becomes larger.",
      "Inference is turned into a database join.",
      "Parameters are adjusted to reduce the training objective."
    ],
    "correct": 3,
    "explanation": "Training estimates parameters by optimizing an objective. Inference uses the resulting parameters to make new predictions."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "In gradient descent, why does a very large learning rate often cause trouble?",
    "options": [
      "It removes all feature information.",
      "The parameter updates can overshoot and make the loss bounce or grow.",
      "It prevents any gradient from being calculated.",
      "It guarantees the best solution immediately."
    ],
    "correct": 1,
    "explanation": "The learning rate sets the size of each update. If steps are too large, the parameters can keep overshooting useful values."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "Why evaluate a simple baseline such as the training-set mean for a regression task?",
    "options": [
      "A baseline never makes errors.",
      "It removes the need for a test set.",
      "It tells you whether the added complexity improves predictions on held-out cases.",
      "It guarantees a model will work in production."
    ],
    "correct": 2,
    "explanation": "A baseline gives a reference score. A more complex model needs to improve on that reference enough to justify its operational cost."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "What does a decision tree learn?",
    "options": [
      "A set of feature-dependent splits leading to prediction leaves.",
      "A single training row used for all predictions.",
      "A prompt with only one generated token.",
      "A rule that training and test accuracy are equal."
    ],
    "correct": 0,
    "explanation": "A decision tree partitions examples using feature tests. A leaf produces a prediction from examples that reached it."
  },
  {
    "topic": "Training & model choice",
    "lesson": "train-model",
    "prompt": "What does an ensemble do?",
    "options": [
      "It stores duplicate features in a database.",
      "It eliminates the need to validate.",
      "It learns one label with no input features.",
      "It combines predictions from multiple models or learners."
    ],
    "correct": 3,
    "explanation": "Ensembles can combine learners to reduce variance or improve accuracy. Their costs can include compute and reduced interpretability."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "A fraud dataset has 1% fraud. Predicting “legitimate” for every row gets 99% accuracy. What should you check?",
    "options": [
      "The font used for labels.",
      "Fraud recall and precision, compared with the baseline at useful thresholds.",
      "Whether training finished in under one minute.",
      "Whether accuracy has more decimal places."
    ],
    "correct": 1,
    "explanation": "The baseline finds no fraud. Recall shows the share of actual fraud found, while precision shows how many fraud flags are correct."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "A classifier flags 10 events and 8 are actually positive. What is its precision?",
    "options": [
      "20%",
      "10%",
      "80%",
      "90%"
    ],
    "correct": 2,
    "explanation": "Precision is true positives divided by predicted positives, or 8 divided by 10."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "There are 20 truly positive cases. The model catches 15. What is its recall?",
    "options": [
      "75%",
      "25%",
      "80%",
      "15%"
    ],
    "correct": 0,
    "explanation": "Recall is true positives divided by actual positives, so 15 divided by 20 is 75%."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "A churn model uses a field recording the date a customer canceled. The prediction must run before cancellation. What is the issue?",
    "options": [
      "The model needs a larger batch size.",
      "The field causes the validation set to become unlabeled.",
      "The date must always be converted to text.",
      "The feature leaks information unavailable at prediction time."
    ],
    "correct": 3,
    "explanation": "A future outcome feature makes evaluation overly optimistic. Rebuild features from what would have been available when the prediction ran."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "Your scores are 99% on training data and 64% on properly held-out data. Which issue is most likely?",
    "options": [
      "The model is guaranteed unbiased.",
      "The model is overfitting training patterns.",
      "The model is necessarily too simple.",
      "There must be arithmetic overflow."
    ],
    "correct": 1,
    "explanation": "A large train–test gap suggests weak generalization. Check for leakage and split problems, then consider a simpler model, regularization, or more representative data."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "You train on past orders and predict next month’s orders. Which split best mirrors deployment?",
    "options": [
      "Randomly duplicate orders into both sets.",
      "Tune repeatedly on next month’s test results.",
      "Train on earlier dates and evaluate on later dates.",
      "Use the newest rows as training and oldest as test, regardless of prediction direction."
    ],
    "correct": 2,
    "explanation": "A chronological split preserves the direction of time. This lets the validation process model the conditions under which predictions will be made."
  },
  {
    "topic": "Evaluation & metrics",
    "lesson": "ml-evaluation",
    "prompt": "How do MAE and RMSE differ?",
    "options": [
      "MAE averages absolute errors. RMSE squares errors before averaging and taking a root, so larger errors weigh more.",
      "They are identical for every set of errors.",
      "MAE applies only to classification and RMSE only to clustering.",
      "RMSE always ignores large errors."
    ],
    "correct": 0,
    "explanation": "Both measure regression error in the target’s units. RMSE is more sensitive to large misses because it squares each error."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "Why do multilayer neural networks usually include nonlinear activations?",
    "options": [
      "Layers without activations cannot receive any data.",
      "Nonlinear functions eliminate the need for loss.",
      "Activations make every predicted probability equal.",
      "Stacking only linear transformations is still linear, so nonlinearities expand what the network can model."
    ],
    "correct": 3,
    "explanation": "Nonlinear activations let networks represent more complex relationships than a single linear transformation."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "What does backpropagation calculate?",
    "options": [
      "How a loss changes with respect to each parameter.",
      "The number of correctly classified test rows.",
      "The database index for each example.",
      "An explanation for every prediction."
    ],
    "correct": 0,
    "explanation": "Backpropagation applies the chain rule to compute gradients through layers. An optimizer uses those gradients to update weights."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "Which phase uses learned weights to produce a prediction for a new input?",
    "options": [
      "Data labeling",
      "Backpropagation only",
      "Inference",
      "Validation split construction"
    ],
    "correct": 2,
    "explanation": "Inference runs the trained model to get an output. A normal inference request does not update weights."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "What does attention help a transformer do?",
    "options": [
      "Discard all input token information.",
      "Weigh relationships between positions when forming contextual representations.",
      "Verify whether a statement is true.",
      "Always produce the same answer regardless of context."
    ],
    "correct": 1,
    "explanation": "Attention combines information from relevant positions. It is a learned mechanism for context, not a truth checker."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "What is an embedding typically used for?",
    "options": [
      "To guarantee privacy of the original text.",
      "To turn all text into a single exact-match identifier.",
      "To store passwords in plaintext.",
      "To represent an item as numerical features for comparison or modeling."
    ],
    "correct": 3,
    "explanation": "Embedding vectors are learned representations. Similarity can help retrieval, but needs evaluation for the intended data and task."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "A language model returns valid JSON containing an invented order number. What should the system add?",
    "options": [
      "An application check that the order exists and the caller can access it.",
      "Another indentation level to make the JSON more trustworthy.",
      "A larger temperature so the next answer is more factual.",
      "A prompt that treats any JSON as trusted."
    ],
    "correct": 0,
    "explanation": "Schema checks validate shape. The application still verifies facts, permissions, and constraints before taking action."
  },
  {
    "topic": "Deep learning & language models",
    "lesson": "deep-learning",
    "prompt": "An assistant must answer questions about regularly updated internal documents. What is a practical first step?",
    "options": [
      "Retrain a large model daily before measuring any baseline.",
      "Turn off source checks and trust the model’s memory.",
      "Retrieve relevant current documents, generate an answer with citations, and evaluate retrieval and grounding.",
      "Only change the font on the document browser."
    ],
    "correct": 2,
    "explanation": "Retrieval can bring fresh, relevant source text into the prompt. You still need tests for retrieved passages, supported claims, and abstention when evidence is missing."
  }
];
window.ORAL_PROMPTS = [
  {
    "prompt": "Explain AI, ML, and deep learning in 60 seconds.",
    "answer": "AI is the broad field of building systems that perform tasks like perception, planning, and language understanding. ML is one approach that learns patterns from examples or experience. Deep learning is ML with multilayer neural networks. A route planner can use search without ML, while a neural image classifier learns from labeled photos."
  },
  {
    "prompt": "Explain supervised, unsupervised, and reinforcement learning.",
    "answer": "Supervised learning uses examples with target values, such as labeled emails for spam classification. Unsupervised learning looks for structure without a target, such as customer clusters. Reinforcement learning learns a policy through actions and rewards over time. Choose based on your feedback and what the system must output."
  },
  {
    "prompt": "What’s the difference between training, validation, and test data?",
    "answer": "Training data fits model parameters. Validation data guides choices such as architecture, threshold, or hyperparameters. An untouched test set estimates performance after choices are made. Split by user, group, or time when random rows would reveal information you won’t have in deployment."
  },
  {
    "prompt": "Define precision and recall using a moderation example.",
    "answer": "Precision asks what fraction of flagged posts really violated policy. Recall asks what fraction of all policy violations were flagged. Removing more items can improve recall but create false positives. Choose the threshold using the cost of both errors and inspect performance across groups."
  },
  {
    "prompt": "How would you diagnose an overfitting model?",
    "answer": "Look for low training error and much higher error on suitably held-out examples. First check for leakage or a train–test distribution mismatch. Compare a simpler baseline, add regularization or more representative examples, and measure the effect on validation data."
  },
  {
    "prompt": "Walk through one neural-network training step.",
    "answer": "Run inputs through the layers to get predictions. Compute a loss against targets. Backpropagate gradients of that loss to the weights. An optimizer uses those gradients to update weights. At inference you run the forward computation with the weights already learned."
  },
  {
    "prompt": "What is the difference between retrieval and generation?",
    "answer": "Retrieval selects relevant information from a source collection. Generation writes an answer conditioned on information you supplied. In a knowledge assistant, test retrieval recall and whether answer claims are supported. Ask the system to abstain when supporting material is missing."
  },
  {
    "prompt": "How do you keep an AI agent from carrying out the wrong action?",
    "answer": "Treat tool proposals as untrusted. Validate arguments, authenticate the caller, and compare the proposed action with trusted approval state before invoking a tool. Record the result and make retries idempotent. Test both expected success and nearby cases that must fail closed."
  }
];
