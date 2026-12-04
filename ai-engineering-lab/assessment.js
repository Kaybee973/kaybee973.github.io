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
window.FOCUSED_PRACTICE = [
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "A help-center policy changed this morning. The assistant quotes yesterday’s rule and cites the previous version. The index contains only the previous version. Which change addresses the observed failure?",
    options: [
      "Retry the same question with a lower sampling temperature.",
      "Rerank the current candidates using the question and each passage.",
      "Reindex the changed passages and exclude superseded versions from current-policy searches.",
      "Increase the number of old passages included in the model prompt."
    ],
    correct: 2,
    explanation: "The current evidence is absent from the index. Refresh the affected passages and test that a current-policy query can retrieve them."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "Search finds the right paragraph about refunds, but the exception for annual plans starts in the next chunk and never reaches the model. Which indexing experiment most directly tests the cause?",
    options: [
      "Chunk by policy section or include the adjoining paragraph, then retest questions about exceptions.",
      "Embed the user question twice and average the returned vectors.",
      "Rank the original isolated paragraphs using a second scoring model.",
      "Remove headings and shorten each chunk to one sentence."
    ],
    correct: 0,
    explanation: "Keep related conditions and exceptions available together. Check whether the revised chunks retrieve the complete rule without including too much unrelated text."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "Your benchmark includes exact error codes such as E-1047 and paraphrased questions such as “I can’t get back into my account.” Keyword and embedding search each succeed on different cases. Which experiment has the strongest rationale?",
    options: [
      "Use the keyword ranker for every query and measure only the exact-code cases.",
      "Use the embedding ranker for every query and measure only the paraphrases.",
      "Choose the ranker with the numerically highest raw search score for each query.",
      "Merge results from both rankers and measure performance on both query types."
    ],
    correct: 3,
    explanation: "Hybrid retrieval can retain exact identifiers and recover paraphrases. Rank fusion can combine the lists even when the raw scoring scales differ."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "The correct passage is ranked ninth of 20 retrieved candidates, and only the first three passages fit in the prompt. Which change can help without expanding the context budget?",
    options: [
      "Give the generator more output tokens but keep the same three passages.",
      "Rerank just the current first three passages before prompting.",
      "Rerank all 20 candidates against the question, then send the best three.",
      "Pass the original first three candidates in a different order."
    ],
    correct: 2,
    explanation: "Reranking all 20 gives the ninth candidate a chance to move into the context. A reranker applied only to the first three can never promote it."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "Your evaluation labels four chunks as relevant to a question. The first five results contain three relevant chunks and two irrelevant ones. Which numbers should go in the report?",
    options: [
      "Precision@5 = 75%, recall@5 = 60%.",
      "Precision@5 = 60%, recall@5 = 75%.",
      "Precision@5 = 60%, recall@5 = 60%.",
      "Precision@5 = 75%, recall@5 = 75%."
    ],
    correct: 1,
    explanation: "Three of the five returned results were relevant. The system found three of the four known relevant chunks."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "The generator receives a passage saying every download expires after 30 days. It answers “90 days” and attaches the passage’s real ID. Which test would catch this regression?",
    options: [
      "Check whether each factual claim is supported by the passage it cites.",
      "Verify that each citation ID exists in the index.",
      "Check that the passage appears among the first five results.",
      "Check that the response includes a numeric duration and a citation."
    ],
    correct: 0,
    explanation: "The citation is structurally valid and retrieval succeeded. A claim-level evidence check detects the contradiction."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "A customer asks whether an export contains email addresses. The best passage describes how to download a CSV and how long it is available. Which reply should the evaluation accept?",
    options: [
      "Yes, because CSV exports can hold email addresses.",
      "The available guide doesn’t specify which fields the export includes.",
      "No, because the guide doesn’t mention email addresses.",
      "Exports are available for 30 days, so the question is answered."
    ],
    correct: 1,
    explanation: "The retrieved text describes the export but leaves the requested field unspecified. An explicit insufficient-evidence response avoids a guess."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "Two companies share a search index. An internal policy from company B ranks first for a company A user’s question. What should the application do before giving evidence to the model?",
    options: [
      "Ask the model to hide the policy even though it receives the text.",
      "Remove the company name from the passage and keep the rest.",
      "Send the passage to the model and suppress its citation in the output.",
      "Retrieve within company A’s authorized document scope and pass only those results to the model."
    ],
    correct: 3,
    explanation: "The retrieval layer must enforce access before excerpts become model context. Output filtering cannot undo disclosure to the model."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "Increasing top-k from 4 to 16 improves retrieval recall, but source passages now get truncated and answer quality falls. Which experiment best addresses the evidence?",
    options: [
      "Keep growing top-k and compare retrieval recall alone.",
      "Keep all 16 passages and remove the user’s question to save prompt space.",
      "Retrieve broadly, select or rerank a compact evidence set, and measure both grounding and latency.",
      "Evaluate the model only on questions with no relevant documents."
    ],
    correct: 2,
    explanation: "Candidate depth and final context size can be tuned separately. Measure which relevant evidence reaches the generator and how the resulting answer performs."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "A benefits assistant must cite policy changes weekly. Its formatting already meets requirements. Which proposal best addresses the remaining need?",
    options: [
      "Fine-tune once on last quarter’s policies and omit source retrieval.",
      "Keep a versioned policy index current and retrieve citable passages for each answer.",
      "Add more examples of the preferred response format to the prompt.",
      "Raise the context limit while continuing to send only the question."
    ],
    correct: 1,
    explanation: "The system needs fresh source text with verifiable IDs. Versioned retrieval supplies that evidence at question time."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "You replay failures twice. Answers remain poor with the normal search results but become correct with verified relevant passages supplied in their place. Where should you look first?",
    options: [
      "Redesign the output format before comparing the two evidence sets.",
      "Fine-tune the generator before inspecting retrieval traces.",
      "Delete the verified evidence and compare answer fluency.",
      "Inspect indexing, ranking, filtering, and which passages actually reach the prompt."
    ],
    correct: 3,
    explanation: "Providing verified evidence changed the outcome. Trace how the normal pipeline missed, excluded, or dropped that evidence."
  },
  {
    topic: "RAG", lesson: "retrieval",
    prompt: "Two retrieved passages give different cancellation fees. One is an archived policy and the other is the current published policy. The user asks about canceling today. Which response policy should you test?",
    options: [
      "Use the policy effective today and cite it. Surface the conflict if effective dates can’t be established.",
      "Average the two fees and cite both policies.",
      "Pick whichever passage has the higher similarity score.",
      "Prefer the archived policy because it was indexed first."
    ],
    correct: 0,
    explanation: "Version and effective-date metadata determine which rule applies. If the application cannot resolve a conflict, it should avoid an unsupported choice."
  },
  {
    topic: "Machine learning", lesson: "ai-ml-foundations",
    prompt: "A support team has 60,000 unlabeled tickets. It wants to discover recurring issue types before creating categories for triage. Which first experiment fits that goal?",
    options: [
      "Train a classifier using each ticket’s unique ID as its category label.",
      "Cluster ticket representations and have reviewers inspect examples from each group.",
      "Train a regressor to predict the number of words in each ticket.",
      "Fit a binary classifier to distinguish tickets by submission year."
    ],
    correct: 1,
    explanation: "Clustering can suggest structure before issue labels exist. Inspect the clusters to see whether they correspond to useful triage categories."
  },
  {
    topic: "Machine learning", lesson: "train-model",
    prompt: "Dispatchers must flag jobs likely to exceed 45 minutes. You have actual durations for past jobs, but dispatchers only need the flag. Which target and baseline best align with the decision?",
    options: [
      "Predict the job ID and compare against the most common destination.",
      "Predict exact duration and choose using only mean error, regardless of missed long jobs.",
      "Predict whether a dispatcher opened the job and compare against a duration threshold.",
      "Predict whether duration exceeds 45 minutes and compare with a simple alert rule at the same review workload."
    ],
    correct: 3,
    explanation: "A binary target matches the operational decision. Comparing with a simple alert rule at the same workload shows whether the model catches more long jobs."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "Your dataset has ten photos per factory component. The deployed model will score newly manufactured components. How should you divide train and test data?",
    options: [
      "Group by component and keep each component’s photos together in one split.",
      "Randomly divide photos after augmenting each image.",
      "Put nine photos of each component in training and the tenth in test.",
      "Stratify by defect label and ignore component IDs."
    ],
    correct: 0,
    explanation: "The unseen entity is the component. A group split keeps photos of the same component from appearing in both training and testing."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "A churn pipeline fills missing values and selects features using all rows before running cross-validation. How should you rerun the experiment?",
    options: [
      "Fit the preprocessing once on the validation folds and reuse it for all models.",
      "Fit preprocessing and the model on each fold’s training rows, then transform and score its validation rows.",
      "Fit the preprocessing once globally and change only the random seed for the folds.",
      "Fit separate preprocessing on the training and validation rows of each fold."
    ],
    correct: 1,
    explanation: "Keep validation rows out of learned preprocessing, including feature selection. Use each fold’s fitted transformations on that fold’s held-out rows."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "The positive class is a faulty part. Your classifier flags 40 parts, of which 30 are faulty. It misses 20 other faulty parts. Which metrics should you report?",
    options: [
      "Precision 60%, recall 75%.",
      "Precision 75%, recall 50%.",
      "Precision 75%, recall 60%.",
      "Precision 60%, recall 50%."
    ],
    correct: 2,
    explanation: "Thirty of 40 flags were correct. Thirty of all 50 faults were found."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "A team can review at most 25 alerts daily and wants to catch as many real failures as possible. Its current threshold produces 80 alerts daily. What should the team do with its validation data?",
    options: [
      "Choose a lower threshold to raise recall, then ignore the alert count.",
      "Use 0.5 for every classifier and report accuracy as the only outcome.",
      "Remove failures from the validation set until daily alert volume is acceptable.",
      "Compare thresholds or a daily top-25 policy and measure how many failures each catches within capacity."
    ],
    correct: 3,
    explanation: "The team must choose an operating policy that respects capacity. Validation allows comparison of feasible policies on both workload and failures caught."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "On representative validation data, a deep decision tree scores 99% in training and 73% in validation. A shallower tree scores 92% and 83%. What is the most defensible next step?",
    options: [
      "Ship the deep tree because it has the highest training score.",
      "Make the deep tree larger until its training accuracy reaches 100%.",
      "Use the shallower tree as a candidate and verify its advantage on appropriate held-out splits.",
      "Pick the depth by reporting the highest score from repeated runs on the final test set."
    ],
    correct: 2,
    explanation: "The shallower tree’s stronger validation performance and smaller gap suggest it generalizes better. Check that the improvement is stable and leave the final test for the selected candidate."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "On the same held-out deliveries, model A has MAE 9 and RMSE 25 minutes. Model B has MAE 10 and RMSE 12 minutes. Very late shipments are particularly costly. What would you inspect before choosing?",
    options: [
      "Compare the size and direction of large errors and score them against the cost of severe lateness.",
      "Choose A because its typical error is smaller and ignore the largest misses.",
      "Choose A because larger RMSE implies deliveries are ranked more accurately.",
      "Pick whichever model had the lowest training error."
    ],
    correct: 0,
    explanation: "The large difference between A’s MAE and RMSE suggests large errors are influential. Check where those errors occur and evaluate the operational loss, particularly underprediction."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "A valid held-out set shows that around half of the cases assigned a probability near 0.8 turn out positive. The model still ranks positives near the top. Which check addresses the mismatch?",
    options: [
      "Check only whether the ROC-AUC remains high.",
      "Move the classification threshold to 0.8 and assume the probabilities are accurate.",
      "Round predictions to 0 or 1 before checking how reliable they are.",
      "Plot predicted probabilities against observed frequencies and evaluate calibration."
    ],
    correct: 3,
    explanation: "Ranking and probability reliability measure different properties. In a calibrated model, cases scored near 0.8 should turn out positive about 80% of the time."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "You forecast next week’s demand. A random split gives excellent scores, while performance on the latest month is much weaker. Which evaluation design best reflects the task?",
    options: [
      "Backtest with training windows before validation windows, then test once on a later holdout.",
      "Randomly shuffle only the largest stores in the same dataset.",
      "Use the latest month to select features, then report it as an untouched test.",
      "Train on every date and report the error on last month’s training rows."
    ],
    correct: 0,
    explanation: "Backtesting preserves the time order and lets you evaluate across earlier periods. The later holdout estimates performance after decisions are fixed."
  },
  {
    topic: "Machine learning", lesson: "train-model",
    prompt: "A linear regression loss decreases steadily at learning rate 0.01, but oscillates and grows at 0.5 with the same initial parameters and data. What change would you test first?",
    options: [
      "Choose a larger learning rate so the model crosses the minimum sooner.",
      "Add more steps at 0.5 and compare only the final training prediction.",
      "Use a smaller learning rate and compare the loss curves under the same setup.",
      "Select the rate by repeatedly checking the final test score."
    ],
    correct: 2,
    explanation: "A large step can repeatedly overshoot a minimum. Holding the data and initialization fixed isolates the effect of lowering the learning rate."
  },
  {
    topic: "Machine learning", lesson: "ml-evaluation",
    prompt: "After a new signup flow launches, category frequencies and model scores shift. Outcome labels take two weeks to arrive. How should you investigate whether the model got worse?",
    options: [
      "Treat the score shift as a measured accuracy drop and retrain immediately.",
      "Check current data quality and score shifts, then compare labeled errors by cohort once outcomes arrive.",
      "Lower the threshold until positive predictions match last month’s volume.",
      "Stop logging recent inputs until you receive labels."
    ],
    correct: 1,
    explanation: "An input or output shift is an early signal. The eventual labeled outcomes establish whether error rates or calibration changed and where."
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
  },
  {
    "prompt": "A policy assistant cites the right page but gives the wrong refund deadline. Walk through how you’d locate the failure and test the fix.",
    "answer": "Check whether the current passage with the actual deadline reached the prompt. If it didn’t, inspect document versions, chunking, ranking, and context truncation. If it did, compare the claim with the cited passage and test the generator with known evidence. Add a similar question with insufficient evidence to exercise abstention."
  },
  {
    "prompt": "You own a fraud model and reviewers can investigate 50 alerts a day. Explain how you’d choose and evaluate a model before launch.",
    "answer": "Define the point of prediction and features available then. Split by time and keep the latest period for a final test. Compare a simple alert rule and candidate models at the same daily alert budget, measuring true frauds caught, missed fraud, and reviewer workload. Select the policy on validation data, then measure it on the final holdout."
  }
];
