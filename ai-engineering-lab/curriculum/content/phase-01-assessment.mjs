import { addIntroTypes } from "./phase-01-intro-types-items.mjs";
import { addLifecycleModels } from "./phase-01-lifecycle-models-items.mjs";
import { addRisks } from "./phase-01-risks-items.mjs";
import { addExistingConceptVariants } from "./phase-01-existing-items.mjs";

const framing = "ai-problem-framing";
const learning = "ai-learning-paradigms";
const lifecycle = "ai-ml-lifecycle";
const models = "ai-models-and-training";
const oversight = "ai-evaluation-and-oversight";

const concepts = {};
const questions = [];

function concept(topic, id, title, anchor, correction) {
  concepts[id] = { topic, title, anchor, correction };
  return variants(id);
}

function variants(id) {
  const { topic, anchor } = concepts[id];
  return (variant, question) => {
    questions.push({ id: `ai01-${id}-${variant}`, topic, concept: id, applied: true, revision: { topic, anchor }, ...question });
  };
}

function choice(prompt, key, choices, explanation, settings = {}) {
  const options = choices.map(([text, rationale], index) => ({ id: String(index + 1), text, rationale }));
  return {
    type: Array.isArray(key) ? "multiple" : "single",
    difficulty: settings.scenarioType === "design" ? "advanced" : "intermediate",
    scenarioType: "decision",
    prompt,
    answer: Array.isArray(key) ? key.map(String) : String(key),
    options,
    explanation,
    ...settings
  };
}

function truth(prompt, correct, whyTrue, whyFalse, explanation) {
  return choice(prompt, correct ? 1 : 2, [["True", whyTrue], ["False", whyFalse]], explanation,
    { type: "boolean", scenarioType: "troubleshooting" });
}

function number(prompt, answer, explanation, inputLabel = "Enter a whole number", hint) {
  return { type: "number", difficulty: "beginner", scenarioType: "calculation", prompt, answer,
    tolerance: 0, inputLabel, explanation, hint };
}

const contract = concept(framing, "task-contract", "Inputs, labels and decisions", "problem-contract",
  "A new ticket supplies its text and channel. A reviewer can later assign the urgent label. The model predicts urgency, and the policy decides whether the case joins the review queue. That later label is unavailable when the policy runs.");
contract("renewal", choice("At the moment a customer opens a renewal ticket, which field is a valid model input if the goal is to predict whether it needs billing review?", 2, [
  ["The billing reviewer’s final disposition", "The reviewer records it after the prediction."],
  ["The customer’s message at ticket creation", "The system can read the message at the decision time."],
  ["The queue from which the ticket is ultimately closed", "The closing queue is a downstream outcome."]
], "Write down exactly when the prediction runs, then use fields observable at that time."));
contract("documents", choice("A search service scores documents, then hides unpublished material. Which parts belong to the decision contract? Select all that apply.", [1, 3], [
  ["A score estimates relevance to the query.", "The score expresses the model’s prediction."],
  ["Any document above 0.8 may bypass visibility checks.", "Confidence cannot override a visibility rule."],
  ["The publishing state constrains which results may be displayed.", "The application enforces this requirement."]
], "Explain what the model predicts and what the application is allowed to do with the prediction."));
contract("forecasts", truth("A warehouse forecasts the next day’s demand at closing time. It may use tomorrow’s observed order count during evaluation if that feature will be missing in production.", false,
  "Tomorrow’s observed count would only be available after the decision.", "The evaluation must respect closing-time availability.",
  "Use the future count as the target. Use only eligible closing-time fields as predictors."));
contract("suggestions", choice("A suggested-reply feature predicts a draft response. Users accept only some suggestions. What record best distinguishes the prediction from the final action?", 3, [
  ["The generated text alone", "It records the candidate output without user disposition."],
  ["The acceptance rate alone", "An aggregate loses which output was accepted or edited."],
  ["An event linking a candidate ID and model version to accept, edit, or dismiss", "This captures the proposal and its downstream treatment."]
], "Keep candidate production and user actions as separate events, with a join key and a retention policy."));
contract("refunds", choice("For a proposed refund recommendation, identify the independently verifiable target and the policy output. Select all that apply.", [1, 2], [
  ["A reviewer’s documented eligibility verdict can serve as a label.", "It defines the outcome against stated criteria."],
  ["Sending a case to a reviewer is a policy action.", "The workflow can choose review even with a confident prediction."],
  ["The score is proof that the refund was issued.", "Issuance is a separate action and requires its own audit event."]
], "Define prediction, reference label and executed action separately, then decide how each will be evaluated."));

const approaches = concept(framing, "approach-fit", "Rules, learned behaviour and baselines", "approaches",
  "An explicit refund window can be checked from dates. A routing rule based on one exact phrase misses paraphrases. If examples are available, a learned router is a candidate. Compare it to the existing rule on the same unseen tickets.");
approaches("eligibility", choice("A shipping discount has three published eligibility conditions and every required field is present. What should the team implement first?", 3, [
  ["A neural model trained on prior discounts", "Historical decisions may contain errors or reflect earlier policies."],
  ["A model that estimates the probability that each condition applies from the customer name", "The required fields already encode the conditions directly."],
  ["A deterministic policy with boundary tests", "The specified conditions can be implemented and audited directly."]
], "Use a rule baseline when complete requirements and reliable inputs already exist."));
approaches("phrases", choice("A helpdesk rule matches one approved phrase. Most missed cases use paraphrases, and the team has adjudicated examples. What comparison would justify adding a learned route?", 1, [
  ["Compare both approaches on the same held-out cases and review the added misses, workload and maintenance.", "The comparison measures the relevant benefits and costs under common conditions."],
  ["Compare training accuracy with the old rule’s production acceptance rate.", "The denominators, labels and data differ."],
  ["Retire the rule after finding one compelling paraphrase.", "One example motivates testing without measuring broad trade-offs."]
], "Match evaluation data, labels and measures for the baseline and candidate."));
approaches("repeatable", truth("A frozen classifier returns the same queue for the same input on every run. That behaviour proves the queue mapping was hand-written.", false,
  "A learned model can be deterministic after training.", "Repeatability describes inference while learning describes where the parameters came from.",
  "A frozen learned classifier with deterministic preprocessing and decision logic can return a repeatable result."));
approaches("planning", choice("A route planner estimates travel times from traffic data and prohibits closed roads. Which decomposition fits the two jobs?", 3, [
  ["Learn both travel time and legal access from prior routes.", "Prior behaviour may contain trips before a road closed."],
  ["Use closed-road status to infer every remaining edge’s travel time.", "Availability and travel duration are separate quantities."],
  ["Predict edge travel time and exclude closed roads in the path search.", "The model estimates time while the planner enforces a hard constraint."]
], "Predict uncertain quantities. Apply known operating constraints to the resulting search or decision."));
approaches("review-time", choice("An AI classification service is evaluated against a reviewer-only workflow. It achieves higher decision accuracy but doubles time to resolution. What conclusion does the evidence support?", 2, [
  ["Promote immediately because accuracy improved.", "An accuracy gain leaves resolution cost unresolved."],
  ["Compare quality and delay against the agreed operating thresholds before replacing the workflow.", "Both outcomes affect the decision."],
  ["Keep the original workflow permanently.", "A review threshold or narrower rollout could alter the trade-off."]
], "Use a baseline that measures what matters operationally, with a pre-agreed trade-off."));

const hybrid = concept(framing, "hybrid-policy", "Combining hard rules and predictions", "hybrid-routing",
  "Read the rule in execution order. First check for missing or forbidden inputs. Apply the score threshold only when those checks pass. An explicit fallback makes the final action auditable.");
hybrid("priority-order", choice("What happens when this policy receives a missing region and a score of 0.95?", 1, [
  ["It returns review.", "The first branch returns before the score is considered."],
  ["It returns auto.", "The score branch is never reached for a missing region."],
  ["It throws an error.", "None is checked explicitly and the return terminates the function."]
], "Trace from the first guard and stop as soon as a return executes.", { scenarioType: "code", code:
`def route(region, score):
    if region is None:
        return "review"
    if score >= 0.8:
        return "auto"
    return "review"` }));
hybrid("boundary", choice("Backend QA finds that confidence exactly 0.80 is sent to review even though the declared policy says auto-route at 0.80 or above. Which change resolves the observed bug?", 2, [
  ["Replace the check with confidence == 0.80.", "Scores above the minimum would now be excluded."],
  ["Use confidence >= 0.80 and add tests below, at and above 0.80.", "This matches the inclusive boundary and guards against regressions."],
  ["Lower the threshold to 0.79.", "This admits cases below the specified minimum."]
], "Translate policy wording literally and test both sides of the boundary.", { scenarioType: "debugging" }));
hybrid("critical", choice("For password resets, established policy always requires verified ownership before sending a reset link. Which checks belong before the final send action? Select all that apply.", [2, 3], [
  ["Confirm the classifier prefers the reset queue.", "Routing confidence cannot establish verified ownership."],
  ["Check verified ownership through the trusted account workflow.", "The business guard must hold regardless of predicted intent."],
  ["Route absent or failed verification to the approved fallback.", "Resolve failed preconditions explicitly."]
], "Treat the predicted class as a suggestion and enforce hard preconditions at the action boundary."));
hybrid("unknown-value", choice("A match score arrives as NaN and the router currently compares it directly against its threshold. Which fix creates an auditable missing-score policy?", 3, [
  ["Treat NaN as 1.0 so the pipeline completes.", "A missing score would cause the highest-confidence action."],
  ["Compare NaN directly with itself to confirm it is absent.", "NaN is unequal to itself and an equality check cannot validate it."],
  ["Validate finiteness before comparing and send invalid scores to the documented fallback.", "The path handles invalid data explicitly and can be monitored."]
], "Enforce score validity before deciding which branch handles a prediction.", { scenarioType: "debugging" }));
hybrid("paused", choice("The team pauses auto-routing for one language while investigating errors. Where should the pause be enforced?", 1, [
  ["In the decision service before it executes an automatic action", "The rule can take effect immediately and work independently of the model score."],
  ["Only in the next model training dataset", "A retraining run can take time and its predictions do not enforce a hard pause."],
  ["Only in the analytics dashboard filter", "The dashboard can hide events without changing workflow behaviour."]
], "Implement release controls where the final action is decided, then test that the fallback is reachable."));

const traces = concept(framing, "behaviour-trace", "Tracing behaviour and changes", "routing-example",
  "A person can edit a configured queue rule without changing model parameters. A different input can also change a frozen model’s output. Compare input, model version and policy version before assigning a cause.");
traces("reroute", choice("Identical ticket text receives the same model score before and after a deployment, but the assigned queue changes. Which artifact should the engineer inspect first?", 2, [
  ["The labels used to train the frozen model", "The supplied evidence already holds the score fixed."],
  ["The score-to-queue policy version", "A downstream decision can change with the same model output."],
  ["The training loss chart", "It does not identify a change in downstream queue assignment."]
], "Instrument model output and business action separately to localise a change.", { scenarioType: "troubleshooting" }));
traces("recommendations", truth("A frozen recommender receives a different viewing history after a new click and returns different recommendations. The change can occur during inference with fixed parameters.", true,
  "The inputs can change while model parameters stay fixed.", "New inputs are sufficient to change a frozen model’s prediction.",
  "Verify the model version and the input state before claiming that a click caused retraining."));
traces("skip-code", choice("Which ticket IDs does selected contain?", 3, [
  ["A and C", "The first low score fails the inclusive check, and the second high score qualifies."],
  ["C only", "The case exactly on the inclusive boundary qualifies too."],
  ["B and C", "Both meet the inclusive threshold and the output follows input order."]
], "Test each score in input order. Exactly 0.7 qualifies.", { scenarioType: "code", code:
`tickets = [("A", 0.69), ("B", 0.70), ("C", 0.92)]
selected = [ticket for ticket, score in tickets if score >= 0.70]` }));
traces("reproduce", choice("A user reports yesterday’s model decision cannot be reproduced. Which evidence helps distinguish a changed input from a changed implementation? Select all that apply.", [1, 3], [
  ["The permitted feature snapshot or a regulated reference to it", "The snapshot captures the data actually consumed."],
  ["The current score with no timestamp", "A current score provides no historical context."],
  ["Model, preprocessing and decision policy versions for the event", "Versions identify the code and settings in effect."]
], "Store the minimum permitted trace necessary to reproduce material decisions."));
traces("manual-fallback", choice("An integration switches to a keyword rule when the model times out. The queue mix changes five minutes before any model release. What would best verify the cause?", 2, [
  ["Retraining the model on the last five minutes of tickets", "That changes the system before establishing the original cause."],
  ["Tracing decision source and timeout events for the affected requests", "This tests whether fallback use rose when the queue mix shifted."],
  ["Comparing two unrelated model sizes", "The candidate cause is routing path selection."]
], "Correlate timeouts and the selected path with the actual queue decision.", { scenarioType: "troubleshooting" }));

const scope = concept(framing, "capability-boundary", "Capability boundaries and transfer", "history-and-scope",
  "If support triage was tested only on one product and language, introduce the new product or language in shadow mode. Compare errors and workload on that slice before widening automation.");
scope("product", choice("A classifier meets its error target on consumer accounts. A sales team wants to apply it to enterprise incidents. What release evidence is most relevant?", 2, [
  ["A larger test set of consumer accounts from the same period", "More volume in the source population leaves the target domain untested."],
  ["Reviewed enterprise cases with error and workload breakdowns", "This measures the new distribution and operational impact."],
  ["The same model artifact checksum", "A stable artifact does not establish transfer."]
], "Make capability claims for the evaluated task and population."));
scope("translation", truth("A ticket classifier performs well on English requests. An equally large translated dataset alone establishes safe performance on naturally written messages in the new language.", false,
  "Translation can omit local phrasing and other operational differences.", "Target evaluation needs representative original requests and reviewed labels.",
  "Use translation for an initial probe, then validate on representative traffic."));
scope("broader-task", choice("A system accurately routes installation requests. Which new capability would require an independent evaluation before deployment?", 3, [
  ["Measuring the existing installation routing accuracy again", "This repeats verification of the established capability."],
  ["Recording the version used on each installation case", "This is observability for the same task."],
  ["Generating repair instructions for irregular equipment failures", "This introduces a new task, output and cost of mistakes."]
], "State the task, input distribution, actions and failure costs before extrapolating a reported score."));
scope("shadow", choice("The model will run in shadow mode for a new line of business. Which outputs should be captured before automation? Select all that apply.", [1, 2], [
  ["Its proposed action alongside a reviewer’s reference decision", "This lets the team estimate disagreement and error."],
  ["Review capacity for the actual new queue", "A usable threshold depends on realistic workload."],
  ["A record showing that its decisions already changed customer accounts", "Shadow decisions should be measured without executing the proposed action."]
], "Collect comparable reference decisions and deployment-relevant workload while leaving execution to the current workflow."));
scope("policy-shift", choice("A service moves from suggesting a category to automatically filing it in a regulated queue. Accuracy remains unchanged. What should the change review cover?", 1, [
  ["Consequences of wrong filing, overrides and auditable review for the new action", "The autonomy and error impact have changed."],
  ["Only a rerun of the old accuracy report", "The old metric leaves action-level risk unmeasured."],
  ["Only model size and inference latency", "Those metrics do not establish safe filing behaviour."]
], "Evaluate the system’s decision and impact as well as the prediction."));

const signals = concept(learning, "learning-signal", "Learning signals and problem setup", "learning-signals",
  "Reviewed queues support supervised training. An unlabelled collection can support clustering. Masked words supply targets derived from the input itself. A sequence of actions followed by an outcome can supply a reinforcement signal.");
signals("queues", choice("A support team already has thousands of messages paired with an independently reviewed queue. It wants to predict that same queue for future messages. Which setup fits?", 2, [
  ["Clustering without using labels", "A cluster does not necessarily correspond to a known queue."],
  ["Supervised classification", "A reviewer-assigned label is provided for every training example."],
  ["Reinforcement learning on resolution time", "The proposed task is direct prediction from paired examples."]
], "Choose a paradigm based on the available learning signal and intended output."));
signals("patterns", choice("There is no category scheme for incoming complaints. Researchers want to find groups of similar complaints to review manually. Which starting setup fits?", 3, [
  ["Supervised classification using the final categories", "There are no final categories available yet."],
  ["Reinforcement learning using reward after closure", "Group discovery has no explicit action sequence or reward here."],
  ["Unsupervised clustering followed by human interpretation", "Clustering can surface candidate patterns from unlabelled data."]
], "Inspect whether the resulting clusters reflect useful case similarities before using them in a workflow."));
signals("masked", truth("A system removes spans of text and trains on the original spans as targets. It can use a self-supervised objective even if reviewers never label the documents.", true,
  "The original spans provide automatically derived targets.", "Self-supervision can derive the target from the example.",
  "Track how the targets are constructed. Availability of a target and availability of a human label are different facts."));
signals("few-labels", choice("A team has 300 reviewed cases and 60,000 unreviewed cases. Which proposed workflow qualifies as semi-supervised?", 1, [
  ["Use reviewed labels plus controlled pseudo-labels on part of the unreviewed data, and evaluate on fresh human labels.", "Both labelled and unlabelled examples inform learning."],
  ["Train only on the 300 reviewed cases and use the rest as statutory archives.", "Only labelled cases contribute to learning."],
  ["Discard the labels and cluster the unreviewed cases.", "Unsupervised discovery does not use the reviewed training labels."]
], "Check whether the labelled and unlabelled sets both influence training. Validate pseudo-label errors independently."));
signals("sequential", choice("A simulator lets a service choose queues over many turns. An early choice affects later backlogs and reward depends on total wait at the end. Which approach addresses the stated feedback structure?", 2, [
  ["Ordinary classification from existing queue labels", "The task describes delayed consequences and supplied no expert actions."],
  ["Reinforcement learning with states, actions and delayed rewards", "It can optimise a policy over sequential consequences within the simulator."],
  ["Clustering queue names by spelling", "Spelling groups do not represent action consequences."]
], "Use the simulator to separate policy exploration from execution on operational traffic."));

const changes = concept(lifecycle, "model-lifecycle", "Fitting, inference and retraining", "lifecycle",
  "Training produces a versioned artifact. Each inference uses one artifact with current inputs. Feedback is recorded separately and may become labelled training data. Evaluated promotion determines which version serves future requests.");
changes("feedback", choice("After an inference, a reviewer corrects the predicted queue. The service has no online update logic. What is the immediate effect on the model?", 2, [
  ["The correction directly changes the parameters.", "A stored label alone does not update an artifact."],
  ["The parameters stay fixed. The correction can enter a later training dataset.", "Recording feedback and fitting parameters are separate steps."],
  ["The model must discard the correction.", "The event can still supply useful future evidence."]
], "Trace the feedback record through validation, training, evaluation and promotion."));
changes("cutoff", choice("An engineer raises the review cutoff from 0.6 to 0.8 using the same frozen artifact and features. A case scores 0.7 under both policies. Which change should the trace show?", 3, [
  ["Every probability must be recomputed from new weights.", "Weights stay fixed."],
  ["The input labels are changed to match the new cutoff.", "Independent labels should stay fixed."],
  ["The case's policy action changes while its score stays fixed.", "The cutoff is applied downstream of the score."]
], "Log the artifact version and policy cutoff independently."));
changes("rebuild", choice("A retraining job produces candidate B every Sunday. Which steps form a release evidence trail covering B’s selection and whether it serves on Monday? Select all that apply.", [1, 3], [
  ["Record the evaluation and promotion decision for B.", "This establishes the selected artifact and why it was promoted."],
  ["Count successful training jobs.", "A job can finish while an older artifact remains deployed."],
  ["Verify live inference events record artifact B.", "This establishes what is actually serving."]
], "Separate artifact creation, selection, deployment and serving verification."));
changes("vocabulary", choice("During training the feature builder assigned code 7 to billing. A serving process rebuilds that mapping on startup and assigns code 7 to shipping. What is the best fix?", 1, [
  ["Version and load the exact fitted mapping with the model.", "The feature semantics then match the training artifact."],
  ["Send more requests before comparing outputs.", "Traffic volume cannot correct inconsistent feature meaning."],
  ["Raise the decision threshold to hide the irritating predictions.", "A threshold does not repair feature misalignment."]
], "Treat fitted preprocessing as part of the inference contract.", { scenarioType: "debugging" }));
changes("tuning", choice("A teammate calls the number of training epochs a learned parameter. Which correction best applies to a run that sets it before training?", 2, [
  ["Both the epoch count and fitted weights are selected from a production request.", "Neither is chosen by an ordinary inference request."],
  ["The epoch count is a training setting. The fitted weights result from updates on training examples.", "This separates a hyperparameter from learned parameters."],
  ["The fitted weights are hyperparameters because they are saved.", "Persistence does not decide whether a value was learned."]
], "Ask who sets the value and whether fitting changes it."));

const validation = concept(lifecycle, "evaluation-split", "Data splits and leakage", "validation",
  "Keep future cases out of fitting and tuning. If several rows come from one incident, keep those rows together. Fit preprocessing on training data and apply the same fitted transform to validation and test data.");
validation("follow-ups", choice("A ticket incident can generate several nearly identical follow-up messages. Production will receive new incidents. How should a split represent that?", 2, [
  ["Randomise individual messages across sets.", "Follow-ups from the same incident can leak wording across the split."],
  ["Assign all messages from an incident to the same set.", "This measures generalisation to unseen incidents."],
  ["Use the same incident in all sets so each sees all variants.", "The model could learn incident identifiers instead of general patterns."]
], "Match the independent split unit to the entity that will be new at serving time."));
validation("forecast", choice("The project predicts tomorrow’s volume. Which data belongs in training for a held-out January replay?", 3, [
  ["The preceding December and following February", "February observations would not exist in the replay."],
  ["All days shuffled before assigning a split", "Random ordering ignores the time-dependent availability of information."],
  ["Data available before January, with settings selected before the held-out replay", "This represents the chronology of deployment."]
], "Evaluation should recreate the information available at each historical decision point."));
validation("target", choice("A target says whether a ticket breached its resolution deadline. Which candidate feature creates leakage if predicting at ticket intake?", 1, [
  ["The eventual resolution timestamp", "The timestamp is recorded after intake and directly informs the outcome."],
  ["The published service tier at intake", "The tier already exists when the system predicts."],
  ["The intake time of day", "This feature is observable when the prediction is made."]
], "Check both feature availability and whether it encodes information derived from the outcome."));
validation("missing", truth("Fitting a median imputer using the held-out rows before splitting still gives an independent held-out evaluation because it never reads their labels.", false,
  "The held-out feature distribution influenced preprocessing.", "Fit the median on training only and reuse it for held-out rows.",
  "Treat transformations that estimate statistics as fitted components."));
validation("repeated-tests", choice("A team chooses among ten thresholds by running each on the sealed test set and reports the best result on that set. What is its best repair?", 3, [
  ["Keep the reported maximum as the independent test estimate.", "Choosing the maximum used the test data to make a decision."],
  ["Increase the threshold grid and run it again on the same test set.", "This adds choices fitted to the same evaluation set."],
  ["Choose thresholds on a validation set and check the selected threshold once on a fresh test set.", "This restores independence between selection and final measurement."]
], "Treat all decisions guided by a dataset as a form of tuning."));

const threshold = concept(models, "threshold-arithmetic", "Thresholds and selected cases", "threshold-example",
  "For scores of 0.92, 0.80 and 0.79 at a cutoff of 0.80 inclusive, compare each score separately. The first two qualify and the last fails, for two selections.");
const thresholdCases = [
  ["cutoff-08", [74, 80, 81, 63, 56], 80],
  ["cutoff-06", [63, 60, 98, 59, 43, 72], 60],
  ["cutoff-09", [84, 92, 90, 78, 77, 86], 90],
  ["cutoff-07", [71, 68, 86, 70, 93, 57], 70],
  ["cutoff-05", [52, 38, 50, 41, 44], 50],
  ["cutoff-04", [40, 38, 37, 41, 68, 99, 51], 40]
];
const decimal = (value) => (value / 100).toFixed(2);
for (const [id, scores, cutoff] of thresholdCases) {
  const qualifies = scores.filter((score) => score >= cutoff);
  threshold(id, number(`Scores are ${scores.map(decimal).join(", ")}. How many cases qualify if the cutoff is ${decimal(cutoff)} inclusive?`,
    qualifies.length, `The qualifying scores are ${qualifies.map(decimal).join(", ")}. A score equal to the cutoff qualifies. Count the ${qualifies.length} qualifying scores.`, undefined, "Mark every score below the cutoff, then count the remaining entries."));
}

const implementation = concept(models, "threshold-implementation", "Debugging threshold code", "threshold-implementation",
  "Test values below, equal to and above the cutoff, then test a missing score. Apply validation before comparison. Keep the number of classified cases explicit when reporting the result.");
implementation("inclusive", choice("How many records does this function flag?", 2, [
  ["1", "The value exactly equal to cutoff also qualifies."],
  ["2", "0.8 and 0.9 meet the inclusive cutoff."],
  ["3", "0.79 is below 0.8."]
], "The generator emits 1 for each qualifying score and skips the rest. The sum is 2.", { scenarioType: "code", code:
`def count_flagged(scores, cutoff):
    return sum(1 for score in scores if score >= cutoff)

count_flagged([0.79, 0.8, 0.9], 0.8)` }));
implementation("missing-code", choice("What happens when the function runs on scores [0.71, None, 0.82]?", 3, [
  ["It returns 2 after skipping None.", "The code contains no missing-value guard."],
  ["It returns 1 and stops at None.", "A generator drives sum through the input, so an error interrupts evaluation."],
  ["It raises TypeError during the comparison with None.", "Python cannot order None and a float with >=."]
], "Validate the type and finiteness of each score before comparing.", { scenarioType: "code", code:
`def count_flagged(scores):
    return sum(1 for score in scores if score >= 0.7)` }));
implementation("inverted", choice("A debugger reports that this policy sends low-score cases to the automatic path, despite an agreement to automate scores of 0.85 or greater. Which correction satisfies the agreement?", 1, [
  ["Use score >= 0.85 in the auto condition.", "This includes the threshold and high scores."],
  ["Use score > 0.85 in the auto condition.", "A score exactly on the threshold would still go to review."],
  ["Use score <= 0.84 in the auto condition.", "This still moves the lowest-scoring cases directly to automation."]
], "Translate the intended inequality before editing how the scorer or cutoff is configured.", { scenarioType: "debugging",
  code: 'action = "auto" if score < 0.85 else "review"' }));
implementation("alignment", choice("A report zips scores with labels. Scores has three entries but labels has two. What change prevents the final case from silently disappearing?", 2, [
  ["Sort scores before pairing.", "Sorting can break pairing and does not prevent truncation."],
  ["Require aligned case IDs and use zip(strict=True) when equal length is part of the contract.", "Explicit alignment protects meaning and strict zip detects a length error."],
  ["Round the scores before zipping.", "Rounding affects comparisons and leaves length mismatch untouched."]
], "A denominator should correspond to the intended set of cases. Default zip stops at the shorter input.", { scenarioType: "debugging" }));
implementation("empty", choice("The review rate code divides selected by total. A new shift has zero incoming requests. What should the report record?", 3, [
  ["100% reviewed", "There is no observed review opportunity."],
  ["0% reviewed, with no denominator shown", "This makes an undefined rate resemble a measured zero."],
  ["A rate marked unavailable and the observed denominator of zero", "This distinguishes an empty window from a real zero rate."]
], "Guard the division and keep selected and total counts so readers know whether a rate is defined.", { scenarioType: "debugging" }));

const errors = concept(oversight, "error-accounting", "Error counts and consequences", "error-costs",
  "If 12 cases truly need review and the model flags 9 of those 12, the missed count is 12 minus 9, or 3. If 15 cases were flagged in total, 15 minus 9, or 6, are unnecessary reviews.");
for (const [id, actual, flagged, caught, asksMisses] of [
  ["evening", 6, 10, 6, true], ["weekend", 12, 11, 8, true], ["early", 8, 15, 7, false],
  ["launch", 17, 19, 12, true], ["holiday", 9, 13, 8, false], ["daytime", 11, 12, 6, false]
]) {
  const total = asksMisses ? actual : flagged;
  errors(id, number(`Reviewers label ${actual} tickets urgent. The policy flags ${flagged} tickets, including ${caught} of the urgent ones. How many ${asksMisses ? "urgent tickets are missed" : "non-urgent tickets are flagged"}?`,
    total - caught, `Start from the ${total} ${asksMisses ? "actually urgent" : "flagged"} tickets and remove the ${caught} flagged urgent tickets. ${total} − ${caught} = ${total - caught}.`, undefined, "Decide which total contains the cases you are asked to count."));
}

const capacity = concept(oversight, "review-budget", "Selective automation and review capacity", "selective-automation",
  "A route that flags 10 cases cannot fit a six-review shift. Measure how many urgent cases survive the proposed cutoff and how many cases are deferred. Check the worst shifts as well as the average.");
capacity("slots", number("A policy sends 14 cases to review and the team can finish 9 per shift. With no initial backlog or extra staff, how many of these cases remain?", 5,
  "The team finishes 9 of 14 cases. Subtract 9 from 14 to get a backlog of 5 cases."));
capacity("bursts", choice("An alert model generates 90 reviews each week. Staff can review 20 per day on five working days, but one day has 50 arrivals. What should the release gate check?", 2, [
  ["Only the weekly average.", "Ninety fits weekly capacity while hiding the daily surge."],
  ["Daily arrivals, queue age and configured overflow handling", "Burst workload can create a backlog with significant delay."],
  ["Only the average model score", "It neither measures incoming reviews nor the wait."]
], "Operating capacity applies over a defined window. Inspect the tail of each queue’s workload."));
capacity("cuts", choice("Both settings use the same model. A flags 11 cases and misses 1 urgent case. B flags 7 and misses 3. At most 8 cases can be reviewed and at most 2 urgent cases may be missed. Which passes?", 3, [
  ["A only", "A exceeds the capacity of 8."],
  ["B only", "B exceeds the missed-urgent maximum of 2."],
  ["Neither", "Each setting violates a different release constraint."]
], "Check every named constraint independently and do not promote until a feasible workflow is tested."));
capacity("deferred", truth("A deference policy says the model may abstain. If deferred requests wait for a human, the deferred requests contribute to review workload.", true,
  "Abstention sends work to another queue when the policy requires review.", "Human review remains an operational cost.",
  "Include both model actions and the fallback in budget and outcome measurements."));
capacity("shared", number("Queue A contributes 8 reviews and queue B contributes 11 in a shift. The queues share 16 review slots. How many cases exceed capacity?", 3,
  "The two queues create 8 + 11 = 19 reviews. Subtract the 16 shared slots to obtain 3 excess cases."));

const humans = concept(oversight, "human-oversight", "Human review and accountability", "human-oversight",
  "A reviewer needs evidence, authority to override and enough time to act. Record the final decision with limited data. Sample automatically accepted cases because reviewing flagged cases alone leaves misses unmeasured.");
humans("rubber-stamp", choice("Every reviewer sees a preselected approval and must justify a rejection within three seconds. What change best addresses the observed rubber stamping?", 1, [
  ["Provide evidence, time to decide and an accessible override.", "This gives reviewers means and authority to act."],
  ["Add a larger approve button.", "It makes agreeing easier without supporting independent judgement."],
  ["Only measure throughput.", "It cannot show whether reviewers catch bad recommendations."]
], "Review works as a safety control when the human can inspect and change the outcome."));
humans("blind-spot", choice("The only labelled tickets are the ones the model flagged. Which evaluation change helps estimate urgent tickets that slipped through?", 3, [
  ["Relabel the same flagged tickets repeatedly.", "This improves agreement inside the selected queue only."],
  ["Use model confidence as the reference label.", "The system cannot independently discover its own missed labels this way."],
  ["Sample unflagged tickets and label them independently.", "Misses occur in the unflagged population."]
], "Collect evidence on both sides of the policy boundary.", { scenarioType: "design" }));
humans("trace", choice("A reviewer overrides a suggested result. Which facts belong in an auditable event? Select all that apply.", [1, 2], [
  ["The final action and a documented reason", "This explains the disposition taken."],
  ["The model or policy version and an approved reference to the case", "This connects the decision to its conditions without copying every input."],
  ["A full duplicate of every customer field by default", "Unnecessary sensitive fields increase data exposure."]
], "Capture enough for review with appropriate access controls and data minimisation."));
humans("owner", truth("A model defers an urgent decision but no team owns the deferred queue. This deferral alone provides a verified human safety control.", false,
  "Deferral only moves the pending work to another state when nobody owns it.", "A control requires someone able and responsible to act.",
  "Define an owner, response window and overflow route. Test that reviewing and overriding are feasible."));
humans("disagreement", choice("Two reviewers frequently disagree about whether a case is urgent. What change improves the reference labels before tuning?", 2, [
  ["Automatically label all disagreements non-urgent.", "This embeds an unvalidated decision rule in the reference data."],
  ["Clarify the rubric and adjudicate a sample of disagreements.", "This reveals ambiguous cases and makes the label definition more consistent."],
  ["Use the model’s predicted class as final adjudication.", "This makes evaluation circular."]
], "Treat reference labels as an engineering artifact. Measure and improve their agreement."));

const monitoring = concept(oversight, "monitoring-slices", "Monitoring shifts and subgroups", "monitoring",
  "An aggregate can hide a small group. Report its numerator and denominator, then compare versions on that slice. Inspect whether its input mixture changed and audit errors before changing the model.");
monitoring("mix", choice("Overall accuracy looks stable after adding a language, but its share of traffic is 3%. What report is most useful?", 3, [
  ["Only the total number of requests", "Volume cannot expose the group’s error rate."],
  ["Only aggregate accuracy for a longer window", "A small affected slice can remain diluted."],
  ["Per-language error counts and rates with sample sizes", "This enables inspection of the new slice and its evidential limits."]
], "Define deployment-relevant slices before comparing aggregate changes."));
monitoring("pending", choice("Labels arrive with a two-day delay. Which indicator is usable during today’s shift and still clearly distinct from measured prediction accuracy?", 1, [
  ["Missing feature rate by channel", "It is observable immediately and can signal input problems."],
  ["True false-negative rate for the full current shift", "Its denominator requires reference labels that have not yet arrived."],
  ["Resolved test accuracy for each unlabelled production case", "Correctness cannot be established merely by observing the prediction."]
], "Use immediate health indicators to triage and delayed labels to measure quality."));
monitoring("possible-drift", truth("A drop in mean confidence proves actual accuracy dropped by the same amount, even before any outcomes are reviewed.", false,
  "Confidence and accuracy are distinct measurements.", "Changed score distributions warrant investigation but do not establish accuracy.",
  "Compare feature, score and action changes first, then use independent labels to measure error."));
monitoring("denominator", number("A new category has 2 observed errors in 10 reviewed cases. What percentage of the reviewed cases were errors? Enter a number without the percent sign.", 20,
  "2 ÷ 10 = 0.2. Multiply by 100 to express this as 20%. The denominator counts only the reviewed cases.", "Percentage"));
monitoring("rollback", choice("The escalation miss rate exceeds its release guardrail in one queue. Which action best preserves evidence and controls impact?", 2, [
  ["Remove the affected queue from dashboards.", "This hides the failure and leaves exposure untouched."],
  ["Invoke the tested fallback for that queue and preserve versioned traces for diagnosis.", "This reduces exposure while retaining evidence."],
  ["Wait for a new training release while continuing unchanged.", "A new release is slower than the specified guardrail response."]
], "Complete the incident action and verify fallback coverage. Then isolate the cause with comparable data.", { scenarioType: "troubleshooting" }));

const quality = concept(oversight, "evaluation-code", "Evaluation implementation and checks", "evaluation-implementation",
  "Walk each row using the truth first and the predicted flag second. An urgent case with a false flag is a miss. Validate alignment and examine the set of four counts before turning them into a rate.");
quality("counts", choice("What integer is assigned to missed?", 2, [
  ["0", "The second pair records an urgent case predicted false."],
  ["1", "Only the second pair satisfies both conditions."],
  ["2", "The third case is a false alarm, and the first is correct."]
], "Read each pair as actual urgency followed by predicted urgency.", { scenarioType: "code", code:
`cases = [(True, True), (True, False), (False, True)]
missed = sum(1 for actual, predicted in cases if actual and not predicted)` }));
quality("swapped", choice("This program intends to count false negatives. What is wrong?", 1, [
  ["It counts false positives because the actual case is false and the prediction is true.", "The intended condition is actual and not flag."],
  ["It counts true negatives because neither condition can pass.", "The condition selects predicted true."],
  ["It works whenever there is at least one case.", "Its two conditions are reversed for a false negative."]
], "Test the asymmetric cases independently. A balanced fixture with equal kinds of error can conceal the swap.", {
  scenarioType: "debugging", code: "misses = sum(1 for actual, flag in cases if not actual and flag)" }));
quality("empty", choice("Which test cases would expose a false-negative counter whose output is always zero? Select all that apply.", [2, 3], [
  ["An empty list", "The correct result is also zero."],
  ["One urgent ticket that is unflagged", "The correct result is one."],
  ["Three urgent tickets, two unflagged and one flagged", "The correct result is two."]
], "Use fixtures with non-zero expected counts, then add boundary and other error cases.", { scenarioType: "design" }));
quality("summation", number("Independent evaluation reports 18 true positives, 4 false negatives, 7 false positives and 21 true negatives. How many examples were evaluated?", 50,
  "Each case belongs to one category. Add 18 + 4 + 7 + 21 = 50."));
quality("missing-labels", choice("Unlabelled cases are represented by None. The evaluator treats every falsey label as non-urgent. Which fix preserves the intended denominator?", 3, [
  ["Treat None as urgent.", "An unknown reference is still not an observed class."],
  ["Drop all rows predicted non-urgent.", "This conditions the denominator on the prediction."],
  ["Validate labels, separately count unknowns, and compute labelled error counts only on resolved cases.", "This separates data availability from true negative labels and keeps the reported population clear."]
], "Missing reference data should have an explicit path before confusion counts are updated.", { scenarioType: "debugging" }));

const authors = { concept, choice, truth, number };
addIntroTypes(authors);
addLifecycleModels(authors);
addRisks(authors);
addExistingConceptVariants({ variants, choice, truth, number });

export const phase01Bank = { version: 2, concepts, questions };

const forTopic = (id) => Object.keys(concepts).filter((key) => concepts[key].topic === id);
const lessonScope = (id, title, counts) => ({ id, concepts: forTopic(id), perConcept: 2, pass: 0.8, title, counts });

export const phase01Scopes = [
  lessonScope(framing, "Introduction to AI assessment"),
  lessonScope(learning, "Types of Machine Learning assessment"),
  lessonScope(lifecycle, "Machine Learning Lifecycle assessment"),
  lessonScope(models, "Models, Parameters and Algorithms assessment"),
  lessonScope(oversight, "Limitations, Risks and Responsible AI assessment", { "error-accounting": 1, "monitoring-slices": 1 }),
  { id: "01-ai-fundamentals", concepts: Object.keys(concepts), perConcept: 1, pass: 0.8, title: "AI Fundamentals cumulative assessment" }
];

const earlierTopics = [
  [framing, ["task-contract", "approach-fit", "hybrid-policy", "behaviour-trace", "capability-boundary"]],
  [learning, ["learning-signal", "model-lifecycle", "evaluation-split", "threshold-arithmetic", "threshold-implementation"]],
  [oversight, ["error-accounting", "review-budget", "human-oversight", "monitoring-slices", "evaluation-code"]]
];

export const phase01PreviousEdition = {
  id: "01-three-lesson-edition",
  bankVersion: 1,
  lessons: earlierTopics.map(([id]) => ({ id })),
  splits: [{ from: learning, to: lifecycle }, { from: learning, to: models }],
  scopes: [
    ...earlierTopics.map(([id, concepts]) => ({ id, concepts, perConcept: 2, pass: 0.8 })),
    { id: "01-ai-fundamentals", concepts: earlierTopics.flatMap(([, concepts]) => concepts), perConcept: 1, pass: 0.8 }
  ]
};

export const phase01Practical = {
  title: "Implement and defend a support triage policy",
  prompt: "Implement the policy in Python using case IDs, reference urgency and a finite score between zero and one. Route scores at or above a chosen cutoff for review, and record invalid scores separately. Evaluate misses, false alarms and workload. Compare two cutoffs on the same cases, then recommend a rollout decision with an explicit review budget.",
  cases: `# Case ID, independently reviewed urgency, model score
cases = [
    ("A", True, 0.70),
    ("B", False, 0.80),
    ("C", True, 0.90),
    ("D", False, 0.40),
    ("E", True, 0.79),
    ("F", True, None),
]`,
  constraint: "Compare cutoffs 0.70 and 0.80. The team can review three cases per shift, including invalid-score cases. The rollout may miss at most one eligible urgent case in this fixture.",
  rubric: [
    "Interfaces and validation · Preserve case IDs. Reject duplicate IDs, invalid scores and non-Boolean reference labels, or track them separately with an explicit exclusion count.",
    "Correctness · Check cutoff equality, one missed urgent case, one false alarm and a fixture with no cases. Keep count denominators visible.",
    "Fair comparison · Use the same eligible cases for both policies. Report missed urgent cases and review workload separately. Discuss the effect of excluded cases.",
    "Operational decision · Specify who handles invalid and deferred cases, when to stop rollout, and which outcomes require new evidence."
  ],
  workedDecision: "At 0.70, A, B, C and E are flagged. There are zero misses and one false alarm among the five valid cases. Handling F separately brings the workload to five reviews. At 0.80, B and C are flagged, so there are two misses, one false alarm and three reviews including F. The first cutoff exceeds capacity. The second exceeds the miss limit. Keep staff routing and replay a revised policy on labelled shifts before changing the workflow."
};
