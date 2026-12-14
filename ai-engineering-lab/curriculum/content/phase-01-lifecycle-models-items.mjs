const lifecycle = "ai-ml-lifecycle";
const models = "ai-models-and-training";

export function addLifecycleModels({ concept, choice, truth, number }) {
  const prepare = concept(lifecycle, "data-preparation", "Collection, cleaning and preprocessing", "data-preparation",
    "If 16 exported rows include one identical copy and one pending urgency label, the labelled fixture has 16 − 1 − 1 = 14 usable examples. Keep the pending case visible in collection counts. A missing feature can still belong to a labelled row.");

  prepare("clashing-exports", choice("Two exported rows share a case ID. One marks it urgent, the other routine. Both claim to be independently adjudicated. What should the cleaner do?", 3, [
    ["Keep the newest export as the label.", "A later export timestamp can reflect a rerun of the same job and says nothing about the correctness of the label."],
    ["Treat the routine version as stronger evidence.", "Neither label is justified by the conflict alone."],
    ["Isolate the conflict and send both versions to adjudication.", "This preserves the evidence and prevents an arbitrary target from entering training."],
    ["Use both as separate examples.", "This gives one underlying case extra weight and can contaminate a split."]
  ], "An identical repeat can be collapsed. A conflict needs review under the label rubric.", { hint: "Separate repeated export from conflicting reference data." }));

  prepare("backlog", choice("The day shift has a high proportion of pending reviews. Which evaluation report best avoids turning the backlog into model evidence?", 1, [
    ["Report labelled error counts and the pending-label count by shift.", "This keeps observed errors separate from missing reference outcomes."],
    ["Treat pending cases as correct when the model score is high.", "Confidence comes from the candidate and cannot supply an independent label."],
    ["Treat the pending rows as routine cases.", "A pending label does not establish that the case is routine."],
    ["Report the accuracy only for the whole week and omit review status.", "The aggregation hides the shift-dependent missingness."]
  ], "Track the denominator of labelled cases and where reference coverage is incomplete.", { hint: "Ask whether the truth about a pending case has arrived." }));

  prepare("coverage", choice("The product team expects to serve email, chat and phone transcripts. The cleansed training export contains only recent chat tickets. What should the team do before making a three-channel release claim?", 4, [
    ["Remove chat-specific columns and assume channels are now equivalent.", "Removing a field does not add missing examples or represent how people describe problems elsewhere."],
    ["Copy some chat rows into the other channel categories.", "Copied examples have no evidence about the target channels and create duplicates."],
    ["Tune the classifier until the chat validation accuracy meets the gate.", "A chat-only validation score does not measure performance on other channels."],
    ["Collect and independently review email and transcript cases, and report results by channel.", "New target-channel data lets the team evaluate representativeness and errors."]
  ], "A clean dataset can be narrow. Match collection and evaluation to the intended population.", { scenarioType: "design" }));

  prepare("negative-count", choice("A record claims −1 failed checks. The producer has no documented negative code. What is a defensible way to prepare it?", 2, [
    ["Map −1 to zero and suppress the error.", "Zero is an observed absence of failures and differs from an invalid number."],
    ["Reject or quarantine the malformed measurement and investigate its source.", "This preserves the distinction between a real count and a broken schema."],
    ["Fit a median using −1 so the model learns to cope with it.", "This makes invalid measurements influence a fitted transform."],
    ["Convert −1 to 1 because the unit is an integer count.", "Changing sign invents a valid-looking but unobserved value."]
  ], "Check data meaning and ranges before using values to fit or evaluate a pipeline.", { hint: "What would the zero value assert about the real intake event?" }));

  prepare("late-label", truth("A later independent incident review can provide the target for an arrival-time model even if the review did not exist at arrival.", true,
    "The review can establish the outcome the earlier prediction was meant to estimate.",
    "The availability constraint applies to prediction features. Outcomes can be observed later.",
    "Keep the later reviewed urgency as a label and exclude it from the arrival-time feature payload."));

  prepare("median", number("Observed training counts are 1, 3, 5 and 9. A new valid record has a missing count. What value would a median imputer fitted only on training use?", 4,
    "The list has four entries. The middle pair is 3 and 5, so the median is (3 + 5) ÷ 2 = 4.", "Replacement count", "Locate the two centre positions after sorting."));

  prepare("replay-coverage", number("An export has 33 rows. Four are identical repeats of existing rows. Of the remaining records, six have pending urgency labels. How many rows can contribute to a labelled replay?", 23,
    "There are 33 − 4 = 29 unique rows and 29 − 6 = 23 independently labelled rows.", "Number of rows", "Count unique rows first, then remove pending targets from the labelled denominator."));

  prepare("contract-before-export", choice("A team has been asked to collect data to improve support. Which definition lets the team decide what historical records to collect?", 1, [
    ["At ticket arrival, predict whether it qualifies for urgent review under the published rubric, and compare misses and review capacity with the current workflow.", "This specifies the prediction time, reference target, action and baseline comparison."],
    ["Collect every available ticket field before deciding how the system will be used.", "Without the decision contract, the team cannot identify legitimate inputs or outcomes."],
    ["Collect only resolved urgent tickets to keep the training data relevant.", "Routine tickets and other arrival types are necessary for learning and evaluating the intended distinction."],
    ["Use count of finished tickets as both a feature and a complete measure of success.", "The count leaves customer urgency and review trade-offs undefined."]
  ], "Define the decision and outcomes before paying to collect and review records.", { scenarioType: "design" }));

  prepare("snapshot-mismatch", choice("An engineer joins ticket features to the latest mutable customer profile. The profile sometimes changes after intake. How should historical features be collected?", 3, [
    ["Keep the latest profile because it has fewer missing fields.", "The values may include later information that would not have been known during the original decision."],
    ["Use only examples whose outcomes were accurate on the final model.", "This conditions collection on the candidate's later success."],
    ["Replay the version of each profile that was available at the ticket's prediction time.", "Reconstruction must respect the same information boundary as inference."],
    ["Use a randomly selected current customer profile for each row.", "This breaks the relationship between the feature and the case."]
  ], "Preserve the arrival-time snapshot or an allowed reproducible reference to it.", { hint: "Use the profile state that the live intake service could have read." }));

  const features = concept(lifecycle, "feature-choices", "Feature engineering, selection and availability", "feature-choices",
    "Count failures from checks present at arrival to create a feature. Compare the version with this count and a version without it on the same validation data to select inputs. The final resolved incident ID is a later outcome, so a model cannot use it at arrival.");

  features("operations-count", choice("Which proposed change creates a new feature using only information available when the triage service predicts?", 2, [
    ["Keep only the current product, region and ticket priority columns.", "This selects existing inputs without creating the requested derived value."],
    ["Count failures in the submitted check results.", "The count is derived from the arrival payload."],
    ["Add the ID of the incident the response team eventually associates with the case.", "That information does not exist at decision time."],
    ["Add each case's eventual review time and fill it with zero at serving.", "The two environments would supply features with different meanings."]
  ], "Feature engineering constructs inputs, and legitimate input construction respects the prediction time.", { hint: "Look for a derivation that can be replayed from the arrival payload alone." }));

  features("channel-cost", choice("An arrival channel field raises validation accuracy by 0.1 percentage points but introduces significant latency. Which comparison helps decide whether to keep it?", 4, [
    ["Use the model with the channel because any accuracy gain is decisive.", "This ignores measured serving cost and the uncertainty of a small gain."],
    ["Use training scores for both models because training has more rows.", "Training estimates cannot independently measure transfer."],
    ["Inspect the strongest weighted coefficient and ignore review workload.", "A coefficient alone cannot establish the workflow trade-off."],
    ["Compare held-out validation errors by channel and latency using the same cases and release limits.", "This measures quality, disparity and cost under common conditions."]
  ], "Feature selection trades off generalisation, operational cost and coverage.", { scenarioType: "design" }));

  features("frozen-replacement", choice("The training pipeline fills missing failure counts with 3. A serving implementation substitutes zero. What verification catches the issue directly?", 1, [
    ["Replay the same missing-count cases through both feature builders and compare the values passed to the model.", "This isolates preprocessing skew before the prediction is affected."],
    ["Compare weekly request volumes across training and serving.", "Volume does not show how either builder represents the same input."],
    ["Tune training until it fits the serving decisions made last week.", "This may hide the mismatch while leaving preprocessing inconsistent."],
    ["Increase the model size and check the held-out score again.", "Capacity changes cannot fix a broken feature contract."]
  ], "A training-serving parity test runs common examples through both entry points.", { scenarioType: "debugging" }));

  features("age", choice("The team adds age since the last failed check. Which pair of definitions keeps offline and live feature meaning consistent?", 3, [
    ["Offline days since last failure, live hours since last failure.", "The units differ even if both calculations use a valid timestamp."],
    ["Offline age at export time, live age at request time.", "The same historical case would have a different value depending on export date."],
    ["Offline and live minutes since the last known failure at the prediction time.", "Both use the same unit, known event and temporal boundary."],
    ["Training age since the next failure, live age since the last failure.", "The training feature uses future information and has a different meaning."]
  ], "Define the clock, units and window as part of the feature contract.", { hint: "A historical replay should reproduce what one live request could know." }));

  features("select-and-build", choice("Which changes are feature selection? Select all that apply.", [1, 4], [
    ["Remove an unstable internal case ID from the candidate features.", "This removes an available input."],
    ["Turn a list of results into one failed-check count.", "This derives a new feature."],
    ["Convert a timestamp into local hour.", "This transforms a feature."],
    ["Keep only the input set with the best validated cost–quality trade-off.", "This chooses which built inputs the model uses."]
  ], "Construction gives each feature meaning. Selection chooses which constructed inputs enter the model."));

  features("imputer-order", choice("In a replay, which one-line change keeps held-out records from deciding how missing values are filled?", 2, [
    ["Use median(validation) as the replacement.", "This would still fit the replacement on holdout data."],
    ["Use the median of observed training counts and pass the saved value to every transform.", "Only training supplies the fitted statistic."],
    ["Compute independent medians for training and serving batches.", "This allows identical inputs to be represented differently by batch."],
    ["Set the median once using every available row before splitting.", "The test and validation sets still influence the fitted value."]
  ], "A preprocessing statistic is learned state. Fit it on training rows and reuse it.", { scenarioType: "debugging" }));

  features("proxy", choice("A language field valid at intake improves overall routing quality, but validation shows more missed urgent cases in that language. How should the candidate be assessed?", 3, [
    ["Keep it because intake availability is the only test a feature needs.", "Availability establishes feasibility, while subgroup outcomes establish suitability."],
    ["Keep it if its value is numeric before reaching the model.", "Representation does not resolve the outcome disparity."],
    ["Compare models with and without it under matched subgroup error and workload gates.", "A controlled comparison measures the effect of retaining the feature and exposes trade-offs."],
    ["Conclude the language caused urgency because the aggregate accuracy rose.", "Predictive association is not causal evidence."]
  ], "Review whether the feature helps the intended use, both overall and within relevant groups.", { scenarioType: "design" }));

  features("missing-marker", choice("A mobile intake form does not report a failed-check count. Counts are available on desktop, including legitimate zeros. How can preprocessing preserve the distinction?", 4, [
    ["Replace missing with zero and discard the original presence information.", "This makes a missing measurement indistinguishable from a known zero."],
    ["Replace zero values with the overall median.", "This mutates valid observations while leaving missingness ambiguous."],
    ["Convert every count to text regardless of availability.", "Changing representation alone does not encode why the measurement is absent."],
    ["Use a separate missing-value marker and validate any fitted replacement on the target channel.", "This keeps the feature semantics visible and provides a way to evaluate the design."]
  ], "Absence of a measurement and a measurement with value zero can lead to different decisions.", { hint: "Imagine what the model sees in a genuine zero and a missing case." }));

  features("identifier", choice("On a random message-level validation split, account ID improves accuracy. The system must predict for previously unseen organisations. Which experiment gives a useful reason to retain the field?", 2, [
    ["Raise the model capacity until it predicts every training account correctly.", "This improves the ability to memorise known accounts while leaving the requested transfer unmeasured."],
    ["Compare with and without the field on validation groups containing accounts absent from training.", "The grouped split represents the required distinction and reveals whether the field transfers."],
    ["Copy a sample of unseen account IDs into training to equalise the category vocabulary.", "The holdout would stop representing unseen accounts."],
    ["Measure how frequently IDs are nonempty.", "Availability by itself does not explain any generalisation gain."]
  ], "The selection experiment should represent the population that will actually be served.", { scenarioType: "design" }));

  const generalise = concept(lifecycle, "generalisation", "Underfitting, overfitting and release evidence", "generalisation",
    "A tree that makes 0 training errors out of 100 and 31 validation errors out of 100 has a 31-percentage-point gap. A second candidate with 13 and 15 errors has a two-point gap. Investigate whether the larger tree memorised IDs, whether the split was correct and whether traffic changed.");

  generalise("too-flexible", choice("A flexible tree using incident IDs makes 0 mistakes over 100 training incidents and 27 mistakes over 100 unseen incidents. A simpler tree using arrival features makes 10 and 11. What is the best immediate diagnosis?", 4, [
    ["The larger tree generalises better because its training error is zero.", "A zero training error does not measure performance on new incidents."],
    ["The simpler tree is broken because it cannot memorise the original training cases.", "Its fresh performance is better and its training–validation gap is smaller."],
    ["The difference proves the outcomes changed their definition.", "A definition change is one possible investigation, but the scores do not establish it."],
    ["The large gap warrants checking memorisation, incident grouping and feature differences.", "This tests plausible causes using the pattern observed across splits."]
  ], "A model can fit incidental details and still perform poorly once those details disappear.", { hint: "Compare within-candidate gaps and between-candidate validation performance." }));

  generalise("both-weak", choice("A constant classifier misses many urgent tickets both in training and validation. The input has a reviewed pattern associated with urgency. Which change is worth evaluating first?", 2, [
    ["Give the learner the reference labels at inference.", "That input is not available at prediction time."],
    ["Compare a feature-based baseline in both splits and check for high error by category.", "The constant rule may underfit the available signal."],
    ["Make the validation set smaller until the scores agree more closely.", "The scores already agree and remain poor."],
    ["Remove difficult tickets from the reporting denominator.", "That obscures the existing failure pattern."]
  ], "Weak performance on both sets calls for checking the model's capacity, input signal, labels and fitting procedure.", { scenarioType: "design" }));

  generalise("promotion", choice("A threshold was selected on the validation set. The sealed test shows project constraints are missed. What should the engineer do?", 1, [
    ["Keep the release paused, return to development data and collect a new independent test after tuning.", "A new evaluated release needs a holdout that did not influence the revised configuration."],
    ["Tune the threshold repeatedly on the test until the score passes.", "This turns the test into another selection set."],
    ["Report validation instead of test as the independent result.", "Validation was used to choose the candidate."],
    ["Deploy and remove unserved groups from the test history.", "That discards known evidence and may expose users to a failed gate."]
  ], "A failed guardrail is evidence to investigate, even when earlier validation looked encouraging.", { scenarioType: "design" }));

  generalise("wide-gap", number("A model makes 2 errors on 40 training cases and 12 on 40 validation cases. How wide is the validation error rate minus training error rate, in percentage points?", 25,
    "Training error is 2 ÷ 40 × 100 = 5%. Validation error is 12 ÷ 40 × 100 = 30%. The difference is 30 − 5 = 25 percentage points.",
    "Percentage points", "Convert each fraction to a percentage before subtracting."));

  generalise("shift", truth("A jump in the number of missing failure counts after an intake form change, before any reference labels arrive, proves the urgent-case miss rate also increased.", false,
    "A changed input distribution is evidence for investigating the input contract. It does not give the urgency labels.",
    "Get reviewed examples to measure misses, and use the existing fallback if the input contract is broken.",
    "Separate immediate pipeline signals from delayed quality measurements."));

  generalise("shadow-review", choice("A candidate looks strong offline and scores cases in the deployed service, but the existing workflow still controls every decision. What information does this mode provide?", 3, [
    ["Direct proof that the candidate improves queue outcomes after taking actions.", "The candidate has no authority to change the workflow here."],
    ["A full test of staff handling decisions made only by the new route.", "Existing staff still follow the existing workflow."],
    ["Evidence about live feature availability and proposed flags, which can be compared with later reviews.", "A shadow trace can evaluate recommendations against live inputs without executing them."],
    ["An opportunity to replace the threshold after viewing the sealed test and reuse it as independent evidence.", "Shadow deployment does not undo prior tuning on a test set."]
  ], "Shadow a frozen candidate before giving it live influence.", { scenarioType: "design" }));

  generalise("retrain-or-repair", choice("A new form changed a counter from integer to text, sharply increasing fallback reviews. The untouched previous form still behaves as expected. Which response fits the evidence?", 2, [
    ["Retrain immediately on all newly missing values.", "The evidence points to a parsing contract problem that a fit does not repair."],
    ["Restore or repair the feature contract, use the tested fallback and verify parity.", "This addresses the observed change and safeguards decisions while it is repaired."],
    ["Raise the score cutoff for every channel.", "Adjusting a policy threshold does not repair a type mismatch."],
    ["Declare underfitting and add more model layers.", "The observed failure is specific to the input boundary."]
  ], "Investigate serving changes before using retraining as a remedy.", { scenarioType: "troubleshooting" }));

  generalise("repeat-selection", choice("After each evaluation, a team tries a different learning rate and chooses the best validation score. Which final procedure protects the independent estimate?", 2, [
    ["Report the best validation score as an independent performance estimate.", "Validation was used to choose the rate."],
    ["Freeze the selected settings and test once on a separate untouched set.", "This measures the fixed result with data excluded from model selection."],
    ["Re-select the rate on the test and average the two best scores.", "Selection would then depend on both datasets."],
    ["Add test cases to training, fit again and claim the old test score for the new candidate.", "The old score was generated by a different fitted artifact."]
  ], "The independent estimate applies to the tested candidate and the data policy used to produce it.", { hint: "Ask which split influenced the hyperparameter." }));

  generalise("defer-retrain", choice("Live feature shapes match the training contract, but a sustained change in product mix coincides with independently verified misses. What evidence should a retraining proposal provide?", 3, [
    ["Only proof that a scheduled fitting job completed.", "A new artifact can exist without improving the workflow."],
    ["Training error on the newly labelled records and a direct replacement in serving.", "That bypasses selection and independent checks."],
    ["Reviewed new coverage, matched comparison with the current version, independent test results and a rollback condition.", "This demonstrates why a release could improve the served population and how it can be reversed."],
    ["A new model name and a plan to hide the affected product from score reporting.", "Naming changes and hiding errors do not address the shift."]
  ], "Treat retraining as another evaluation and release cycle.", { scenarioType: "design" }));

  const definitions = concept(models, "model-algorithm", "Model, training procedure and inference", "model-algorithm",
    "A line is a model form, w=2 and b=1 specify one fitted version, and a batch update is a training procedure. Use the frozen pair to calculate 2 × 3 + 1 = 7 during inference. The learning rate guides the updates during fitting.");

  definitions("same-family", choice("A team replaces a grid search with gradient descent while keeping the same one-feature linear prediction formula. What changed?", 1, [
    ["The training algorithm changed and could produce a different fitted pair.", "Both methods target the same model form while choosing parameters in different ways."],
    ["The inference formula must now compute a gradient for every ticket.", "Inference still uses the saved weight and bias."],
    ["The target changed from time to case urgency.", "An algorithm change does not redefine the target."],
    ["The learned weight is now the learning rate.", "The learning rate configures the update. The weight remains a fitted value."]
  ], "Separate the form of the prediction rule, the procedure that fits it and the numbers it stores.", { hint: "List which operations execute during fit and which execute for one new case." }));

  definitions("audit-inference", choice("A serving trace lists an input of three checks, the line parameters and a prediction. What information is essential to reproduce that inference?", 4, [
    ["The full sequence of learning rates used during fitting.", "Training provenance can explain where the stored parameters came from, but the prediction itself uses fitted values."],
    ["The previous model's training loss.", "The numerical result follows from this artifact and its input."],
    ["The correct target for the current unreviewed ticket.", "Inference is possible before the target is known."],
    ["The same input, fitted model version and prediction/preprocessing behaviour.", "These define how the service calculated the output."]
  ], "Record the version and inference input separately from the training provenance.", { scenarioType: "design" }));

  definitions("training-settings", choice("A line is trained with rate 0.1 for 300 iterations and ends at weight 2 and bias 1. Which values are hyperparameters of that run? Select all that apply.", [2, 3], [
    ["The fitted weight 2", "Training produced this parameter."],
    ["The rate 0.1", "The rate controls how large each training update is."],
    ["The 300 iterations", "The iteration budget is configured before fitting."],
    ["The fitted bias 1", "Training also produced the intercept."]
  ], "Settings that direct the training process differ from the values learned by that process."));

  definitions("changed-serving", choice("A service starts predicting different waits after a rollout. The formula is still w × x + b, the input is identical, and nothing else in preprocessing changed. What should the incident team check?", 2, [
    ["Whether the latest observed target is the same for the input.", "The route is using the line for prediction; the reference target does not determine that run."],
    ["Which stored weight and bias were loaded before and after rollout.", "The same formula and input give different outputs when the saved parameters change."],
    ["Whether the training program used a fixed number of steps.", "Training choices matter only through the resulting artifact for this calculation."],
    ["Whether the two predictions were labelled on the same day.", "The stated inference output does not use that date."]
  ], "Track model form, input transformation and fitted parameter version independently.", { scenarioType: "troubleshooting" }));

  definitions("phase-boundary", truth("Installing a new fit can change predictions even if the serving code uses exactly the same formula and feature values.", true,
    "Fitted coefficients are inputs to the unchanged serving formula.",
    "Equal code and equal input do not imply equal parameters across versions.",
    "Reproduce an inference with the parameter version that was actually served."));

  definitions("setting-or-policy", choice("An engineer raises the review cutoff applied to the output of a frozen model. Where does this change belong?", 3, [
    ["In the training targets so they agree with the new cutoff.", "Targets are reference outcomes and should remain independent of that route adjustment."],
    ["In the fitted model's weights.", "The output is computed by the same frozen parameters."],
    ["In the downstream decision policy version.", "The model proposes a score and the policy decides how to route it."],
    ["In the total number of gradient steps already logged for the fit.", "The policy change happens after training."]
  ], "Record policy settings separately from the model and training settings.", { scenarioType: "design" }));

  definitions("fitted-vs-searched", choice("A model searches cutoffs and stores the threshold 3 because it made the fewest training errors. Separately, a developer capped the decision tree at depth 1. Which description fits both?", 4, [
    ["Both are labels chosen by reviewers.", "Neither is a reference answer for a ticket."],
    ["Both are learned model parameters.", "Only the fitted threshold was learned in these examples."],
    ["Both are downstream policy settings.", "These values belong to fitting. The production policy acts after model scoring."],
    ["The threshold is a fitted parameter and the depth cap is a configured hyperparameter.", "This describes how each value was determined."]
  ], "Ask which value the training algorithm estimated and which configured its search."));

  definitions("move-the-fit", choice("An overnight fitting job is moved to a separate machine. The prediction service still loads an approved parameter file with the same schema. Which service-level check is most relevant?", 1, [
    ["Send a frozen input through the service using the same parameter file and compare predictions.", "This verifies the inference contract independently of where training runs."],
    ["Send every live input back through the fitting procedure.", "Serving needs the fitted artifact and input. Live fitting changes behaviour."],
    ["Replace the review policy with the schedule for the overnight job.", "The schedule does not specify customer actions."],
    ["Check that the deployed service now calculates training gradients for each request.", "The serving formula does not need gradients."]
  ], "Training infrastructure may move without changing the input-to-output contract the service must honour.", { scenarioType: "design" }));

  definitions("objective-vs-library", choice("A library fits the same line by solving least squares. A manual trainer reaches its line by repeatedly following local slopes. What evidence would explain close predictions from the two implementations?", 2, [
    ["Both implementations use the same package version.", "One implementation is manual and need not use that library."],
    ["They fit the same model family against equivalent squared-error objectives and arrive near the same parameter values.", "Different training algorithms can reach the same fit on this dataset."],
    ["They used different prediction targets.", "Different targets would leave agreement unexplained."],
    ["Both compute all their local training gradients at inference time.", "Inference for the fitted line is just the prediction formula."]
  ], "Compare the prediction form, fitted numbers and objective before requiring the algorithms to match."));

  const line = concept(models, "linear-parameters", "Linear predictions, weight and bias", "linear-parameters",
    "For w = 2, b = 1 and x = 3, multiply 2 × 3 = 6 and add 1 for a prediction of 7. If x = 0, the weight contributes zero, so the prediction equals the bias.");

  line("unit-check", choice("A system predicts minutes from the count of completed checks. In the line ŷ = 1.5 × x + 4, what does 1.5 represent?", 2, [
    ["The prediction when there are no checks.", "At x = 0, the prediction is 4 minutes."],
    ["The predicted change in minutes for one additional check.", "Multiplying the coefficient by the count gives a contribution in minutes."],
    ["The true causal effect of adding a check.", "The fitted relationship does not establish a causal effect."],
    ["The learning rate used in training.", "The stored coefficient is part of the prediction formula."]
  ], "A one-unit change in x changes the predicted value by w when b stays fixed.", { hint: "Compare predictions for x and x + 1." }));

  line("changed-bias", choice("A team increases only the bias from 2 minutes to 5 minutes. How does the same input range change?", 4, [
    ["Only the prediction at zero changes.", "The bias is added at every input value."],
    ["High-count requests increase more than low-count requests.", "A slope change would scale the difference with x."],
    ["Every estimate is multiplied by 2.5.", "The bias is additive and the weight is unchanged."],
    ["Every prediction increases by 3 minutes.", "The weight contribution stays fixed and the added term rises by 3."]
  ], "Changing the bias shifts a line up or down by the same amount at every input."));

  line("negative-estimate", choice("A learned line outputs −4 minutes on unusually high counts. What is a defensible production response?", 1, [
    ["Flag unsupported cases for review and evaluate a model or policy with an appropriate output range.", "This prevents nonsensical estimates and gathers evidence where the line fails."],
    ["Assume a negative estimate is always a valid indication of urgency.", "The model target is elapsed minutes, so the output is out of domain."],
    ["Take the absolute value without validating the resulting behaviour.", "The transformation can invent large positive times with unknown quality."],
    ["Increase the number of training iterations for the frozen model during the request.", "A live request cannot establish the missing training support and changing the artifact bypasses evaluation."]
  ], "Check valid output ranges and extrapolation on supported data before assigning authority.", { scenarioType: "design" }));

  const lineCases = [
    { id: "single-checks", context: "A diagnostic estimates minutes", x: 3, w: 2, b: 3 },
    { id: "new-intake", context: "A triage service estimates wait in minutes", x: 5, w: 3, b: 2 },
    { id: "fixed-overhead", context: "A technician estimates minutes", x: 0, w: 4, b: 6 },
    { id: "less-busy", context: "An analyst estimates minutes remaining with a negative trend", x: 4, w: -2, b: 15 },
    { id: "fractional-minutes", context: "A stable queue estimates minutes", x: 5, w: 0.5, b: 1 },
    { id: "busy-shift", context: "A support dashboard estimates minutes", x: 16, w: 0.25, b: 3 },
    { id: "short-check", context: "A support team estimates minutes", x: 2, w: 1.75, b: 0.5 },
    { id: "late-shift", context: "A dispatcher estimates minutes", x: 7, w: 1.25, b: 2.25 }
  ];
  for (const { id, context, x, w, b } of lineCases) {
    const prediction = w * x + b;
    line(id, number(`${context} using ŷ = w × x + b. Predict when x = ${x}, w = ${w} and b = ${b}.`, prediction,
      `First multiply ${w} × ${x} = ${w * x}. Then add ${b} to get ${prediction} minutes.`,
      "Predicted minutes", "Multiply the count and weight before adding the bias."));
  }

  const update = concept(models, "learning-update", "Objective, gradient, rate and iteration", "learning-update",
    "At the start of the lesson's two-row fit the weight and bias slopes are −5 and −3. Subtracting the scaled slopes with rate 0.1 changes w to 0.5 and b to 0.3. Both updates use slopes from the same original pair.");

  update("add-update", choice("A batch trainer intends to reduce loss but implements w += rate * slope. The rate is positive and the local slope is negative. What does the code do relative to the gradient descent update?", 3, [
    ["It increases the weight and matches gradient descent.", "Adding a negative scaled slope decreases the weight."],
    ["It changes only the bias because the weight slope is negative.", "The shown operation directly changes w."],
    ["It decreases the weight, moving in the wrong local direction for reducing loss.", "The intended rule subtracts a negative scaled slope and increases the weight."],
    ["It skips the update automatically.", "Python adds a negative number normally."]
  ], "For a minimisation objective, update by subtracting the rate times the slope.", { scenarioType: "debugging", code: "w += rate * slope", hint: "Subtraction of a negative term moves a value upward." }));

  update("cancel", choice("Two wait predictions have signed errors −4 and +4 minutes. What does their mean signed error tell you?", 1, [
    ["It is zero, but each prediction misses by four minutes.", "Opposite signed errors cancel, whereas squared errors both contribute a positive penalty."],
    ["Both predictions were correct because the average is zero.", "The average cancels error signs without removing case-level mistakes."],
    ["The mean half-squared error is also zero.", "Each squared error is 16 and contributes a half-squared loss of 8."],
    ["Underestimation was worse than overestimation on this batch.", "The two errors are equal in magnitude."]
  ], "Use an error magnitude when opposing prediction errors should count separately."));

  update("high-rate", choice("After one update, a larger learning rate increases the same-batch loss sharply, even though the update uses the expected gradient sign. Which hypothesis should you test first?", 4, [
    ["A larger rate always means a larger improvement.", "The direction is local, and the magnitude can carry the model beyond a lower point."],
    ["The validation labels must be wrong.", "The stated loss change was measured on the same training batch."],
    ["The weight and bias were converted to hyperparameters.", "The learning rate changed the update, and the fitted values remain parameters."],
    ["The update may have overshot the low-loss region. Replay with a smaller rate from the same starting state.", "This isolates the effect of step size."]
  ], "An informative slope and a useful step size are separate requirements.", { scenarioType: "troubleshooting" }));

  const lossCases = [
    ["residual-balance", 2, 6, 4, 4],
    ["residual-no-cancel", 1, 7, 0, 4],
    ["residual-order", 3, 5, 6, 5],
    ["residual-no-mistakes", 2, 8, 2, 8]
  ];
  for (const [id, targetA, targetB, predictedA, predictedB] of lossCases) {
    const errorA = predictedA - targetA;
    const errorB = predictedB - targetB;
    const squareA = errorA * errorA;
    const squareB = errorB * errorB;
    const loss = (squareA + squareB) / 4;
    update(id, number(`For two tasks, observed times are ${targetA} and ${targetB} minutes. Predicted times in the same order are ${predictedA} and ${predictedB}. What is the mean half-squared error?`, loss,
      `The errors are ${predictedA} − ${targetA} = ${errorA} and ${predictedB} − ${targetB} = ${errorB}. Squaring yields ${squareA} and ${squareB}. Divide their sum by 2 × 2 = 4 to get ${loss}.`,
      "Loss in squared minutes", "Square each signed error before adding the terms."));
  }

  const batchCases = [
    ["step-rise", 0, 2, 2, 5, 0, 0, 0.25, 2],
    ["step-fall", 0, 1, 0, 1, 4, 1, 0.5, 2],
    ["step-bias", 0, 2, 3, 3, 0, 1, 0.25, 0],
    ["step-negative", 1, 3, 2, 2, 3, 1, 0.25, 2],
    ["step-single-hit", 1, 2, 2, 4, 1, 1, 0.5, 3],
    ["step-exact", 1, 2, 4, 7, 3, 1, 0.25, 4],
    ["step-small", 0, 2, 1, 6, 1, 1, 0.125, 1],
    ["step-mixed", 0, 2, 2, 4, 2, 1, 0.5, 2],
    ["step-lower-weight", 1, 2, 1, 2, 4, 0, 0.5, 1]
  ];
  for (const [id, xA, xB, yA, yB, weight, bias, rate, newX] of batchCases) {
    const firstError = weight * xA + bias - yA;
    const secondError = weight * xB + bias - yB;
    const weightSlope = (firstError * xA + secondError * xB) / 2;
    const biasSlope = (firstError + secondError) / 2;
    const nextWeight = weight - rate * weightSlope;
    const nextBias = bias - rate * biasSlope;
    const prediction = nextWeight * newX + nextBias;
    update(id, {
      ...number(`Train the line ŷ = w × x + b on (x, y) pairs (${xA}, ${yA}) and (${xB}, ${yB}). Start at w = ${weight}, b = ${bias}. Use the mean half-squared objective and a rate of ${rate}. After one full-batch gradient descent update, what does the line predict at x = ${newX}?`, prediction,
        `The old errors are ${firstError} and ${secondError}. Weight slope = (${firstError} × ${xA} + ${secondError} × ${xB}) ÷ 2 = ${weightSlope}. Bias slope = (${firstError} + ${secondError}) ÷ 2 = ${biasSlope}. The update gives w = ${weight} − (${rate} × ${weightSlope}) = ${nextWeight} and b = ${bias} − (${rate} × ${biasSlope}) = ${nextBias}. Predict ${nextWeight} × ${newX} + ${nextBias} = ${prediction}.`,
        "Predicted numeric value", "For the average weight slope, use the old prediction error times x in each row. For the bias slope, average the old errors."),
      difficulty: "advanced"
    });
  }
}
