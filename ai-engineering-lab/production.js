(() => {
  "use strict";

  const evaluationSetup = `import random
import unittest
from statistics import mean

# (case ID, slice, human pass, judge pass with A first, judge pass with B first).
CALIBRATION = [
    ("r1", "ordinary", True, True, True),
    ("r2", "ordinary", True, False, False),
    ("r3", "grounding", False, True, False),
    ("r4", "grounding", False, False, False),
]
BASELINE = {"a": True, "b": False, "c": True, "d": False}
CANDIDATE = {"a": True, "b": True, "c": False, "d": True}
`;

  const evaluationTests = `
class EvaluationTests(unittest.TestCase):
    def test_judge_counting_and_slice_failures(self):
        report = audit_judge(CALIBRATION)
        self.assertEqual(report, {
            "tp": 1, "tn": 1, "fp": 1, "fn": 1, "order_flips": 1,
            "false_passes_by_slice": {"grounding": 1},
        })

    def test_missing_or_duplicate_calibration_rejected(self):
        for rows in ([], CALIBRATION + [CALIBRATION[0]]):
            with self.assertRaises(ValueError):
                audit_judge(rows)

    def test_paired_effect_and_regression(self):
        delta, interval = paired_delta(BASELINE, CANDIDATE)
        self.assertEqual(delta, 0.25)
        self.assertLess(interval[0], 0)
        self.assertGreater(interval[1], 0)
        self.assertEqual(release_gate(BASELINE, CANDIDATE, {"c"}), ["c"])

    def test_identical_predictions_have_zero_interval(self):
        self.assertEqual(paired_delta(BASELINE, BASELINE), (0, (0, 0)))

    def test_passing_and_failing_gate(self):
        self.assertEqual(release_gate(BASELINE, CANDIDATE, {"a"}), [])
        self.assertEqual(release_gate(BASELINE, BASELINE, {"b"}), ["b"])

    def test_incomplete_pairs_or_unknown_critical_cases(self):
        with self.assertRaises(ValueError):
            paired_delta(BASELINE, {"a": True})
        with self.assertRaises(ValueError):
            paired_delta({}, {})
        with self.assertRaises(ValueError):
            release_gate(BASELINE, CANDIDATE, {"unknown"})


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const evaluationSolution = `
from collections import Counter


def audit_judge(rows):
    if not rows or len({row[0] for row in rows}) != len(rows):
        raise ValueError("Use a nonempty set of distinct calibration cases.")
    counts = dict.fromkeys(("tp", "tn", "fp", "fn", "order_flips"), 0)
    false_passes = Counter()
    for _, slice_name, human, first, second in rows:
        counts["order_flips"] += first != second
        if human:
            counts["tp" if first else "fn"] += 1
        else:
            counts["fp" if first else "tn"] += 1
            if first:
                false_passes[slice_name] += 1
    return {**counts, "false_passes_by_slice": dict(false_passes)}


def differences(baseline, candidate):
    if not baseline or set(baseline) != set(candidate):
        raise ValueError("Compare a nonempty set of matching case IDs.")
    return [int(candidate[key]) - int(baseline[key]) for key in sorted(baseline)]


def paired_delta(baseline, candidate, draws=2000):
    changes = differences(baseline, candidate)
    if draws < 100:
        raise ValueError("Use at least 100 bootstrap replicates.")
    rng = random.Random(42)
    samples = sorted(mean(rng.choices(changes, k=len(changes))) for _ in range(draws))
    lower, upper = (samples[int(q * (draws - 1))] for q in (0.025, 0.975))
    return mean(changes), (lower, upper)


def release_gate(baseline, candidate, critical):
    differences(baseline, candidate)
    if not critical <= candidate.keys():
        raise ValueError("Unknown critical case.")
    return sorted(key for key in critical if not candidate[key])
`;

  window.COURSE_UNITS.push({
    id: "llm-evaluation",
    phase: "adaptation",
    title: "LLM evaluation and judge calibration",
    summary: "Build a graded dataset, verify automated judges against people, and interpret paired results before recommending a release.",
    minutes: 90,
    objectives: [
      "Choose appropriate metrics and graders for structured and open-ended tasks.",
      "Measure judge agreement, false passes, and order sensitivity against human labels.",
      "Interpret paired changes, uncertainty, critical cases, and online outcomes."
    ],
    sections: [
      { title: "Turn a product goal into measurable outcomes", body: `<p>Start with a task contract. For a support answer, specify what must be correct, what needs evidence, when to abstain, and what latency or cost constraints apply. Create one record per case with an ID, expected result, slice tags, and criticality. When many outputs are valid, use a rubric with observable criteria. For a summary, score factual consistency and required coverage separately. For structured routing, use schema checks and label accuracy or macro-F1. For tool agents, verify the final state and the permitted actions from the trace.</p><p>Build representative, difficult, and critical cases. Preserve a development set, a locked holdout, and explicit incident regressions. A small smoke suite can block broken changes quickly. A broader scheduled evaluation can cover variance, quality, and cost. Repeatedly tuning prompts against a public benchmark or holdout makes it part of the effective development loop.</p>` },
      { title: "Choose a grader and calibrate it", body: `<p>Use deterministic code for questions with machine-verifiable outcomes, such as JSON types, normalized exact match, or a database state. Use trained human raters for ambiguous requests and nuanced rubric criteria. An LLM judge can scale rubric scoring. Pin its model and prompt and validate it on independent, human-labeled cases. It can be sensitive to answer order, verbosity, and model family. Blind candidate identity where possible and swap A/B order for pairwise comparisons. Here repeat judgments are expressed as pass or fail for the same target response after mapping the order back.</p><p>Audit false passes and false failures by slice in addition to aggregate agreement. For example, if humans label 20 unsupported answers and a judge passes 5, its false-pass rate on that subset is 5/20. Review disagreements and ambiguous cases with people. Tune rubric wording on calibration data, then measure on a fresh judge-validation set. Keep critical outcomes eligible for deterministic or human review.</p>` },
      { title: "Compare paired outcomes and report uncertainty", body: `<p>Run the baseline and candidate on identical case IDs. Each case contributes +1 for a new pass, −1 for a regression, or 0 for no change. If three cases change from fail to pass and one regresses in 20 total cases, the candidate gains (3 − 1)/20 = 10 percentage points. Keep case-level verdicts and show counts by cohort. A small rare cohort needs an explicit sample size even when its percent looks decisive.</p><p>A paired bootstrap resamples cases with replacement and recalculates the mean change for each sample, preserving each case's baseline/candidate pair. If multiple examples share a user or conversation, consider resampling those groups. Repeated generations can quantify model variance separately. The toy interval in this lab illustrates the method on four cases with limited statistical information.</p>` },
      { title: "Decide what qualifies for release", body: `<p>Write the gate before evaluating. It may require zero critical failures, a minimum per-slice pass rate, acceptable cost per successful request, an error-rate budget, and a p95 latency limit. Define p95 over a stated population and distinguish end-to-end latency from time to first token. A candidate that wins on aggregate while missing a critical condition stays on hold. Track the issue and test the fix on a stable regression case.</p><p>Offline evaluation supports release decisions on known inputs. Online canaries expose production errors, traffic changes, and latency. A/B tests can estimate product impact with an assignment unit, primary outcome, guardrails, and planned sample size. Track feedback rate and selection bias, and use labeled follow-up outcomes when available. Pin prompt, model, retrieval index, judge, dataset, and app versions when reporting comparisons.</p>` }
    ],
    lab: {
      title: "Audit a judge and compare a candidate",
      steps: [
        "Save the starter as <code>llm_eval.py</code>. Run <code>python3 llm_eval.py</code>.",
        "Count the judge's true and false decisions against human labels and order flips. Then align candidate and baseline on case ID, bootstrap their paired difference, and apply a critical-case gate.",
        "Add a human-labeled disagreement in a second slice. Record how the report and release recommendation change."
      ],
      starter: evaluationSetup + `
def audit_judge(rows):
    raise NotImplementedError


def paired_delta(baseline, candidate, draws=2000):
    raise NotImplementedError


def release_gate(baseline, candidate, critical):
    raise NotImplementedError
` + evaluationTests,
      solution: evaluationSetup + evaluationSolution + evaluationTests,
      verify: "Six tests verify the judge confusion counts and order flip, missing and duplicate IDs, paired deltas and intervals, and both outcomes of the critical gate. A 25-point gain still leaves critical case c failing."
    },
    exercises: [
      { prompt: "A judge agrees with people 92% overall and passes 6 of 10 unsupported medical-style claims in a fictional benchmark. What should the report say?", hint: "Define the human-negative denominator.", answer: "Report 60% false passes on unsupported claims, with n=10. Investigate the rubric or require human or deterministic review for critical claims before using the judge as a gate." },
      { prompt: "A candidate improves 12 cases, regresses 8, and changes nothing on 80 of 100. Compute the paired change.", hint: "The denominator includes the unchanged cases.", answer: "The gain is (12 − 8)/100 = 4 percentage points. Review the eight regressions and interval as well as the headline." },
      { prompt: "You find the candidate wins when listed first and loses when listed second. Design a check.", hint: "Control the inputs and vary only ordering.", answer: "Regrade both orders blind on matched inputs, map the outcomes back to the same response, and measure flip rates. Calibrate against human ratings and investigate slice-specific disagreements." }
    ],
    quiz: [
      { prompt: "Which grader should check whether a field in generated JSON accepts only three allowed labels?", options: ["A human style panel", "A deterministic schema or enum check", "A pairwise fluency judge"], correct: 1, explanation: "The constraint is exact and can be checked reliably with code." },
      { prompt: "What does swapping answer order in a judge prompt measure?", options: ["The embedding dimension", "Training-serving skew", "Whether verdicts depend on position"], correct: 2, explanation: "The two score runs hold the answers fixed and vary their presentation order." },
      { prompt: "Why use paired resampling for a baseline and candidate?", options: ["It keeps the two outcomes for each sampled case aligned", "It forces all slice rates to be equal", "It proves the judge is unbiased"], correct: 0, explanation: "Pairing preserves the effect of testing the same case with both versions." },
      { prompt: "Which result directly estimates a judge's false-pass rate?", options: ["Judge passes divided by every prediction", "Judge passes on human-fail cases divided by all human-fail cases", "Judge disagreements divided by judge passes"], correct: 1, explanation: "The denominator includes the cases that humans determined should fail." },
      { prompt: "A candidate gains overall and fails an explicit critical requirement. What should you do?", options: ["Increase the overall weight", "Remove the critical case from the dataset", "Hold release and investigate the critical failure"], correct: 2, explanation: "Critical requirements define minimum acceptable behavior independently of the mean score." }
    ],
    resources: [{ label: "MT-Bench research on LLM judges and bias", url: "https://arxiv.org/abs/2306.05685" }],
    deliverable: "A calibration table, paired results by slice, and a release decision with named gates and uncertainty."
  });

  const releaseSetup = `import hashlib
import json
import unittest

REQUIRED = {"code", "runtime", "data", "base", "tokenizer", "adapter",
            "prompt", "index", "eval_set", "config"}


def checksum(data):
    return hashlib.sha256(data).hexdigest()


def make_manifest(artifacts):
    if set(artifacts) != REQUIRED:
        raise ValueError("An artifact is missing or unknown.")
    digests = {name: checksum(data) for name, data in artifacts.items()}
    return json.dumps(digests, sort_keys=True, separators=(",", ":")).encode()


def bundle(version):
    return {name: (name + "@" + version).encode() for name in REQUIRED}
`;

  const releaseTests = `
class ReleaseTests(unittest.TestCase):
    def setUp(self):
        self.registry = Registry()
        self.old = bundle("1")
        self.new = bundle("2")
        self.old_id = self.registry.register(self.old)
        self.new_id = self.registry.register(self.new)
        self.registry.promote(self.old_id, self.old, self.old_id, True)

    def test_manifest_order_independent_and_content_addressed(self):
        reversed_bundle = dict(reversed(list(self.new.items())))
        self.assertEqual(self.registry.register(reversed_bundle), self.new_id)
        self.assertNotEqual(self.old_id, self.new_id)

    def test_bad_artifact_keeps_current_release(self):
        changed = {**self.new, "index": b"index@wrong"}
        with self.assertRaisesRegex(ValueError, "digest"):
            self.registry.promote(self.new_id, changed, self.new_id, True)
        self.assertEqual(self.registry.live, self.old_id)

    def test_failed_or_mismatched_evaluation(self):
        for report_id, passed in ((self.new_id, False), (self.old_id, True)):
            with self.subTest(report_id=report_id), self.assertRaises(ValueError):
                self.registry.promote(self.new_id, self.new, report_id, passed)
            self.assertEqual(self.registry.live, self.old_id)

    def test_promote_and_restore_previous_bundle(self):
        self.registry.promote(self.new_id, self.new, self.new_id, True)
        self.assertEqual(self.registry.live, self.new_id)
        self.registry.rollback(self.old_id, self.old)
        self.assertEqual(self.registry.live, self.old_id)

    def test_rollback_requires_valid_previously_served_bundle(self):
        with self.assertRaises(ValueError):
            self.registry.rollback(self.new_id, self.new)
        with self.assertRaises(ValueError):
            self.registry.rollback(self.old_id, {**self.old, "config": b"bad"})
        self.assertEqual(self.registry.live, self.old_id)

    def test_package_requires_all_artifacts(self):
        with self.assertRaises(ValueError):
            self.registry.register({"code": b"source"})


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const releaseSolution = `
class Registry:
    def __init__(self):
        self.manifests = {}
        self.served = set()
        self.live = None

    def register(self, artifacts):
        manifest = make_manifest(artifacts)
        release_id = checksum(manifest)
        self.manifests[release_id] = manifest
        return release_id

    def verify(self, release_id, artifacts):
        if self.manifests.get(release_id) != make_manifest(artifacts):
            raise ValueError("Artifact digest mismatch or unregistered bundle.")

    def promote(self, release_id, artifacts, evaluated_id, passed):
        self.verify(release_id, artifacts)
        if evaluated_id != release_id or passed is not True:
            raise ValueError("A matching passing evaluation is required.")
        self.served.add(release_id)
        self.live = release_id

    def rollback(self, release_id, artifacts):
        self.verify(release_id, artifacts)
        if release_id not in self.served:
            raise ValueError("Choose a previously served bundle.")
        self.live = release_id
`;

  window.COURSE_UNITS.push({
    id: "mlops-release",
    phase: "mlops",
    title: "MLOps pipelines and reproducible releases",
    summary: "Version every part of a model service, gate promotion on matching evidence, and roll back a complete release.",
    minutes: 85,
    objectives: [
      "Distinguish continuous integration, delivery, and training.",
      "Track experiment lineage and bind evaluations to immutable release artifacts.",
      "Plan repeatable promotion and rollback across model, prompt, and index changes."
    ],
    sections: [
      { title: "Follow the model lifecycle", body: `<p>MLOps connects data preparation, training, evaluation, deployment, and monitoring. A typical pipeline validates inputs, produces a candidate, runs versioned evaluations, registers the bundle, and deploys it to staging. The serving environment measures quality and operational signals and sends evidence back to the team. A retraining trigger starts another candidate build when data or requirements change.</p><table><thead><tr><th scope="col">Practice</th><th scope="col">Typical trigger</th><th scope="col">Evidence</th></tr></thead><tbody><tr><th scope="row">CI</th><td>Code or configuration change</td><td>Unit, contract, data schema, and small integration suites</td></tr><tr><th scope="row">CD</th><td>Approved candidate</td><td>Reproducible bundle, staging smoke tests, and a rollout plan</td></tr><tr><th scope="row">CT</th><td>New labeled data, schedule, or investigated performance decline</td><td>Validated snapshot, tracked run, and independently evaluated candidate</td></tr></tbody></table><p>In continuous delivery the software can be released on demand. Continuous deployment extends the automation through production under automatic gates. CT automates candidate training. Passing evaluation and promotion are separate decisions.</p>` },
      { title: "Record what ran and what shipped", body: `<p>Experiment tracking answers which configuration created a result. Log the code revision, data and split versions, base revision, seed, learning rate, metrics, training environment, and artifacts. A registry records candidate model versions, lineage, and deployment status. An immutable version or content ID refers to fixed bytes. A mutable alias can point a deployment to a chosen version.</p><p>For an LLM application, package the model or model revision, adapter, tokenizer, prompt, retrieval corpus/index and embedding version, tool schemas, parser, inference settings, and application image. Record the evaluation set and judge version in the associated report and bind the report to the exact candidate. Retain the build environment and data access information needed to reproduce the run. Hashes detect accidental changes when compared with a trusted manifest. Authenticity requires a trusted distribution or signing mechanism.</p>` },
      { title: "Build reliable pipeline boundaries", body: `<p>Use validated inputs and explicit outputs between stages. Stage writes under a run or content ID and publish the completed artifact only after validation passes. Make retry behavior idempotent so rerunning an interrupted stage cannot publish duplicate or partial outputs. Use immutable versions in jobs and enforce a concurrency policy for whoever can move a production alias. Record who promoted which version and the evidence they used.</p><p>Use unit checks for parsers and metric calculations, integration checks for dependencies and artifacts, end-to-end checks for user outcomes, and load checks for capacity. Validate serving-specific skew such as a different feature transformation, tokenizer, rendering template, or embedding model. A staging smoke test should load the candidate from the same artifact path and runtime configuration that production uses.</p>` },
      { title: "Deploy and restore a compatible bundle", body: `<p>Shadow mode runs a candidate alongside production and discards candidate outputs from the user path. Ensure mirrored side effects are disabled. A canary exposes a small cohort to the candidate and uses predeclared gates before expanding. Blue-green deployments maintain two environments so traffic can switch to a prepared version. Choose a strategy based on reversibility, costs, and compatibility.</p><p>Make rollback a tested operation. If prompt version 7 requires a new schema and a new index, restoring earlier model weights alone may leave incompatible pieces. Restore the complete compatible serving bundle or route traffic back to its environment. Where a schema or external side effect is irreversible, plan compatible migrations and recovery before rollout. Monitor the old version after rollback to verify recovery.</p>` }
    ],
    lab: {
      title: "Promote only a verified model bundle",
      steps: [
        "Save the starter as <code>mlops_release.py</code> and run <code>python3 mlops_release.py</code>.",
        "Build a content-addressed registry for the synthetic artifact manifests. Verify artifact digests and a matching evaluation report before changing the in-memory serving alias.",
        "Implement rollback to a verified previously served version. Break one artifact, rerun the tests, and explain how the live alias stays safe."
      ],
      starter: releaseSetup + `
class Registry:
    def register(self, artifacts):
        raise NotImplementedError

    def promote(self, release_id, artifacts, evaluated_id, passed):
        raise NotImplementedError

    def rollback(self, release_id, artifacts):
        raise NotImplementedError
` + releaseTests,
      solution: releaseSetup + releaseSolution + releaseTests,
      verify: "Six tests check stable manifest IDs, missing or changed artifacts, outdated and failed evaluation reports, promotion, and rollback. This lab simulates the registry and alias in memory."
    },
    exercises: [
      { prompt: "The same model weights perform worse after a new prompt and index ship. Which release artifacts and tests would you compare?", hint: "Trace the full serving bundle and inputs.", answer: "Compare the prompt, index, embedding version, retrieval and packed context traces, parser, inference settings, and linked evaluation. Replay identical cases with each version and restore the last compatible bundle if needed." },
      { prompt: "A scheduled training job produces a new checkpoint. What makes this checkpoint deployable?", hint: "Separate getting an artifact from approving it.", answer: "Record run lineage, run quality and critical-case gates on the exact artifact, verify packaging and staging compatibility, and roll out under the serving policy." },
      { prompt: "What do you store to reproduce a model quality regression from last month?", hint: "Think about data, code, configuration, and external versions.", answer: "Store immutable data and evaluation versions, run and code IDs, base and adapter, environment, prompt, index and embedding configuration, and paired per-case results." }
    ],
    quiz: [
      { prompt: "Which step is continuous training?", options: ["Rerunning unit tests on every code change", "Building a new candidate when approved fresh training data arrives", "Routing a canary cohort"], correct: 1, explanation: "Continuous training automates candidate production from a trigger." },
      { prompt: "Why bind the evaluation report to a release digest?", options: ["To ensure the tested bundle matches the bundle being deployed", "To remove the need for staging", "To train the model with its test labels"], correct: 0, explanation: "The digest links evidence to the candidate that actually produced it." },
      { prompt: "Which rollback is most likely to restore service when model, prompt, parser, and index changed together?", options: ["Delete only the benchmark", "Restore only the model weights", "Restore the previously verified compatible bundle"], correct: 2, explanation: "Dependencies in the same serving path need to remain compatible." },
      { prompt: "What is a typical shadow deployment?", options: ["A candidate processes mirrored inputs without returning its output to users", "The candidate handles every user request immediately", "The base model is retrained using the candidate output"], correct: 0, explanation: "Shadow traffic compares behavior and resource use before serving the candidate output." },
      { prompt: "Which benefit comes from idempotent pipeline steps?", options: ["Useful training labels are always available", "A retry can reproduce the desired artifact without duplicating partial writes", "Offline quality becomes an online causal estimate"], correct: 1, explanation: "An idempotent step produces a consistent outcome across retries." }
    ],
    resources: [
      { label: "Google Cloud architecture guide to MLOps and automation", url: "https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning" },
      { label: "MLflow model registry and aliases", url: "https://mlflow.org/docs/latest/model-registry/" }
    ],
    deliverable: "A versioned release manifest, a failing promotion test, and a verified rollback to a previously served bundle."
  });

  const monitoringSetup = `from collections import Counter
from math import ceil, isfinite
import unittest

# (route category, latency ms, service error, independent critical signal).
BASELINE = [("billing", 110, False, False)] * 10 + [("reports", 120, False, False)] * 10
HEALTHY = [("billing", 100, False, False)] * 10 + [("reports", 110, False, False)] * 10
DRIFTED = [("new-route", 100, False, False)] * 20
SLOW = [("billing", 250, False, False)] * 10 + [("reports", 260, False, False)] * 10
ERRORS = [("billing", 100, True, False)] * 10 + HEALTHY[10:]
CRITICAL = [("billing", 100, False, True)]
`;

  const monitoringTests = `
class MonitoringTests(unittest.TestCase):
    def test_healthy_canary_qualifies_for_expansion(self):
        self.assertEqual(decision(BASELINE, HEALTHY), ("expand", []))

    def test_low_sample_is_inconclusive(self):
        for canary in ([], HEALTHY[:3]):
            self.assertEqual(decision(BASELINE, canary), ("hold", ["sample size"]))

    def test_critical_outcome_can_trigger_immediate_rollback(self):
        self.assertEqual(decision(BASELINE, CRITICAL), ("rollback", ["critical event"]))

    def test_drift_prompts_investigation(self):
        self.assertEqual(decision(BASELINE, DRIFTED), ("hold", ["route mix drift"]))
        self.assertEqual(distance(["a", "a"], ["a", "b"]), 0.5)

    def test_error_and_latency_are_rollback_signals(self):
        self.assertEqual(decision(BASELINE, SLOW), ("rollback", ["latency"]))
        self.assertEqual(decision(BASELINE, ERRORS), ("rollback", ["error rate"]))

    def test_p95_is_nearest_rank(self):
        self.assertEqual(summarize([("billing", n, False, False)
                                    for n in range(1, 21)])["p95_ms"], 19)

    def test_invalid_baseline_or_telemetry(self):
        with self.assertRaises(ValueError):
            decision([], HEALTHY)
        for latency in (-1, float("inf"), float("nan")):
            with self.subTest(latency=latency), self.assertRaises(ValueError):
                decision(BASELINE, [("billing", latency, False, False)])


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const monitoringSolution = `
def distance(previous, current):
    if not previous or not current:
        raise ValueError("Compare two nonempty windows.")
    left, right = Counter(previous), Counter(current)
    return 0.5 * sum(abs(left[key] / len(previous) - right[key] / len(current))
                     for key in left.keys() | right.keys())


def summarize(events):
    if not events or any(not isfinite(row[1]) or row[1] < 0 for row in events):
        raise ValueError("Use a nonempty window of valid observations.")
    latencies = sorted(row[1] for row in events)
    return {
        "p95_ms": latencies[ceil(0.95 * len(events)) - 1],
        "error_rate": sum(row[2] for row in events) / len(events),
        "critical": any(row[3] for row in events),
    }


def decision(baseline, canary):
    summarize(baseline)
    if not canary:
        return "hold", ["sample size"]
    report = summarize(canary)
    if report["critical"]:
        return "rollback", ["critical event"]
    if len(canary) < 20:
        return "hold", ["sample size"]
    reasons = []
    if report["error_rate"] > 0.05:
        reasons.append("error rate")
    if report["p95_ms"] > 200:
        reasons.append("latency")
    if reasons:
        return "rollback", reasons
    if distance([row[0] for row in baseline], [row[0] for row in canary]) > 0.25:
        return "hold", ["route mix drift"]
    return "expand", []
`;

  window.COURSE_UNITS.push({
    id: "mlops-monitoring",
    phase: "mlops",
    title: "Monitoring, drift, and canary decisions",
    summary: "Distinguish service problems from changes in data or quality, and practice expanding, holding, or rolling back a canary.",
    minutes: 85,
    objectives: [
      "Pick service, data, task-quality, and cost indicators and define their denominators.",
      "Distinguish skew, data drift, and concept drift.",
      "Write measurable canary gates and interpret insufficient traffic."
    ],
    sections: [
      { title: "Monitor the system users actually experience", body: `<p>Define a signal and its population. An availability indicator may count valid responses within a deadline divided by eligible requests. Use latency distributions for end-to-end service and component time, rates for error and timeout outcomes, and token or compute cost per successful request. For LLM products, monitor schema validity, quality sample scores, citation coverage, correct abstention, policy violations, and retrieval hit rates. Separate user impact from component telemetry such as cache hits or queue depth.</p><p>An SLI is a measured indicator. An SLO is a target over a time window. For example, a team could target 99% successful eligible requests over 28 days. Version dashboards by release and slice by language, route, customer cohort where permitted, and model tier. Include sample size. Protect raw request content and avoid putting identifiers in high-cardinality metrics.</p>` },
      { title: "Differentiate three reasons for a distribution change", body: `<table><thead><tr><th scope="col">Issue</th><th scope="col">Meaning</th><th scope="col">Investigate</th></tr></thead><tbody><tr><th scope="row">Training-serving skew</th><td>Training and serving produce different inputs or distributions.</td><td>Compare the same raw events through both pipelines. Verify feature definitions, tokenizer, templates, or timestamps.</td></tr><tr><th scope="row">Data drift</th><td>The input distribution P(X) changes over time.</td><td>Check mix, language, lengths, missingness, and seasonality. Compare fixed cohorts and matched windows.</td></tr><tr><th scope="row">Concept drift</th><td>The relationship P(Y given X) changes.</td><td>Collect recent reliable labels and compare error on comparable inputs. Confirm the labeling policy.</td></tr></tbody></table><p>Prediction drift means the output distribution moved. It can reflect a change in traffic, model behavior, or rules. A feature drift alert is a reason to investigate. Even a large input shift may have little impact on measured quality. Once labels arrive, compare actual outcome quality and decide whether to repair data, revise a policy, or train a candidate.</p>` },
      { title: "Set rollout gates with sample sizes", body: `<p>Document the cohort assignment, ramp stages, windows, comparison baseline, minimum counts, and escalation path. Use compatible time windows and comparable traffic, including warm and cold requests where relevant. Track p95 latency, error rate, critical outcomes, and quality with labeled samples. A low-traffic window supplies little evidence to expand. Immediate action can still be warranted on a verified forbidden event.</p><p>In the lab, total variation distance for categorical traffic is half the sum of absolute category probability differences. A reference split 50/50 across A and B and a candidate split 75/25 differ by (0.25 + 0.25)/2 = 0.25. The classroom thresholds demonstrate mechanics. In production, derive gates from your SLO, expected variance, and risk tolerance.</p>` },
      { title: "Work an incident from detection to prevention", body: `<ol><li>Confirm signal validity, affected users, start time, and model/prompt/index versions. Look at baseline and candidate side by side.</li><li>Inspect traces for a likely layer such as a dependency timeout, data schema change, search-index migration, or generation regression.</li><li>Use the runbook to halt, roll back, or fail over. Verify that service and quality recover under production traffic.</li><li>Capture a repro case, add a regression check, and document ownership for the follow-up. Use validated new labels for retraining if the target relationship changed.</li></ol>` }
    ],
    lab: {
      title: "Make a canary decision from telemetry",
      steps: [
        "Save the starter as <code>mlops_monitor.py</code> and run <code>python3 mlops_monitor.py</code>.",
        "Compute latency and error summaries and compare route distributions. Apply the critical, minimum-sample, service, and drift rules in that order.",
        "Add a window exactly at one threshold. Explain the decision and what the toy threshold would need before meeting a real SLO."
      ],
      starter: monitoringSetup + `
def distance(previous, current):
    raise NotImplementedError


def summarize(events):
    raise NotImplementedError


def decision(baseline, canary):
    raise NotImplementedError
` + monitoringTests,
      solution: monitoringSetup + monitoringSolution + monitoringTests,
      verify: "Seven tests cover expansion, low traffic, critical rollback, input drift, service rollback, nearest-rank p95, and invalid telemetry."
    },
    exercises: [
      { prompt: "The share of Spanish tickets doubles. Labeled accuracy is steady in both the English and Spanish slices. What can you conclude?", hint: "Separate the input mixture from quality conditional on language.", answer: "Language mix drifted. The available labels show no quality drop within those observed slices. Watch sample size and aggregate behavior before deciding whether any model change is needed." },
      { prompt: "A new model has no errors across four canary requests. Its minimum gate is 500. What should happen?", hint: "Four requests give limited evidence about tail risk.", answer: "Hold at the current stage to collect enough compatible observations. Clear immediate critical failures according to the incident runbook." },
      { prompt: "Requests still look the same after a business policy changes, but the correct label changes. What kind of drift is likely?", hint: "P(X) may look the same while the labeling relationship changes.", answer: "Concept drift or a changed target definition. Confirm the policy, collect new trusted labels, and evaluate candidate behavior on both updated and unaffected cases." }
    ],
    quiz: [
      { prompt: "Production started using a different tokenizer from training. What should you investigate first?", options: ["Seasonal demand only", "A change in preference labels only", "Training-serving skew"], correct: 2, explanation: "Identical raw text can become different model inputs when tokenization diverges." },
      { prompt: "An input distribution changes and no recent labels exist. What does the alert establish?", options: ["A shift in observed inputs", "A proven accuracy regression", "A confirmed change in P(Y given X)"], correct: 0, explanation: "Distribution monitoring detects input change. Assess quality separately when labeled evidence is available." },
      { prompt: "What does nearest-rank p95 use on 20 sorted latency values?", options: ["The first value", "The value at one-based rank 19", "The mean of all requests"], correct: 1, explanation: "Ceiling of 0.95 × 20 gives rank 19." },
      { prompt: "A low-volume canary satisfies all numeric rate thresholds but lacks the required sample. What is the usual decision?", options: ["Expand immediately", "Declare the candidate more accurate", "Hold for more evidence"], correct: 2, explanation: "Rates from a small sample can be misleading. The minimum sample is a separate gate." },
      { prompt: "What should you verify after rollback?", options: ["Only that the alias operation returned success", "The intended version serves traffic and affected signals recover", "That no historical metrics exist"], correct: 1, explanation: "Serving telemetry establishes whether rollback restored the user experience." }
    ],
    resources: [{ label: "Google Cloud documentation on feature skew and drift", url: "https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/model-monitoring/overview" }],
    deliverable: "A dashboard signal matrix and an incident note showing when you would expand, hold, or roll back."
  });
})();
