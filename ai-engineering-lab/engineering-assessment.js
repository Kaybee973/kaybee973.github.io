(() => {
  "use strict";

  function question(topic, lesson, prompt, options, correct, explanation) {
    return { topic, lesson, prompt, options, correct, explanation };
  }

  const rag = "RAG";
  const fine = "Fine-tuning";
  const evalTopic = "LLM evaluation";
  const ops = "MLOps";

  window.ENGINEERING_PRACTICE = [
    question(rag, "rag-indexing", "Two passages have different scores from lexical and dense search. What does RRF use to combine the lists?",
      ["Their one-based ranks in each list", "Their raw scores averaged together", "Their word counts and document ages"], 0,
      "RRF adds reciprocal contributions based on rank position, so the input scores can use different scales."),
    question(rag, "rag-indexing", "You retrieve two of four gold passages in the top five, and the first gold passage is at position three. What are Recall@5 and reciprocal rank?",
      ["40% and 1/5", "50% and 1/3", "50% and 1/2"], 1,
      "Recall divides retrieved gold passages by all gold passages. Reciprocal rank uses the first relevant position."),
    question(rag, "rag-indexing", "After moving to approximate vector search, some exact nearest neighbors disappear. What is the right diagnostic?",
      ["Increase the model temperature", "Raise the number of answer citations", "Compare approximate and exact results at the same depth on a query sample"], 2,
      "Exact search provides a baseline for how many relevant or nearest candidates the approximate index misses."),
    question(rag, "rag-indexing", "A new embedding model returns vectors with the same number of dimensions. What must ship with it?",
      ["A corpus index produced in the matching embedding space", "The previous index with a new file name", "Only a new generator output length"], 0,
      "Vector dimensions alone do not guarantee compatibility. Re-embed and switch the paired query model and index."),
    question(rag, "rag-grounding", "A candidate sees the correct gold passages when provided directly and answers correctly. Normal retrieval also finds them, yet the final prompt omits them. Where is the first useful fix?",
      ["Collect preference labels", "Adjust reranking or context packing and replay the case", "Accept the answer as grounded if it includes a citation"], 1,
      "The passage exists before generation and is lost in the evidence pipeline. Inspect reranking and the assembled context."),
    question(rag, "rag-grounding", "Across three checkable claims, two have supporting citations. The answer contains four claim–citation links and three are supported. What are claim coverage and citation precision?",
      ["3/4 and 2/3", "3/3 and 4/4", "2/3 and 3/4"], 2,
      "Coverage counts supported claims. Precision counts supported links among the produced claim–citation links."),
    question(rag, "rag-grounding", "An index holds a private retention policy. Which control should stop its text from entering a public answer?",
      ["A low temperature", "A prompt politely asking the model to ignore it", "Trusted scope filtering and a check on the final packed context"], 2,
      "Enforce data access before exposing evidence to generation, then validate that the assembled context respects that scope."),
    question(fine, "fine-tuning-data", "Your assistant gives old support hours even though the hours change weekly. What is the best first improvement?",
      ["Retrieve current authorized hours and cite the source", "Train on a copy of last week's hours", "Expand the adapter rank"], 0,
      "Mutable facts belong in maintained sources. Fine-tuning is better suited to persistent response behaviors."),
    question(fine, "fine-tuning-data", "The same FAQ is paraphrased into 50 rows. Which split prevents the most obvious leakage?",
      ["Split individual rows randomly", "Assign the original FAQ and all its variations to one split", "Put the shortest response into test"], 1,
      "Group-related rows together before augmentation so the test does not see reworded training examples."),
    question(fine, "fine-tuning-data", "A tokenized example exceeds the training length and the assistant response is cut off. What should you verify?",
      ["The example receives a higher loss weight automatically", "The architecture generates the missing label for training", "That meaningful target tokens survive truncation and masking"], 2,
      "A supervised example with no retained assistant target cannot teach the expected response."),
    question(fine, "fine-tuning-data", "Training loss falls while validation metrics deteriorate. The final test is untouched. What next?",
      ["Compare earlier checkpoints and adjust using validation", "Select a checkpoint by repeatedly scoring the test", "Remove difficult cases from validation"], 0,
      "Validation guides checkpoint selection and diagnosis. Preserve the final test for the chosen model."),
    question(fine, "fine-tuning-data", "You can reliably choose the more helpful of two responses to a prompt. Which dataset format fits that signal?",
      ["A list of input embeddings only", "Prompt, chosen response, and rejected response", "The user prompt with no outcome"], 1,
      "Pairwise preference methods can learn using a chosen and a rejected response for each prompt."),
    question(fine, "fine-tuning-lora", "A 3,072 × 1,024 layer uses rank-4 LoRA. How many trainable weights do the two factors add?",
      ["4,096", "12,288", "16,384"], 2,
      "There are 4 × (3,072 + 1,024) weights in the factors."),
    question(fine, "fine-tuning-lora", "Which invariant would you test in a newly initialized LoRA implementation?",
      ["The zero update reproduces the base output", "The base weights start from random values again", "The adapter immediately beats the base on every task"], 0,
      "Initializing one factor at zero preserves the base output at step zero."),
    question(fine, "fine-tuning-lora", "A tuned candidate improves routing F1 without reducing loss on a preservation benchmark, but now guesses on ambiguous cases. What should govern release?",
      ["The routing F1 headline alone", "The ambiguous-case gate, supported by a matched per-slice comparison", "The rank of the adapter"], 1,
      "A targeted improvement is insufficient if the candidate fails a required preservation or abstention behavior."),
    question(fine, "fine-tuning-lora", "Which artifact set best reproduces a fine-tuned model's serving behavior?",
      ["Just the adapter file", "Just the data source and learning rate", "Base revision, adapter, tokenizer, chat template, and inference configuration"], 2,
      "The adapter depends on its base and the exact serving representation and settings."),
    question(evalTopic, "llm-evaluation", "A candidate fixes six cases, regresses two, and leaves 32 unchanged. What is the paired pass-rate change?",
      ["+10 percentage points", "+15 percentage points", "+20 percentage points"], 0,
      "Subtract regressions from fixes and divide by all 40 paired cases. The result is (6 − 2)/40."),
    question(evalTopic, "llm-evaluation", "An automated grader passes 4 of 16 human-failed grounding cases. What does that show?",
      ["Its false-pass rate on this set is 75%", "Its false-pass rate on this set is 25%", "The retriever Recall@16 is 25%"], 1,
      "False-pass rate uses the human-negative count as the denominator."),
    question(evalTopic, "llm-evaluation", "A summary evaluator needs to check factual support and required coverage. How should the rubric work?",
      ["Use output length as the only score", "Only test if the answer is valid JSON", "Grade factual support and coverage separately against observable criteria"], 2,
      "Separate scoring dimensions show whether a summary invented information or omitted required content."),
    question(evalTopic, "llm-evaluation", "Twenty measured request latencies in increasing order end with 140, 160, and 400 ms. What is nearest-rank p95?",
      ["160 ms", "400 ms", "140 ms"], 0,
      "Nearest-rank p95 uses position ceiling(0.95 × 20) = 19, the second-highest observed value."),
    question(evalTopic, "llm-evaluation", "Baseline and candidate outputs were tested on different ticket samples. Which comparison should you run before interpreting regressions?",
      ["Compare only the number of requests", "Run both on the same stable case IDs and compare per-case verdicts", "Bootstrap the two unrelated results as though they were paired"], 1,
      "A case-level regression needs comparable evidence for the same input."),
    question(evalTopic, "llm-evaluation", "An LLM judge prefers answer A when it is listed first but prefers B when B is listed first. What should you measure?",
      ["Training perplexity only", "The storage size of case metadata", "Order flip rate and agreement with independent human labels"], 2,
      "Swapping position reveals sensitivity. Human labels check whether the judge represents the intended rubric."),
    question(evalTopic, "llm-evaluation", "An offline candidate passes quality gates. Which design measures whether it improves resolution rate in production?",
      ["An A/B experiment with a defined assignment unit and outcome", "A new training loss", "A purely synthetic smoke test"], 0,
      "Randomized assignment and a defined product outcome support a production impact estimate."),
    question(ops, "mlops-release", "A training pipeline accepts a fresh labeled snapshot on schedule. What should it produce before promotion?",
      ["A forced production alias update", "A versioned candidate and matching validation and evaluation evidence", "A replacement test dataset with candidate-generated labels"], 1,
      "Continuous training builds a candidate with lineage. Its approval depends on independent evidence."),
    question(ops, "mlops-release", "A CI job passed for model ID M, but it prepared index revision 3. The proposed release has revision 4. What should happen?",
      ["Deploy both because the model ID matches", "Trust the latest dashboard number", "Evaluate the exact proposed serving bundle, including its index"], 2,
      "A retrieval index change can affect end-to-end behavior, so the previous gate cannot attest to the new bundle."),
    question(ops, "mlops-release", "A first deployment comparison should mirror traffic without affecting users or writing to downstream systems. Which rollout pattern fits?",
      ["Shadow with side effects disabled", "Canary that executes every candidate write", "Full traffic cutover"], 0,
      "Shadow mode collects signals from mirrored requests while the original version continues serving users."),
    question(ops, "mlops-release", "The last rollout changed tokenizer, adapter, prompt, and schema. What should a rollback target record?",
      ["Only the model display name", "All compatible versions and any migration constraints", "Only a changelog date"], 1,
      "Restore the known-good compatible bundle and account for schema compatibility or migration limits."),
    question(ops, "mlops-monitoring", "A weekly category distribution changes from 80/20 to 50/50. What is total variation distance?",
      ["0.6", "0.2", "0.3"], 2,
      "The distance is one-half of the sum of category differences, (0.3 + 0.3)/2."),
    question(ops, "mlops-monitoring", "An input measure shifts after a marketing launch. Accuracy on newly reviewed labels holds steady. What is supported?",
      ["Input drift is visible; investigate slice outcomes and traffic mix", "Automatically approve retraining and rollout", "Proven concept drift"], 0,
      "Input distribution shifts do not by themselves show a changed target relationship or quality decline."),
    question(ops, "mlops-monitoring", "A canary has 0 errors from 12 requests, and its gate requires 1,000. What should you report?",
      ["The release has zero production risk", "Hold at the current stage because evidence is insufficient", "The model must have overfit"], 1,
      "The sample gate prevents the low observed error rate from being treated as sufficient evidence."),
    question(ops, "mlops-monitoring", "After a launch, p95 increases while judge scores are stable. What gives the most actionable evidence?",
      ["Training curves alone", "The average judge score alone", "Per-release traces and latency breakdowns for affected cohorts"], 2,
      "Correlating latency with queueing, cache, retrieval, model, and retries can isolate the change."),
    question(ops, "mlops-monitoring", "A labeling policy changes even though the input distribution looks stable. How would you verify the impact?",
      ["Compare new trusted labels and task errors on comparable recent inputs", "Measure only embedding vector norms", "Treat successful API calls as correct labels"], 0,
      "Changes in P(Y given X) need evidence about targets or outcomes, even when P(X) is steady.")
  ];

  window.ENGINEERING_ORAL_PROMPTS = [
    {
      prompt: "Design a RAG assistant for two teams with shared and private documents.",
      answer: "Clarify freshness, permissions, expected citations, query volume, and latency. Trace ingestion with source/revision/scope, then trusted scope filtering, lexical and dense candidate retrieval, reranking, packing, and grounded response or abstention. Measure Recall@k, citation support, answer quality, and p95. Test deletion, stale versions, missing evidence, and wrong-team requests."
    },
    {
      prompt: "A RAG system gives a wrong policy answer. Walk me through your debugging plan.",
      answer: "Reproduce with the same query, corpus and model versions. Check extraction and current source revision, candidate IDs, reranker order, and the actual packed passages. Compare with a gold-context run and examine the claim and citation separately. Add a repeatable test for the stage that lost or misused evidence."
    },
    {
      prompt: "When would you use prompting, RAG, or fine-tuning for a help desk?",
      answer: "Start with a measured prompt baseline and structured output. Retrieve current prices and policy evidence with RAG. Consider a fine-tune for stable routing behavior if audited supervised examples and held-out results justify it. Compare cost, latency, quality, and rare-label or abstention behavior before shipping."
    },
    {
      prompt: "Explain LoRA at a whiteboard, then outline how you would train an adapter.",
      answer: "Draw W plus a factored update BA, give factor dimensions and the parameter count, then explain the zero initial update. Prepare grouped chat data, verify tokenizer and assistant masks, train with validation checkpoints, and compare held-out task and preservation metrics. Pin base, adapter, template, and serving settings."
    },
    {
      prompt: "An LLM judge says the candidate improved. How much would you trust the result?",
      answer: "Ask what rubric, model, dataset, and slices were used. Measure agreement, false passes, and order flips against independent human labels. Compare both candidates on identical cases, show critical failures and uncertainty, and confirm high-impact disagreements with deterministic checks or people."
    },
    {
      prompt: "Design a release pipeline for a model, adapter, prompt, and changing document index.",
      answer: "Record dependencies and immutable artifacts in a bundle, and link the candidate digest to its evaluation report. Run component and compatibility CI, stage and smoke-test the bundle, then canary with minimum samples and quality, latency, and error gates. Keep a tested compatible rollback target and include the release ID in traces."
    },
    {
      prompt: "The canary is slow in one language and the request mix changed. Would you retrain?",
      answer: "Hold expansion and compare cohort-matched baseline and canary telemetry with sample counts. Inspect token length, retrieval, retries, and queueing. Collect trustworthy quality labels and distinguish input drift from performance decline or concept drift. Roll back for a breached guardrail. Train a candidate if evidence supports a data or model change."
    },
    {
      prompt: "Present your lab project in two minutes, then defend one trade-off.",
      answer: "Describe the user and task, follow one request through the system, and name an actual measured result with sample size. Explain a failed test you reproduced and fixed, such as stale evidence or duplicate writes. Close with a trade-off, the limitation of the current evaluation, and the next experiment that would change your decision."
    }
  ];
})();
