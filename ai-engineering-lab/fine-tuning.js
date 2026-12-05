(() => {
  "use strict";

  const dataSetup = `import json
import re
import unicodedata
import unittest

LABELS = {"billing", "technical", "abstain"}
SPLITS = {"train", "validation", "test"}
SYSTEM = "Assign billing, technical, or abstain; return JSON with a label."

# Assign splits at conversation level, before producing paraphrases or turns.
GROUP_SPLITS = {"case-a": "train", "case-b": "train",
                "case-c": "validation", "case-d": "test"}
ROWS = [
    ("case-a", "I see a duplicate charge.", "billing"),
    ("case-a", "You billed me twice!", "billing"),
    ("case-b", "My dashboard stays blank.", "technical"),
    ("case-c", "I cannot open the report page.", "technical"),
    ("case-d", "Can someone help me?", "abstain"),
]
`;

  const dataTests = `
class DatasetTests(unittest.TestCase):
    def test_grouped_export_and_chat_format(self):
        result = export_dataset(ROWS, GROUP_SPLITS)
        self.assertEqual({name: len(lines) for name, lines in result.items()},
                         {"train": 3, "validation": 1, "test": 1})
        messages = json.loads(result["train"][0])["messages"]
        self.assertEqual([part["role"] for part in messages],
                         ["system", "user", "assistant"])
        self.assertEqual(json.loads(messages[-1]["content"]), {"label": "billing"})
        self.assertEqual(messages[1]["content"], ROWS[0][1])

    def test_normalized_cross_split_duplicate(self):
        rows = ROWS + [("case-d", "I SEE A DUPLICATE CHARGE!", "billing")]
        with self.assertRaisesRegex(ValueError, "cross-split"):
            export_dataset(rows, GROUP_SPLITS)

    def test_same_split_duplicate(self):
        rows = ROWS + [("case-b", "i see a duplicate charge", "billing")]
        with self.assertRaisesRegex(ValueError, "duplicate"):
            export_dataset(rows, GROUP_SPLITS)

    def test_conflicting_duplicate_label(self):
        rows = ROWS + [("case-a", ROWS[0][1], "technical")]
        with self.assertRaisesRegex(ValueError, "labels disagree"):
            export_dataset(rows, GROUP_SPLITS)

    def test_invalid_groups_labels_and_text(self):
        for row in (("unknown", "valid text", "billing"),
                    ("case-a", "valid text", "invalid"),
                    ("case-a", "?", "billing")):
            with self.subTest(row=row), self.assertRaises(ValueError):
                export_dataset(ROWS + [row], GROUP_SPLITS)

    def test_missing_split(self):
        with self.assertRaisesRegex(ValueError, "Every split"):
            export_dataset(ROWS[:-1], GROUP_SPLITS)


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const dataSolution = `
def normalized(text):
    folded = unicodedata.normalize("NFKC", text).casefold()
    return " ".join(re.findall(r"[^\\W_]+", folded))


def export_dataset(rows, assignments):
    exported = {name: [] for name in ("train", "validation", "test")}
    seen = {}
    for group, text, label in rows:
        split = assignments.get(group)
        fingerprint = normalized(text)
        if split not in SPLITS or label not in LABELS or not fingerprint:
            raise ValueError("Each row needs a known group, valid label, and text.")
        if fingerprint in seen:
            old_split, old_label = seen[fingerprint]
            if split != old_split:
                raise ValueError("cross-split duplicate")
            if label != old_label:
                raise ValueError("duplicate labels disagree")
            raise ValueError("same-split duplicate")
        seen[fingerprint] = (split, label)
        messages = [
            {"role": "system", "content": SYSTEM},
            {"role": "user", "content": text},
            {"role": "assistant", "content": json.dumps({"label": label})},
        ]
        exported[split].append(json.dumps({"messages": messages}, ensure_ascii=False))
    if any(not lines for lines in exported.values()):
        raise ValueError("Every split must contain at least one case.")
    return exported
`;

  window.COURSE_UNITS.push({
    id: "fine-tuning-data",
    phase: "adaptation",
    title: "Fine-tuning decisions and training data",
    summary: "Decide when to adapt a model, prepare supervised examples, and build a dataset audit that detects leakage.",
    minutes: 80,
    objectives: [
      "Explain pretraining, supervised fine-tuning, and preference tuning.",
      "Use a prompt baseline to decide whether training is justified.",
      "Build chat-format examples and prevent leakage across training, validation, and test."
    ],
    sections: [
      { title: "Choose how to improve the system", body: `<p>Start with a pretrained or instruction-tuned model and measure a prompt baseline on representative cases. Prompting and a few examples can clarify the task quickly. A schema or validator can enforce exact fields. RAG supplies changing facts with sources and access controls. Fine-tuning updates model parameters to improve a recurring behavior, for example routing tickets into a stable taxonomy or following a domain-specific style. These techniques can work together. Write down the failure that training should improve and the baseline it must beat.</p><p>Pretraining builds general capabilities, often via next-token prediction over large corpora. <strong>Supervised fine-tuning (SFT)</strong> continues training on demonstrations of desired outputs. <strong>Preference tuning</strong> uses choices between candidate outputs. Direct preference optimization (DPO) is one method for learning from chosen and rejected responses with a reference policy. Choose demonstrations when you can specify the desired answer. Consider comparisons when ranking two plausible answers is more reliable than writing a canonical answer.</p>` },
      { title: "Write examples that resemble serving inputs", body: `<p>For a ticket router, include the task instructions, the user's ticket text, and the target assistant response. Cover frequent labels, rare labels, ambiguity, unsupported requests, input languages, and expected output constraints. Label borderline examples consistently and record how disagreements were resolved. Remove personal data that the task does not require, confirm your data-use permissions, and quarantine records with broken formatting or missing labels.</p><p>One JSONL line represents one record. In a chat dataset, it may contain an ordered <code>messages</code> array with <code>system</code>, <code>user</code>, and <code>assistant</code> roles. The assistant can return JSON as text inside that outer record. Apply the base model's chat template and tokenizer at training and inference. When using assistant-only loss, input turns condition the prediction while only assistant targets contribute to the loss. Inspect the rendered tokens and labels to verify masking, special tokens, and truncation. A sequence cut before the target contributes no useful supervised target for that response.</p>` },
      { title: "Group and split before generating variations", body: `<p>Training examples drive the weight updates. Validation guides checkpoint and setting choices. Keep the final test isolated until the design is fixed. Split by the entity that can leak information, such as conversation, user, source document, or template family. Use a chronological split if the goal is to predict future traffic. Generate paraphrases after assigning groups so near copies remain within a single split.</p><p>The lab rejects exact duplicates after a simple normalization step. Add similarity review for near duplicates, quoted passages, and repeated templates. Inspect split counts and important slices. A held-out set containing just easy or common examples can give a misleading score even when its rows are disjoint.</p>` },
      { title: "Set an experiment and stop criteria", body: `<p>Record the dataset version, split manifest, base model revision, chat template, metrics, and training settings. Compare the tuned model with the same base model and a strong prompt baseline on paired test inputs. Count malformed outputs, score macro-F1 for imbalanced labels, and report failure examples by slice. For choosing settings, watch training and validation loss as well as application outcomes such as correct abstention. A falling training loss with worsening validation results suggests you may be overfitting. Select a checkpoint using validation and document the reason.</p><p>After you select the candidate, run the held-out task suite and a preservation suite for behavior you still need. If a trained router improves frequent labels but guesses on ambiguous prompts, inspect label quality, include representative abstentions, and compare per-slice performance before approving the model.</p>` }
    ],
    lab: {
      title: "Audit and export a chat dataset",
      steps: [
        "Save the starter as <code>sft_data.py</code> and run <code>python3 sft_data.py</code>.",
        "Normalize text for duplicate detection, while preserving original text in exported records. Validate split assignments and target labels before writing split-specific JSONL.",
        "Use the provided tests to verify grouping and leakage detection. Add a realistic near duplicate and write down why this exact-match audit needs a second review step."
      ],
      starter: dataSetup + `
def export_dataset(rows, assignments):
    raise NotImplementedError
` + dataTests,
      solution: dataSetup + dataSolution + dataTests,
      verify: "Six tests verify chat serialization, split counts, cross-split leakage, conflicting labels, invalid input, and an empty split. The export returns one list of JSONL records for each split."
    },
    exercises: [
      { prompt: "You have 900 tickets generated from 20 conversation templates. How would you split them?", hint: "A new message can resemble a training row even if it has a different ID.", answer: "Group by original template and conversation, assign groups to one split, and inspect label coverage. Keep a fresh set of real or independently authored tickets to test transfer." },
      { prompt: "A support bot fails because a price changed this morning. A second bot uses the wrong ticket taxonomy despite precise prompting. Which system would you experiment on with fine-tuning?", hint: "Separate mutable facts from stable behavior.", answer: "Update price retrieval and validate evidence freshness for the first bot. Evaluate supervised adaptation for the second with labeled ticket examples and a prompt baseline." },
      { prompt: "The validation loss rises while training loss falls, and test data has yet to be opened. What do you do?", hint: "Use validation to select the checkpoint and inspect its slice metrics.", answer: "Compare earlier checkpoints and review data quality or hyperparameters on validation. Fix the candidate before using the final test for a deployment decision." }
    ],
    quiz: [
      { prompt: "Which input is a standard example of supervised fine-tuning data?", options: ["A runtime latency graph", "An unranked list of model names", "A ticket and its desired assistant response"], correct: 2, explanation: "Supervised examples demonstrate the target behavior directly." },
      { prompt: "Which dataset should select the checkpoint?", options: ["Training only", "Validation", "The final test, checked every epoch"], correct: 1, explanation: "Validation guides checkpoint choice. The test provides an estimate after that choice." },
      { prompt: "Why split by conversation or source document?", options: ["Related rows can leak answers even when their strings differ", "Every case then uses the same label", "Group splitting guarantees balanced classes"], correct: 0, explanation: "Grouping helps isolate related examples and you still need to verify label and slice coverage." },
      { prompt: "What should you verify before using assistant-only loss?", options: ["Every target is truncated", "Every source is an evaluation case", "The rendered chat template produces the intended assistant target mask"], correct: 2, explanation: "Wrong role boundaries or truncation can silently train on the wrong tokens or omit targets." },
      { prompt: "What input does pairwise preference training typically use?", options: ["A prediction latency and its percentile", "A prompt with chosen and rejected responses", "An embedding and its vector norm"], correct: 1, explanation: "Pairwise preferences indicate which response is favored for a prompt." }
    ],
    resources: [{ label: "Hugging Face TRL supervised fine-tuning and masking", url: "https://huggingface.co/docs/trl/sft_trainer" }],
    deliverable: "A split manifest, labeled examples, a duplicate audit, and a short hypothesis about which measured baseline failure the training should improve."
  });

  const adapterSetup = `from math import exp, log
import unittest

BASE = ((1.0, 0.0, 0.0, 0.0), (-1.0, 0.0, 0.0, 0.0))
INITIAL_A = (0.0, 0.12, 0.08, 0.0)
INITIAL_B = (0.0, 0.0)
TRAIN = [((0, 1, 0, 0), 1), ((0, 0, 1, 0), 1),
         ((0, -1, 0, 0), 0), ((0, 0, -1, 0), 0)]
HOLDOUT = [((0, 0.6, 0.3, 1), 1), ((0, -0.5, -0.4, 1), 0)]
PRESERVE = [((1, 0, 0, 0), 0), ((-1, 0, 0, 0), 1)]


def dot(left, right):
    return sum(x * y for x, y in zip(left, right))


def probabilities(values):
    peak = max(values)
    exps = [exp(value - peak) for value in values]
    total = sum(exps)
    return [value / total for value in exps]


def loss(a, b, examples):
    losses = []
    for features, label in examples:
        values = logits(features, a, b)
        peak = max(values)
        losses.append(peak + log(sum(exp(x - peak) for x in values)) - values[label])
    return sum(losses) / len(losses)


def accuracy(a, b, examples):
    correct = 0
    for features, label in examples:
        values = logits(features, a, b)
        correct += max(range(len(values)), key=values.__getitem__) == label
    return correct / len(examples)
`;

  const adapterTests = `
class AdapterTests(unittest.TestCase):
    def test_zero_update_recovers_base(self):
        features = (1, 2, 3, 4)
        self.assertEqual(logits(features, INITIAL_A, INITIAL_B),
                         [dot(row, features) for row in BASE])

    def test_gradients_match_finite_differences(self):
        a, b = INITIAL_A, (0.2, -0.1)
        grad_a, grad_b = gradients(a, b, TRAIN)
        epsilon = 1e-5
        for vector, analytic, is_a in ((a, grad_a, True), (b, grad_b, False)):
            for index, expected in enumerate(analytic):
                plus, minus = list(vector), list(vector)
                plus[index] += epsilon
                minus[index] -= epsilon
                high = loss(plus, b, TRAIN) if is_a else loss(a, plus, TRAIN)
                low = loss(minus, b, TRAIN) if is_a else loss(a, minus, TRAIN)
                self.assertAlmostEqual((high - low) / (2 * epsilon), expected, places=6)

    def test_training_learns_and_preserves(self):
        a, b = fit(TRAIN)
        self.assertEqual(BASE, ((1.0, 0.0, 0.0, 0.0), (-1.0, 0.0, 0.0, 0.0)))
        self.assertEqual(accuracy(INITIAL_A, INITIAL_B, HOLDOUT), 0.5)
        self.assertEqual(accuracy(a, b, HOLDOUT), 1.0)
        self.assertEqual(accuracy(a, b, PRESERVE), 1.0)
        self.assertLess(loss(a, b, TRAIN), loss(INITIAL_A, INITIAL_B, TRAIN))

    def test_merging_preserves_logits(self):
        a, b = fit(TRAIN)
        for features, _ in HOLDOUT + PRESERVE:
            original = logits(features, a, b)
            merged = [dot(row, features) for row in merge(a, b)]
            for left, right in zip(original, merged, strict=True):
                self.assertAlmostEqual(left, right)

    def test_fitting_starts_from_the_same_adapter(self):
        self.assertEqual(fit(TRAIN, steps=0), (INITIAL_A, INITIAL_B))
        self.assertEqual(fit(TRAIN), fit(TRAIN))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const adapterSolution = `
def logits(features, a, b):
    projection = dot(a, features)
    return [dot(row, features) + update * projection for row, update in zip(BASE, b)]


def gradients(a, b, examples):
    grad_a = [0.0] * len(a)
    grad_b = [0.0] * len(b)
    for features, label in examples:
        errors = probabilities(logits(features, a, b))
        errors[label] -= 1.0
        projection = dot(a, features)
        upstream = dot(b, errors)
        for index, feature in enumerate(features):
            grad_a[index] += upstream * feature
        for index, error in enumerate(errors):
            grad_b[index] += error * projection
    return ([value / len(examples) for value in grad_a],
            [value / len(examples) for value in grad_b])


def fit(examples, steps=100, rate=0.3):
    a, b = INITIAL_A, INITIAL_B
    for _ in range(steps):
        grad_a, grad_b = gradients(a, b, examples)
        a = tuple(value - rate * grad for value, grad in zip(a, grad_a))
        b = tuple(value - rate * grad for value, grad in zip(b, grad_b))
    return a, b


def merge(a, b):
    return tuple(tuple(weight + factor * feature for weight, feature in zip(row, a))
                 for row, factor in zip(BASE, b))
`;

  window.COURSE_UNITS.push({
    id: "fine-tuning-lora",
    phase: "adaptation",
    title: "Train and evaluate a LoRA adapter",
    summary: "Train a rank-one update on a frozen layer and connect its math to a full language-model fine-tuning workflow.",
    minutes: 90,
    objectives: [
      "Explain frozen weights, low-rank updates, and QLoRA.",
      "Trace how a supervised loss changes adapter weights through gradients.",
      "Compare base and adapted results, verify merging, and package reproducible settings."
    ],
    sections: [
      { title: "Full tuning, PEFT, LoRA, and QLoRA", body: `<p>Full fine-tuning can update all base parameters. Parameter-efficient fine-tuning (PEFT) adjusts a smaller set of parameters while much of the base stays frozen. With LoRA, a chosen layer uses <code>y = Wx + (α/r)BAx</code>. The base matrix <code>W</code> has shape <code>d_out × d_in</code>. <code>A</code> has shape <code>r × d_in</code> and <code>B</code> has shape <code>d_out × r</code>. The update has rank at most <em>r</em>. A 4,096 × 4,096 layer has 16,777,216 base weights. At rank 8 its two adapter factors have 65,536 trainable weights, excluding other trainable components.</p><p>A common initialization gives one factor nonzero values and sets the other to zero so the initial update is zero. If both start at zero, both gradients can be zero. Rank sets capacity for the update. Alpha scales it, and target modules determine which layer projections receive adapters. QLoRA keeps a quantized base frozen and trains adapters while using higher-precision computation where needed. Adapter size, memory needs, and task quality remain empirical choices.</p>` },
      { title: "Follow one gradient step", body: `<p>In the lab, <code>r = 1</code> and the scale is 1. Compute <code>p = a · x</code> and add <code>b × p</code> to the base logits. Softmax turns those logits into probabilities. For the cross-entropy loss, subtract 1 from the probability at the correct class to get the gradient with respect to that logit. If <code>g</code> is the vector of those errors, the gradients for the factors are <code>g × p</code> for <code>b</code> and <code>(b · g) × x</code> for <code>a</code>. Average over examples before applying the learning rate. The finite-difference test perturbs each parameter and estimates the slope directly.</p><p>In language-model SFT, the same idea applies at every target token across chosen layers, with backpropagation through the whole computation graph. The lab fits two classes on a single linear layer to show the update and train/test separation.</p>` },
      { title: "Run the equivalent workflow on a language model", body: `<ol><li>Pick a licensed base checkpoint and record its exact revision and tokenizer. Establish baseline output, task metrics, and serving resource needs.</li><li>Audit and split the dataset. Render examples with the chat template. Inspect target masks, the token-length distribution, and the planned maximum sequence length.</li><li>Choose target projections, rank, alpha, optimizer, learning rate, batch size, gradient accumulation, and a fixed seed. Compute effective batch size as per-device batch × accumulation steps × data-parallel devices.</li><li>Run a small smoke train to check loss and memory. Then evaluate on validation at checkpoints and select under a predefined metric plus critical behavior constraints.</li><li>Load the chosen adapter with the paired base revision. Compare baseline and candidate on held-out inputs and a behavior-preservation suite. Record metric deltas by slice, latency, and evidence for the release decision.</li></ol>` },
      { title: "Serve, validate, and roll back", body: `<p>Record the adapter checksum, base revision, tokenizer, chat template, quantization, inference settings, and dataset and evaluation versions. Serve adapters separately when you need to switch them independently. Some configurations support merging the update into the base matrix. The lab compares outputs before and after <code>W + BA</code>. For a deployed model, compare logits or outputs at a documented tolerance on the actual hardware, runtime, and precision. Rounding and quantization may affect equivalence. Keep the previous deployable bundle available.</p><p>If the candidate improves loss but produces invalid JSON, measure that rate directly and check the training targets and serving parser. If common cases improve and a rare class gets worse, verify data representation and compare slice metrics before tuning rank, learning rate, or dataset balance.</p>` }
    ],
    lab: {
      title: "Fit a rank-one adapter from scratch",
      steps: [
        "Save the starter as <code>lora_lab.py</code> and run <code>python3 lora_lab.py</code>.",
        "Implement the adapter forward pass, batch gradients, and optimizer loop. Keep <code>BASE</code> frozen. Implement the equivalent merged matrix.",
        "Run the tests. Compare train loss, held-out accuracy, and preservation accuracy. Change the number of steps and observe how loss and accuracy respond."
      ],
      starter: adapterSetup + `
def logits(features, a, b):
    raise NotImplementedError


def gradients(a, b, examples):
    raise NotImplementedError


def fit(examples, steps=100, rate=0.3):
    raise NotImplementedError


def merge(a, b):
    raise NotImplementedError
` + adapterTests,
      solution: adapterSetup + adapterSolution + adapterTests,
      verify: "Five tests cover zero initial update, numerical gradient checks, frozen weights, held-out and preservation accuracy, merge equivalence, and repeatable fitting. The toy holdout moves from 50% to 100% after fitting."
    },
    exercises: [
      { prompt: "Calculate adapter parameters for a 2,048 × 1,024 projection with rank 4.", hint: "Add the parameter counts for both factors.", answer: "4 × (2,048 + 1,024) = 12,288 adapter parameters for that projection." },
      { prompt: "Both adapter factors start at zero. What happens on the first step and how would you fix it?", hint: "Read the two gradient expressions.", answer: "Both gradients are zero, so the optimizer has no update. Initialize one factor to nonzero values and the other to zero to keep the initial layer output identical to the base." },
      { prompt: "The adapter was trained on one base revision, and serving uses a different revision with the same tensor shapes. What should your release check enforce?", hint: "Compatibility includes learned weights and input rendering.", answer: "Pin the exact training base and tokenizer, validate their identities when loading, and run paired smoke and behavioral checks before accepting traffic." }
    ],
    quiz: [
      { prompt: "In the standard LoRA update, which weights does adapter training change?", options: ["The two low-rank factors", "Every base matrix entry directly", "The validation samples"], correct: 0, explanation: "LoRA trains the factors while preserving frozen base weights." },
      { prompt: "Why can LoRA start with the base model's output?", options: ["The base weights are initialized to zero", "One factor starts at zero, making their product zero", "The input tokens are removed"], correct: 1, explanation: "A zero initial update preserves the base output while the nonzero factor can provide a learning signal." },
      { prompt: "What does QLoRA quantize in the typical setup?", options: ["The examples' labels", "The gold evaluation results", "The frozen base weights"], correct: 2, explanation: "QLoRA uses a quantized frozen base while fine-tuning adapter parameters." },
      { prompt: "With a 256 × 128 projection at rank 2, how many adapter weights are trained?", options: ["768", "32,768", "256"], correct: 0, explanation: "The two factors have 2 × (256 + 128) entries." },
      { prompt: "Which evidence is needed after merging an adapter for serving?", options: ["A single training-loss value", "Only a matching file name", "Output equivalence at a chosen tolerance and serving regressions on the target runtime"], correct: 2, explanation: "Merging should preserve behavior within acceptable numerical differences under the intended deployment configuration." }
    ],
    resources: [
      { label: "Original LoRA paper", url: "https://arxiv.org/abs/2106.09685" },
      { label: "Original QLoRA paper", url: "https://arxiv.org/abs/2305.14314" },
      { label: "Hugging Face documentation on parameter-efficient fine-tuning", url: "https://huggingface.co/docs/transformers/peft" }
    ],
    deliverable: "Test output, baseline and tuned metrics, and a manifest for a hypothetical language-model adapter release."
  });
})();
