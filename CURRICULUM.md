# AI Engineering Lab curriculum

The course starts with AI problem framing and ends with independently designing, evaluating, deploying and operating AI systems. Start at [the curriculum](ai-engineering-lab/curriculum/). The [existing learning lab](ai-engineering-lab/) remains available for its Python exercises, assessments and projects. The [coverage audit](CURRICULUM_AUDIT.md) records which materials can be reused and which lessons still need writing and review.

Each phase lists the prior knowledge it assumes. When a lesson lists another lesson number, that lesson is a prerequisite in addition to the phase entry knowledge. The numbers show teaching order. Published lessons and questions use stable IDs. Later phase entries describe planned learning and evidence of competence. Each substantial lesson includes full explanations, worked practice, justifiable implementation choices and scenario-based assessment, as specified in the [teaching guidelines](TEACHING_GUIDELINES.md).

## 1. Artificial Intelligence Fundamentals

**Entry knowledge.** Read a table, reason about simple counts and follow a process with inputs and outputs. The explanations and manual exercises assume no Python or machine learning knowledge. The Python exercises introduce the commands and code needed to complete them.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 1.1 [Introduction to Artificial Intelligence](ai-engineering-lab/curriculum/?lesson=ai-problem-framing) | Phase entry knowledge | Intelligence and AI, traditional software, explicit rules and search, machine learning, deep learning, generative AI, their relationships, narrow AI, AGI and theoretical superintelligence, historical developments, prediction, recommendation, classification, regression, ranking and generation, hybrid routing. |
| 1.2 [Types of Machine Learning](ai-engineering-lab/curriculum/?lesson=ai-learning-paradigms) | 1.1 | Supervised reference targets, unsupervised clustering, semi-supervised pseudo-labels, self-supervised targets from source data and reinforcement learning from actions and rewards. Compare advantages, limits and evidence requirements through manual demonstrations. |
| 1.3 [Machine Learning Lifecycle](ai-engineering-lab/curriculum/?lesson=ai-ml-lifecycle) | 1.1 and 1.2 | Define the routing problem, collect and clean records, prepare and select features, split by time and incident, fit transformations, avoid leakage, train, select and evaluate a candidate, diagnose fitting errors, then deploy, monitor and retrain. |
| 1.4 [Models, Parameters and Algorithms](ai-engineering-lab/curriculum/?lesson=ai-models-and-training) | 1.1–1.3 | Fitted models and training algorithms, parameters and hyperparameters, weights and biases, linear predictions and errors, loss and optimisation, gradient descent, learning rate and iterations, training and inference, manual fitting and library comparisons. |
| 1.5 [Limitations, Risks and Responsible AI](ai-engineering-lab/curriculum/?lesson=ai-evaluation-and-oversight) | 1.1–1.4 | Error costs, calibration, abstention, review capacity, uncertainty, hallucinations, evidence, bias and fairness, data quality and representativeness, explainability, interpretability, transparency, privacy, security and introductory prompt injection, distribution shifts, independent review, ownership and rollback. |

**Phase assessment.** Work through a 10- to 14-question assessment for each lesson and a 30-question cumulative assessment. The practical exercise uses Python and a self-review rubric to compare two thresholds and defend a rollout decision. The browser saves scored attempts and selects fresh variants for reassessment. See the [phase assessment](ai-engineering-lab/curriculum/?lesson=01-ai-fundamentals) and [Phase 1 coverage matrix](PHASE_01_COVERAGE.md).

## 2. Python for AI Engineering

**Entry knowledge.** Phase 1 problem framing and baseline reasoning. Use a local terminal and editor through guided setup in lesson 2.1. Library lessons describe installation and have small local fixtures so learners can rerun examples offline once dependencies are available.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 2.1 [Python Fundamentals and Execution Model](ai-engineering-lab/curriculum/?lesson=python-execution) | Phase entry knowledge | Shell and script, working directory and command-line arguments, interpreter and bytecode intuition, expressions, names and bindings, conditionals, loops, program output, reading a first traceback and saving a reproducible version. |
| 2.2 [Data Types and Data Structures](ai-engineering-lab/curriculum/?lesson=python-structures) | 2.1 | Numbers, strings, Boolean values, `None`, lists, tuples, dicts and sets, indexing and slicing, equality and identity, references and aliasing, mutability, shallow and deep copying, comprehensions, time and space complexity, frequency tables and set membership. |
| 2.3 [Functions, Modules and Packages](ai-engineering-lab/curriculum/?lesson=python-functions) | 2.2 | Arguments and return values, default argument evaluation, scope, pure functions and side effects, closures, decorators, iterables, iterators, generators, lazy pipelines, imports, package structure and testable boundaries. |
| 2.4 [Object-Oriented Programming](ai-engineering-lab/curriculum/?lesson=python-objects) | 2.3 | State and behaviour, classes and instances, initialisation, data classes, interfaces and abstraction, inheritance, polymorphism, composition, dependency injection and testing substitutions. |
| 2.5 [Error Handling and Debugging](ai-engineering-lab/curriculum/?lesson=python-debugging) | 2.3 and 2.4 | Syntax and runtime problems, exception types, `try` and `finally`, resource ownership, debugger and tracebacks, logging and assertions, boundary cases, unit tests and systematic reproduction. |
| 2.6 [Files, JSON and CSV](ai-engineering-lab/curriculum/?lesson=python-files) | 2.2, 2.3 and 2.5 | Text and bytes, character encoding, paths, context managers, streaming records, JSON and CSV parsing, schema-like validation, atomic writes and malformed record policies. |
| 2.7 [Virtual Environments and Dependency Management](ai-engineering-lab/curriculum/?lesson=python-environments) | 2.1 and 2.3 | Interpreter selection, `venv`, dependency resolution, package metadata, version constraints, pinned environments, lock files, import diagnosis and repeatable offline setup. |
| 2.8 [NumPy](ai-engineering-lab/curriculum/?lesson=python-numpy) | 2.2, 2.3 and 2.7 | Manual list arithmetic, arrays, shape, axes and dtype, indexing, views versus copies, broadcasting, reductions, memory cost and timing under equivalent workloads. Formal linear algebra follows in phase 4. |
| 2.9 [Pandas](ai-engineering-lab/curriculum/?lesson=python-pandas) | 2.6 and 2.8 | Frames, series and indices, missing data, type conversion, filtering, grouped aggregation, joins and row multiplication, index alignment and reproducible validation. |
| 2.10 [Matplotlib](ai-engineering-lab/curriculum/?lesson=python-plots) | 2.8 and 2.9 | Figures, axes, labels and units, line plots, histograms and scatterplots, scale and bin choices, diagnosing misleading plots and exporting reproducible figures. |
| 2.11 [APIs and Asynchronous Programming](ai-engineering-lab/curriculum/?lesson=python-async) | 2.3, 2.5 and 2.6 | HTTP request and response contracts, status and timeouts, pagination, idempotency, coroutines, tasks and `await`, sequential versus concurrent execution, cancellation, bounded concurrency and a scripted dependency. |
| 2.12 [Practical Python Engineering Project](ai-engineering-lab/curriculum/?lesson=python-report-project) | 2.1–2.11 | Build a support-ticket reporting CLI, validate JSON and CSV, stream input where useful, aggregate and plot data, mock a paginated API, test invalid inputs, document and rebuild the environment. |

**Phase assessment.** Trace references, generators and asynchronous requests. Diagnose a corrupt or duplicated input. Implement and verify a bounded ingestion and reporting step. Explain one performance trade-off using measurements and an input-size argument. Each lesson has ten questions. The [60-question cumulative assessment and practical](ai-engineering-lab/curriculum/?lesson=02-python) use the [Phase 2 coverage matrix](PHASE_02_COVERAGE.md).

## 3. Data Engineering Fundamentals

**Entry knowledge.** Python files, exceptions, tests, Pandas and HTTP in 2.5–2.11.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 3.1 [Data Contracts and Representations](ai-engineering-lab/curriculum/?lesson=data-contracts) | Phase entry knowledge | Record grain, identifiers, null semantics, types, schemas and evolution, JSON, CSV and Parquet, provenance and field availability. |
| 3.2 [Relational Databases and SQL](ai-engineering-lab/curriculum/?lesson=data-sql) | 3.1 | Keys and cardinality, joins and nulls, grouping and window functions, row multiplication, parameter binding, transactions, indexes and query plans. |
| 3.3 [Ingestion and Incremental Processing](ai-engineering-lab/curriculum/?lesson=data-ingestion) | 3.1 and 3.2 | Batch and stream concepts, paginated extraction, checkpoints, retries, replay, event time, late arrivals, incremental watermarks, deduplication and idempotent writes. |
| 3.4 [Data Quality, Lineage and Privacy](ai-engineering-lab/curriculum/?lesson=data-quality) | 3.1 and 3.3 | Data profiling, missingness, schema checks, quarantine, versioned datasets, lineage, point-in-time correctness, leakage, retention and access scope. |
| 3.5 [Feature and Dataset Pipeline](ai-engineering-lab/curriculum/?lesson=data-pipeline) | 3.2–3.4 | Manual transformations, Pandas and SQL equivalents, deterministic splits and manifests, validation gates, reproducible jobs, fixture-based verification and interpreting failed quality checks. |

**Phase assessment.** Build a reproducible pipeline from changing support data. Reconcile join totals and prove replay safety and point-in-time correctness using a small fixture. Each lesson has ten questions. The [25-question cumulative assessment and practical](ai-engineering-lab/curriculum/?lesson=03-data-engineering) use the [Phase 3 coverage matrix](PHASE_03_COVERAGE.md).

## 4. Mathematics and Statistics for AI

**Entry knowledge.** Arithmetic, Python functions, NumPy arrays, plots and validated data tables from phases 2 and 3.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 4.1 Algebra, Functions and Numerical Scale | Phase entry knowledge | Variables, order of operations, signed arithmetic, rearranging equations, fractions, powers, square roots, multiplying roots, exponentials, logarithms, graphs and units. |
| 4.2 Vectors, Dot Products and Magnitudes | 4.1 | Coordinates and dimensions, vector addition and scaling, signed coordinate products, dot product, Euclidean norm, length and direction, the zero vector and geometric intuition. |
| 4.3 Normalisation and Vector Similarity | 4.1 and 4.2 | Unit vectors, cosine numerator and denominator by hand, root multiplication and division, sign and interpretation, Euclidean distance and dot-product comparisons, manual Python and NumPy/scikit-learn equivalence, ranking for semantic search and RAG. The [Vector Similarity review lesson](ai-engineering-lab/lesson-review/) previews this unit. |
| 4.4 Matrices, Tensors and Linear Transformations | 4.2 | Shapes and axes, matrix-vector multiplication, matrix-matrix multiplication by rows and columns, transpose, batching, identity, simple transformations and NumPy shape diagnostics. |
| 4.5 Probability and Conditional Reasoning | 4.1 | Sample spaces, event complements, counts and frequencies, independence, conditional probability, Bayes’ rule, base rates, expectation and small simulations. |
| 4.6 Descriptive Statistics and Distributions | 4.1 and 4.5 | Mean, median, quantiles, variance, standard deviation, covariance, correlation, outliers, Bernoulli, binomial and normal distributions, estimation and plotting. |
| 4.7 Sampling, Uncertainty and Experiments | 4.5 and 4.6 | Populations and samples, selection bias, sampling variability, confidence intervals, bootstrap intuition, paired comparisons, experiment units and practical versus statistical significance. |
| 4.8 Derivatives, Gradients and Optimisation | 4.1, 4.2 and 4.4 | Slope and limits by intuition, derivative rules, partial derivatives, gradients and chain rule, loss functions, gradient descent by hand, learning rates, finite differences and convergence diagnostics. |

**Phase assessment.** Compute and interpret a similarity, multiply matrices with stated shapes, explain a base-rate error, compare two sampled outcomes and execute a gradient update. Implement calculations in plain Python and test them against a library on known inputs.

## 5. Machine Learning

**Entry knowledge.** Phase 1 learning paradigms, phase 3 leakage and datasets, phase 4 probability, statistics, linear algebra and optimisation.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 5.1 The ML Lifecycle and Learning Setups | Phase entry knowledge | Problem framing, baselines, features, labels, parameters and hyperparameters, supervised, unsupervised, semi-supervised, self-supervised and reinforcement learning, deployment distribution and split design. |
| 5.2 Feature Engineering and Data Leakage | 5.1 and 3.5 | Imputation, categoricals, scaling, feature availability, group and time splits, data leakage, train-only fitting, composition with scikit-learn pipelines and reproducible validation. |
| 5.3 Linear Regression | 5.1, 5.2 and 4.8 | Weights, intercepts, prediction, residuals, MSE and MAE, least squares, gradient descent, residual analysis, manual gradients and scikit-learn regression. |
| 5.4 Logistic Regression and Classification | 5.3, 4.1 and 4.5 | Logits, odds, sigmoid, decision boundaries, binary cross-entropy, thresholds and multiclass intuition, manual classification and scikit-learn. |
| 5.5 Nearest Neighbours and Naive Bayes | 5.2, 4.3 and 4.5 | Distances, scaling, neighbour voting, efficient intuition, Bayes’ rule, conditional independence, smoothing, a by-hand classification and library comparison. |
| 5.6 Decision Trees and Random Forests | 5.2, 5.4 and 4.6 | Impurity, split selection, tree traversal, depth and overfitting, bagging, bootstrap samples, random feature subsets, feature importance limitations and library verification. |
| 5.7 Support Vector Machines | 5.2, 5.4 and 4.2 | Hyperplanes, margins, support vectors, slack, regularisation, kernel intuition, scaling and comparing linear and kernel models. |
| 5.8 Clustering and Dimensionality Reduction | 5.2, 4.3 and 4.4 | K-means assignments and centroid updates, initialisation, inertia, cluster interpretation, density-based comparison, PCA and explained variance. Compare manual and library behaviour. |
| 5.9 Evaluation, Regularisation and Tuning | 5.3–5.8 and 4.7 | Confusion matrix, precision, recall, F1, PR and ROC, threshold choice, regression errors, calibration, per-class slices, L1 and L2 regularisation, cross-validation, hyperparameter search and error analysis. |

**Phase assessment.** Recommend and implement a model for an imbalanced routing dataset. Compare with a baseline, diagnose suspicious validation scores, select a threshold and defend an operating decision with held-out slice metrics.

## 6. Deep Learning and Neural Networks

**Entry knowledge.** Python and NumPy, matrices and gradients in phase 4, regression, classification and evaluation in phase 5.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 6.1 Tensors, Neurons and Activations | Phase entry knowledge | Data and parameter shapes, weighted sums, bias, perceptron limits, sigmoid, tanh and ReLU, a by-hand neuron and equivalent PyTorch tensor operations. |
| 6.2 Forward Propagation and Loss | 6.1 | Dense layers, hidden representations, matrix shape tracing, logits, softmax, cross-entropy, numerical stability and a complete forward pass. |
| 6.3 Backpropagation and Optimisation | 6.2 and 4.8 | Computational graphs, chain rule, gradients by hand, finite differences, automatic differentiation, batches, SGD, momentum and Adam. |
| 6.4 Train, Regularise and Debug a Network | 6.3 and 5.9 | XOR and a small dataset, datasets and loaders, training and evaluation mode, regularisation, weight decay, dropout, early stopping, learning curves and overfitting a tiny batch. |
| 6.5 Convolutional Neural Networks | 6.1–6.4 | Kernels, channels, stride, padding, receptive fields, pooling, parameter counts, a manual convolution and a PyTorch image model. |
| 6.6 Recurrent Networks and LSTMs | 6.1–6.4 | Sequences, hidden state, unrolling, backpropagation through time, vanishing gradients, LSTM gates and a small time-series or text task. |
| 6.7 Attention and Transformer Architecture Preview | 6.2, 6.3 and 6.6 | Recurrence limits, parallel token representations, attention as weighted mixing, residual paths, normalisation and why architecture choices affect memory and parallelism. Full calculations are in phase 9. |

**Phase assessment.** Trace a network forward and backward, diagnose a shape or training bug, compare architecture choices and demonstrate a tested from-scratch implementation plus a comparable PyTorch implementation.

## 7. Natural Language Processing

**Entry knowledge.** Files and strings from phase 2, evaluation from phase 5, and sequence representations from phase 6.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 7.1 Text Data and Preprocessing | Phase entry knowledge | Unicode and encodings, normalisation, whitespace and punctuation, case, language and domain variation, token and span boundaries, annotation, sampling and split leakage. |
| 7.2 Count-Based Text Representations | 7.1 and 4.1 | Vocabularies, n-grams, sparse vectors, bag-of-words, TF-IDF calculation, out-of-vocabulary cases, manually counted features and scikit-learn equivalents. |
| 7.3 Text Classification and Similarity | 7.2 and 5.5 | Naive Bayes text baseline, classifier pipelines, imbalanced intents, lexical similarity, failure slices and comparison with learned representations. |
| 7.4 Sequence Labelling and Extraction | 7.1, 7.3 and 6.6 | Tagging, named entities, spans, token alignment, ambiguity and errors across tokenisation, label prediction and aggregation. |
| 7.5 Multilingual NLP Evaluation | 7.3 and 7.4 | Accuracy versus span metrics, micro and macro aggregation, language and domain slices, annotation agreement and representative test cases. |

**Phase assessment.** Build a local text baseline and audit its errors across languages and formatting changes. Explain when a sequence task needs a different representation or metric.

## 8. Generative AI

**Entry knowledge.** Probability distributions and neural networks from phases 4 and 6, text representations from phase 7.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 8.1 Generative Modelling and Use-Case Fit | Phase entry knowledge | Discriminative versus generative objectives, distributions and samples, conditional generation, likelihood intuition, text, image and audio outputs, acceptable error and baseline choice. |
| 8.2 Autoregressive Models and Sampling | 8.1 and 4.5 | Conditional next-step probabilities, sequence factorisation, sampling with a local random generator, greedy decoding, diversity and repeated evaluation. |
| 8.3 Latent Variables and Autoencoders | 8.1 and 6.2 | Encoder and decoder roles, compression, reconstruction, latent space, interpolation, variational intuition and a small synthetic experiment. |
| 8.4 Diffusion and Other Generative Families | 8.1 and 8.3 | Noise schedules and iterative denoising intuition, conditioning, adversarial training intuition, inference costs, controllability and failure patterns. |
| 8.5 Evaluating Generated Outputs | 8.2–8.4 and 5.9 | Fidelity, diversity, factuality, provenance, human scoring, bias and coverage, sampled variance, ownership and product safeguards. |

**Phase assessment.** Implement a small generator, interpret likelihood and samples, and compare the quality and operational costs of candidate approaches for a specified product task.

## 9. Large Language Models

**Entry knowledge.** Matrix operations, probability and optimisation from phase 4, neural network computation in phase 6, NLP representations in phase 7 and generative models in phase 8.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 9.1 Foundation Models and LLM Fundamentals | Phase entry knowledge | Foundation model scope, language modelling, transfer and adaptation, parameters and hyperparameters, open-weight and proprietary models, licence and serving considerations, inference and product boundaries. |
| 9.2 Tokenisation, Token IDs and Vocabulary | 9.1 and 7.1 | Text-to-ID mapping, vocabulary, special tokens, BPE merges, WordPiece comparisons, Unigram segmentation, multilingual and byte cases, manual tokenisation and library checks. |
| 9.3 Embeddings and Positional Information | 9.2 and 4.4 | ID lookup, learned embedding matrices, positions and sequence order, absolute and relative position, sinusoidal and rotary intuition, matrix shapes and comparisons. |
| 9.4 Query, Key and Value in Self-Attention | 9.3, 4.4 and 6.2 | Attention and self-attention, projections, scaled dot-product attention, score scaling, row-wise softmax, weighted value sums, manual matrix arithmetic and an interactive weight trace. |
| 9.5 Multi-Head Attention and Causal Masking | 9.4 | Parallel heads, reshaping and concatenation, output projection, causal versus padding masks, masked softmax and interactive inspection of allowed positions. |
| 9.6 Transformer Blocks and Model Families | 9.5 and 6.7 | Residual paths, normalisation, feed-forward blocks, encoder-only, decoder-only and encoder-decoder models, cross-attention and task fit. |
| 9.7 Pre-Training and Self-Supervised Learning | 9.2, 9.6 and 6.3 | Next-token and masked objectives, target shifting, softmax and cross-entropy by hand, training gradients, data selection, token and parameter budgets, contamination and held-out evaluation. |
| 9.8 Logits, Autoregressive Generation and Decoding | 9.5 and 9.7 | Logits and probabilities, generation loop, stop criteria, greedy and beam search where relevant, temperature, Top-K and Top-P, repeatability, masked or constrained decoding and a sampling demonstration. |
| 9.9 Context Budgets, Prefill and KV Caching | 9.2, 9.5 and 9.8 | Prompt and output token budgets, prefill versus decoding, per-step cache reuse, cache shapes and memory, time to first token versus output rate, batching and truncation. |
| 9.10 Quantisation, Model Memory and Mixture of Experts | 9.6 and 9.9 | Parameter memory by bytes per weight, metadata and activation overhead, quantisation and error, expert routing, active versus total parameters, throughput and serving measurements. |
| 9.11 Multimodal Models and Model Limitations | 9.1 and 9.6–9.10 | Modal representations and fusion, visual and text token budgets, hallucinations and calibration limits, evidence and abstention, capability tests, refusal, incomplete output and provider failure. |

**Phase assessment.** Compute part of a token and attention trace, diagnose a mask error, compare two decoders on the same logits, budget context and serving memory and justify an application model choice using measured behaviour.

## 10. Prompt Engineering

**Entry knowledge.** API response handling in 2.11, uncertainty and abstention in 1.3, model inputs, generation and context in phase 9.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 10.1 Effective Prompts and Instruction Hierarchy | Phase entry knowledge | Task, context, constraints, examples and output contract, system, developer, user, assistant and tool messages, priority, trusted application policy and provider-specific conventions. |
| 10.2 Zero-Shot, One-Shot and Few-Shot Prompting | 10.1 and 9.1 | In-context learning, example selection and order, ambiguity cases, role-based prompting, generalisation, template fields and variable validation. |
| 10.3 Decomposition, Chaining and Reasoning Techniques | 10.1, 10.2 and 9.8 | Task decomposition, state across prompt chains, explicit intermediate artifacts, chain-of-thought prompting as a concept, self-consistency across samples, Tree of Thoughts as search over candidate steps, resource and evaluation trade-offs. |
| 10.4 Structured Outputs and Validation | 10.1 and 2.6 | Schemas, enums, null and extra fields, constrained decoding, domain and permission checks, schema versions, bounded repair and fallback behaviour. |
| 10.5 Defending Prompts Against Untrusted Inputs | 10.1 and 10.4 | Distinguish direct and indirect prompt injection and jailbreak attempts, identify trust boundaries, recognise malicious instructions in retrieved or tool-provided data, restrict permissions, use harmless fixed fixtures to verify containment and failure handling. |
| 10.6 Prompt Optimisation, Versioning and Evaluation | 10.2–10.5 and 4.7 | Golden datasets, controlled changes, prompt and model versioning, token and latency budgets, quality and regression evaluation, paired comparisons, rollout gates and reproducible traces. |

**Phase assessment.** Improve an extraction prompt using representative examples. Diagnose format, semantic and policy failures, compare response quality to a pinned baseline and propose an output gate with tests.

## 11. Embeddings and Vector Databases

**Entry knowledge.** Vector metrics from phase 4, language representations from phases 7 and 9, and data contracts from phase 3.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 11.1 Embedding Model Selection and Evaluation | Phase entry knowledge | Embedding space, dimensions, query and document encoders, version and preprocessing contracts, multilingual and domain evaluation, model fit, throughput and batch size. |
| 11.2 Similarity, Filtering and Exact Search | 11.1 and 4.3 | Cosine, Euclidean and dot-product ranking, normalisation assumptions, metadata restrictions, exact baselines, top-k and tie handling, unit tests for zero vectors and incompatible spaces. |
| 11.3 Approximate Nearest-Neighbour Indexes | 11.2 | Candidate recall, HNSW layers and graph traversal, IVF partitions and probes, memory, build time, update costs, latency-recall curves and parameter experiments. |
| 11.4 Practical Vector Database Integration | 11.1–11.3 and 3.3 | Create and query a local collection, insert or replace vectors with metadata, apply filters, diagnose missing or stale records, measure recall against exact search, perform an index and model migration. |

**Phase assessment.** Implement and benchmark exact and approximate search using matching filters. Explain a rank reversal and design a compatible model/index migration with measurable rollback criteria.

## 12. Retrieval-Augmented Generation

**Entry knowledge.** Data pipelines in phase 3, context budgets in phase 9, prompt contracts and validation in phase 10, vector search in phase 11.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 12.1 Grounding and RAG Architecture | Phase entry knowledge | What retrieval can supply, document access and provenance, indexing and query paths, answerability, bounded response contracts, abstention and baselines. |
| 12.2 Parsing, Chunking and Index Freshness | 12.1 and 3.3 | Layout-aware extraction, chunk size and overlap, stable IDs, revision metadata, access filtering, incremental indexing, deletion and freshness tests. |
| 12.3 Query Rewriting and Hybrid Retrieval | 12.2 and 11.2 | Query rewriting, lexical scoring and BM25 intuition, dense retrieval, rank fusion, exact identifiers, filters, query intent, multi-query variants and controlled evaluation. |
| 12.4 Reranking and Context Packing | 12.3 and 9.9 | Candidate budget, reranker score, deduplication, diversity, token budgeting, ordering, metadata and measurable loss between retrieval and prompt assembly. |
| 12.5 Evidence-Aware Generation and Citation Checks | 12.4 and 10.4 | Evidence contracts, claim and source attribution, conflicting revisions, missing evidence and refusal, citation validation and evaluating unsupported answers. |
| 12.6 Diagnosing Retrieval and Generation | 12.2–12.5 and 5.9 | Recall@k and ranking metrics, matched query sets, oracle context, separating corpus, retrieval, packing and generation failures, quality, cost and latency trade-offs. |

**Phase assessment.** Build a local policy assistant, demonstrate grounded answers and abstentions, and explain a failure at the earliest stage supported by its trace and retrieval metrics.

## 13. Fine-tuning and Model Adaptation

**Entry knowledge.** Neural-network training from phase 6, LLM training and inference from phase 9, prompting and RAG baselines from phases 10–12.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 13.1 Transfer Learning and Adaptation Decisions | Phase entry knowledge | Reusing representations, frozen versus updated layers, prompting, retrieval and adaptation baselines, distribution shifts, transfer trade-offs and catastrophic forgetting. |
| 13.2 Preparing Supervised Fine-Tuning Data | 13.1 and 3.4 | Chat templates, labels and target masks, consent and redaction, deduplication, data quality, train and test splits, coverage by slice and dataset documentation. |
| 13.3 Supervised Fine-Tuning in Practice | 13.2 and 9.7 | Tokenisation and collation, target masking, optimisation, held-out checks, reproducible training configuration, local tiny model and a Hugging Face implementation. |
| 13.4 Parameter-Efficient Fine-Tuning with LoRA | 13.3 and 4.4 | Low-rank updates, rank, scaling, target modules, manual update and gradient reasoning, PEFT configuration, adapter compatibility and merging. |
| 13.5 Preference Data, RLHF and DPO | 13.2, 13.3 and 4.5 | Pairwise preferences, reward model intuition, reinforcement learning from human feedback, DPO objective intuition, preference noise, reward hacking and decision criteria. |
| 13.6 Adapter Evaluation, Regressions and Release | 13.3–13.5 and 5.9 | Matched baseline comparison, general capability and forgetting checks, safety regressions, resource measurements, versioning, reproducible artifacts, promotion criteria and rollback. |

**Phase assessment.** Audit a training dataset, train and reproduce a small adapter, and decide whether to release it using held-out task performance, costs and regression evidence.

## 14. AI Agents and Tool Calling

**Entry knowledge.** API and dependency contracts in phase 2, transactions and data in phase 3, model inference in phase 9, structured outputs and trust boundaries in phase 10, retrieval in phase 12.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 14.1 Tools and Deterministic Workflows | Phase entry knowledge | Tool contracts, typed arguments, proposals versus execution, call IDs, result handling, failure types, stop conditions and mocked tool tests. |
| 14.2 Agent State, Memory and Planning | 14.1 and 3.4 | Workflow state, short-term context and retrieved memory, retention, provenance, plan and execute, bounded ReAct-style observation and action, step limits and trace diagnosis. |
| 14.3 Model Context Protocol and Integration | 14.1 and 14.2 | Client and server roles, resources, prompts and tools, discovery, schemas, scoped credentials, consent and testing a local read-only integration. |
| 14.4 Authorisation and Human-in-the-Loop Systems | 14.1–14.3 and 10.5 | Validate principal, scope, exact inputs and expiry, budgets, approval UX, atomic consumption and idempotency, safe defaults, operator escalation and zero-effect denials. |
| 14.5 Multi-Agent Architectures and Recovery | 14.2 and 14.4 | Handoffs, supervisor patterns, shared state, permission isolation, deadlines, partial failures, retry and compensation, workflow baselines and evidence that coordination pays off. |

**Phase assessment.** Extend a bounded local workflow with a scoped operation, human approval and durable receipts. Test a denied action, safe replay and interrupted run. Diagnose a failure from redacted traces.

## 15. AI Evaluation, Safety and Testing

**Entry knowledge.** Experiment design in phase 4, supervised evaluation in phase 5, prompts, RAG, adaptation and agent boundaries in phases 10–14.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 15.1 Evaluation Design and Representative Datasets | Phase entry knowledge | Task success and product impact, golden data, representative slices, baseline and candidate testing, confidence intervals, cost per successful request and release thresholds. |
| 15.2 Language and Generation Metrics | 15.1, 7.5 and 9.7 | BLEU and n-gram precision, ROUGE and recall, perplexity from cross-entropy, tokeniser dependence, reference limits, exact and semantic criteria. |
| 15.3 Judge Calibration and Human Review | 15.1 and 15.2 | Rubrics, human agreement, blind paired review, judge order bias and calibration, false pass and false fail rates, adjudication and uncertainty. |
| 15.4 Safety and Adversarial Resilience Testing | 15.1, 10.5 and 14.4 | Threat models, privacy and data exposure, misuse and harmful outputs, access invariants, defensive fixtures, refusal versus overblocking, test isolation, triage and remediation evidence. |
| 15.5 Testing Components and Whole Systems | 15.1–15.4 and 12.6 | Unit, contract, integration and end-to-end tests, deterministic fixtures, stochastic repetitions, failure injection for dependency faults, ordering and deadline tests, regression ownership. |
| 15.6 Online Evaluation and Incident Feedback | 15.1, 15.3 and 15.5 | Shadow and canary measurements, online experiment design, guardrails, sampled human review, feedback bias, incident replay and updating test datasets. |

**Phase assessment.** Construct and run an evaluation suite with hand-checked metrics, a calibrated reviewer rubric and defensive tests. Explain a release decision with individual regressions and measurement uncertainty.

## 16. AI Deployment, MLOps and LLMOps

**Entry knowledge.** Python packaging, APIs and testable services from phase 2, data lineage from phase 3, LLM inference from phase 9 and release evaluation from phase 15.

| Lesson | Prerequisites | Subtopics |
| --- | --- | --- |
| 16.1 Docker, Serving and Inference Optimisation | Phase entry knowledge | Container images, repeatable dependencies, serving contracts and health checks, model and provider choices, caching, batching, quantisation, memory and latency benchmarks. |
| 16.2 CI, CD and Continuous Training | 16.1, 3.4 and 13.6 | Continuous integration, delivery or deployment, continuous training triggers, pinned environment and dataset manifests, model registry, reproducibility and staged promotion gates. |
| 16.3 Reliability, Budgets and Observability | 16.1 and 14.5 | Deadlines, bounded retries, cancellation and backpressure, SLOs, latency percentiles, token and cost budgets, useful redacted traces and failure-mode tests. |
| 16.4 Monitoring, Drift and Canary Decisions | 16.2, 16.3 and 15.6 | Data and concept drift, output and service metrics, alert thresholds, sliced health checks, shadow and canary comparisons, escalation and rollback. |
| 16.5 Operating a Reproducible Release | 16.1–16.4 | Build and verify a release bundle, deploy locally, run a canary rehearsal, restore a known version, reproduce an incident and turn findings into regression coverage. |

**Phase assessment.** Ship a reproducible service bundle, compare release telemetry, decide whether to promote or roll back, and demonstrate the chosen action using a local runbook.

## 17. Real-world AI Engineering Projects

**Entry knowledge.** All prior phases. The first four project checkpoints can be started earlier once their listed prerequisites are satisfied. Complete the capstone after all four checkpoints and the deployment phase.

| Project lesson | Prerequisites | Subtopics and evidence |
| --- | --- | --- |
| 17.1 Data Pipeline and Calibrated Classifier | Phases 1–5 | A validated support pipeline, train-serving feature contract, leakage-free splits, baseline comparison, calibrated operating threshold, subgroup analysis and reproducible tests. |
| 17.2 Evaluated Document Search | Phases 3, 4, 7 and 11 | Versioned corpus and embedding model, lexical and dense baselines, recall-latency comparison, filters, grounded explanation of ranking failures and index migration plan. |
| 17.3 Grounded Document Assistant | 17.2 and phases 9, 10, 12 and 15 | Evidence contract, retrieval and packing traces, citation validation, adversarial resilience, abstention, evaluation slices and a release comparison. |
| 17.4 Bounded Tool Workflow | 17.3 and phase 14 | Tool schemas, human review, tracked permission and approval evidence, durable state, invalid-input and recovery tests and a trace-driven design review. |
| 17.5 Production Capstone | 17.1–17.4 and phases 13, 15 and 16 | Extend the verified task agent with search and evidence, assess the need for adaptation, package and release the pinned bundle, run a canary and incident exercise, verify rollback and defend the design with measurements. |

**Cumulative examination.** Complete fresh calculations, code interpretation, debugging, engineering decisions and practical work across the curriculum. Review the submitted build against its acceptance, evidence, safety and operating criteria. Require measurable coverage across prerequisite concepts and retain the evidence for later reassessment.
