// Additional variants extend existing concepts without replacing submitted question IDs.
export function addExistingConceptVariants({ variants, choice, truth, number }) {
  const add = (concept, hint, cases) => {
    const register = variants(concept);
    for (const [id, prompt, key, options, explanation] of cases) {
      register(id, choice(prompt, key, options, explanation, { hint }));
    }
  };

  add("task-contract", "Use the instant the workflow must act as your reference point.", [
    ["intake-time", "A clinic predicts appointment cancellations before sending reminders. What input can be measured at the planned decision time?", 3, [
      ["Whether the appointment was eventually attended", "Attendance is a future outcome and a possible label."],
      ["How many reminders were ultimately delivered", "The future delivery count is unknown when selecting a reminder."],
      ["How far in advance the appointment was booked", "Both the booking time and appointment time are already known."],
      ["The scheduler’s cancellation reason entered after closure", "A closure record cannot inform the earlier decision."]
    ], "Record which fields the service can get before the reminder decision. Obtain outcomes later for evaluation."],
    ["capacity-label", "Dispatch predicts whether a repair needs a senior technician. Which example best supplies the reference label?", 4, [
      ["Whether a senior technician happened to be available", "Availability reflects staffing and may differ from repair complexity."],
      ["The prediction’s confidence", "A prediction is not independent reference evidence."],
      ["The first technician’s assignment queue", "An assignment may reflect an existing routing mistake."],
      ["An adjudicated record describing whether senior-only work was required", "The reviewer measures the target the model is intended to predict."]
    ], "A useful reference label should operationalise the outcome you care about."],
    ["returns-action", "A return service predicts whether a customer will need a pickup. Which recorded value describes an action?", 1, [
      ["The warehouse creates a pickup booking", "The workflow changes external state."],
      ["The model returns a score of 0.82", "The score is the prediction."],
      ["The customer selected a large parcel at intake", "The selection is an input."],
      ["A reviewer confirms a pickup was appropriate", "The confirmation is an evaluation label."]
    ], "Represent the predicted need, reference outcome and performed booking as separate fields."],
    ["search-contract", "A catalogue ranks results and excludes discontinued products. Which two facts identify the model output and system constraint?", [2, 4], [
      ["A user’s eventual purchase is an input for the current ranking", "The purchase happens after this decision."],
      ["The model supplies relevance scores for eligible products", "Scores describe an estimated property of each candidate."],
      ["The first result may override the discontinued flag", "This would violate the declared filter."],
      ["Discontinued items are excluded before results are shown", "This is an application constraint."]
    ], "An estimated score determines order among allowed choices. Product state determines eligibility."],
    ["target-choice", "A dispatch team wants to reduce the time until a driver starts a job. Which target best matches its goal?", 2, [
      ["The total jobs the driver completes this month", "This is a different unit and time horizon."],
      ["Elapsed minutes from job creation to driver start", "This directly measures the waiting time for each job."],
      ["Whether the model recommended a driver", "This records the model’s output, not actual waiting time."],
      ["The job’s address length", "This is an input property without direct definition of the goal."]
    ], "A target should have a unit and time window attached to the defined outcome."]
  ]);

  add("approach-fit", "Ask which part of the task depends on a known rule and which part needs evidence from examples.", [
    ["fee-schedule", "The fee schedule is fully specified by parcel size and destination. Which approach should compute the bill?", 1, [
      ["Use the schedule as code and test rate boundaries", "Complete known rules support deterministic computation."],
      ["Fit fees to last year's invoices", "Historical bills can reflect old rules."],
      ["Group parcels by similar address text", "The groups do not compute agreed fees."],
      ["Choose the latest paid invoice as the price", "That invoice may refer to another parcel and rate."]
    ], "Use versioned rules for explicit policy. Predict uncertain quantities separately."],
    ["staffing", "A team needs to assign technicians given availability and skills. Duration is uncertain and historical durations exist. What fits?", 3, [
      ["Let a duration predictor assign tasks without checking availability", "A prediction cannot enforce resource constraints."],
      ["Copy the previous day's schedule", "Demand and available workers can change."],
      ["Estimate duration, then search eligible assignments under hard constraints", "The model estimates an uncertain input and search applies known constraints."],
      ["Use a fixed duration and cancel difficult jobs", "There is no evidence that this meets the service goal."]
    ], "Keep estimated task durations and the admissible assignment space separate."],
    ["plain-baseline", "A new neural demand forecast is proposed. What is a meaningful first baseline?", 2, [
      ["The network’s performance on its own training examples", "It does not compare realistic alternatives."],
      ["The previous comparable day’s demand, scored on the same held-out dates", "This is available at decision time and gives an honest reference."],
      ["A forecast based on tomorrow’s resolved demand", "This gives the baseline information unavailable to the model in production."],
      ["The largest rival model’s advertised accuracy", "Its population, target and metric may differ."]
    ], "A simple valid baseline can reveal whether model complexity materially helps."],
    ["changing-rule", "A policy team introduces a maximum of one automatic booking per request. Which modification is testable immediately?", 4, [
      ["Collect more bookings before taking any action", "The new maximum is already specified."],
      ["Fine-tune on examples with one booking", "Samples cannot enforce a hard invariant."],
      ["Use a tighter estimated confidence requirement", "Confidence has no reliable relationship to duplicate counts."],
      ["Enforce the booking limit at the write boundary and test repeats", "A policy check can directly cover the transaction being limited."]
    ], "Place defined invariants where state changes occur."],
    ["review-labels", "A phrase matcher fails on paraphrases, but reviewer labels are inconsistent. What step best supports a valid model comparison?", 1, [
      ["Define a labelling guide, adjudicate a fresh sample and compare both approaches", "The reference standard becomes defensible for both methods."],
      ["Report fit accuracy against inconsistent labels", "This may reward learning reviewer quirks."],
      ["Count unmatched phrases and call them all errors", "An unmatched phrase might correctly need no action."],
      ["Choose the candidate with the highest average confidence", "Scores alone cannot establish correctness."]
    ], "Better labels support an honest comparison before investing in more complex models."]
  ]);

  add("hybrid-policy", "Trace the enforced checks in order, including what happens if evidence is absent.", [
    ["approval-timeout", "A forecasting service recommends an order. Inventory writes require explicit approval. Approval lookup times out. What action respects the policy?", 3, [
      ["Place the order and reconcile later", "The external change would precede approval."],
      ["Assume approval when confidence is high", "Forecast confidence does not establish permission."],
      ["Queue for review and log the unavailable approval check", "This preserves the hard requirement and creates an operational signal."],
      ["Retry the order write before retrying approval", "The order is still unauthorised."]
    ], "An unresolved prerequisite should take its explicit fallback before a side effect."],
    ["stale-map", "A model gives a valid high score for a queue that has been retired. Which guard addresses the actual defect?", 2, [
      ["Increase the score cutoff", "A retired queue can score above the new cutoff too."],
      ["Check the current queue allowlist before selecting a destination", "The check enforces validity regardless of confidence."],
      ["Delete all previous traces", "Operators would lose evidence about stale suggestions."],
      ["Round scores to one decimal place", "Rounding does not affect queue availability."]
    ], "Treat deployed model categories as suggestions subject to current operational policy."],
    ["missing-stock", "A product recommender has a mandatory in-stock constraint, but stock data is missing. Which behaviour is defensible?", 4, [
      ["List the product if its score is the largest", "A relevance score does not establish stock."],
      ["Treat missing as available", "An absent value cannot verify eligibility."],
      ["Display it and imply availability", "This publishes an unsupported claim."],
      ["Hold the product from purchasable recommendations until availability is confirmed", "This enforces the constraint on incomplete input."]
    ], "Explicitly distinguish unavailable evidence from a successful policy check."],
    ["worker", "Two worker retries see the same accepted recommendation. Which check makes a single booking policy hold?", 1, [
      ["Use an idempotency key or atomic uniqueness rule when writing the booking", "This closes the race across retries."],
      ["Ask the model to return a lower score on its second call", "Stable inference may produce the same score and does not coordinate workers."],
      ["Log duplicate bookings after writing both", "This detects a problem after the invariant fails."],
      ["Set the policy threshold to 0.9", "Both workers may see a score above 0.9."]
    ], "Enforce write constraints where concurrent actions meet."],
    ["expiry", "One check requires nonexpired reviewer approval and a second checks model confidence. Which test verifies the required priority?", 3, [
      ["Low score with missing approval", "Both branches might correctly reject even if precedence is wrong."],
      ["High score with current approval", "A path with no competing conditions does not exercise precedence."],
      ["High score with expired approval", "The result must hold despite strong model confidence."],
      ["A threshold far from the boundary with all checks valid", "It checks the score path alone."]
    ], "Give the conflicting branches values that would disagree if the guard were bypassed."]
  ]);

  add("behaviour-trace", "Compare the input snapshot, model version, model output and final policy action.", [
    ["preprocessing", "A pinned model returns different outputs for identical raw inputs after token cleanup is updated. Which trace first isolates the difference?", 2, [
      ["The raw message alone", "The values actually consumed could have changed."],
      ["The transformed features and preprocessing version", "Either can differ with the same raw text and model."],
      ["The reviewer headcount", "That affects capacity, not the transformation."],
      ["The observed output after a later model update", "This introduces an additional variable."]
    ], "Log or reproduce the eligible inputs passed to the model."],
    ["flag-history", "A system records the same score and model version, but some users see a different action. Which additional field explains a gradual rollout?", 4, [
      ["The training dataset size", "This does not show whether a policy rollout included a user."],
      ["The architecture name", "That is constant across the example."],
      ["The later customer outcome alone", "The outcome cannot identify which path was selected."],
      ["The evaluated policy flag and its configuration version", "Flag membership can change the action after scoring."]
    ], "Capture the evaluated policy inputs that caused each action."],
    ["cache-effect", "A model release is complete, but some display scores retain yesterday’s values and some come from the new model. Which cause should be checked?", 1, [
      ["Cached scores missing model version in their cache key", "Old values can survive a version change for the same input."],
      ["Labels already being refreshed for next month", "Stored labels do not change the score return path."],
      ["Any increase in model parameter count", "No such increase is established."],
      ["A newly introduced review reason", "A reason string cannot explain returned scores."]
    ], "Trace cache discovery and compare provenance of each returned score."],
    ["policy-branch", "A reviewer asks why one case reached an incident queue even though the model suggested billing. What record best answers?", 3, [
      ["Model training date", "The date does not say which action branch executed."],
      ["The billing score by itself", "It restates the suggestion without the controlling condition."],
      ["Decision reason and verified incident flag for the event", "These show the condition that selected the destination."],
      ["The total number of incident tickets", "An aggregate cannot explain this case."]
    ], "A hybrid system needs a policy reason alongside model outputs."],
    ["stable-features", "Two requests use the same model and policy versions. The first scores 0.3 and the next scores 0.7 after a customer chooses a new product. Which experiment isolates the product change?", 2, [
      ["Train on a new dataset and rescore the second request", "Changing parameters confounds the comparison."],
      ["Replay both requests with all other permitted features fixed, changing only product", "This tests the effect of the suspected input under the same system."],
      ["Change the policy threshold between replays", "The policy change confounds the action comparison."],
      ["Compare results from an unrelated queue", "The target requests are not controlled."]
    ], "A one-factor replay distinguishes a changed input from changed implementation."]
  ]);

  add("capability-boundary", "Write down the evaluated population, the task and the action that changes if the system is wrong.", [
    ["night", "A daylight inspection model works on one factory camera. Which evaluation is needed before enabling night inspection?", 2, [
      ["More daylight images from the same camera", "They leave the proposed environment untested."],
      ["Representative low-light images with reviewed defects and false alarms", "These test the changed input conditions and relevant errors."],
      ["The parameter count of the current model", "Model size does not estimate night performance."],
      ["Comparing daytime throughput only", "It does not measure defect detection after dark."]
    ], "A new lighting condition changes the input distribution."],
    ["transfer", "A meeting transcript tool was tested on internal calls and is proposed for multi-speaker interviews. Which evidence best informs expansion?", 3, [
      ["The total hours processed internally", "Volume in the old domain does not establish quality in the new one."],
      ["An aggregate score without speaker breakdown", "It can hide systematic transcript errors."],
      ["Reviewed interview examples across relevant speaker and recording conditions", "They test this specific task and its variation."],
      ["A successful run of the old smoke test", "Availability is useful but provides weak evidence of transcript quality."]
    ], "Test the proposed input, desired output and downside of failures."],
    ["draft-dispatch", "A model drafts a delivery explanation with human editing. Product wants it to send messages automatically. What changed most?", 4, [
      ["The language used to train it necessarily changed", "The premise describes action authority, not training."],
      ["The labels automatically become more representative", "Reference data quality does not follow from autonomy."],
      ["The confidence increases when sending is automated", "Confidence is produced before dispatch."],
      ["Unchecked mistakes reach customers directly", "The new workflow removes a verification step."]
    ], "A change in autonomy demands action-level evaluation even if the model is identical."],
    ["broader-claim", "A vendor demonstrates strong translation and summarisation. Which conclusion is supportable?", 1, [
      ["It showed those capabilities under the tested settings", "This matches the available evidence."],
      ["It can independently run every workflow in the domain", "No such workflows were evaluated."],
      ["It is always safe to grant write privileges", "Tool permissions require separate checks."],
      ["It meets any definition of general intelligence", "Two tested tasks cannot establish a broad disputed claim."]
    ], "Use measured evidence to bound a capability claim."],
    ["catalog-slice", "A ranking system was evaluated on stable inventory. It will cover products updated every few hours. Which new failure belongs in its acceptance test?", 3, [
      ["The user's browser version is absent from training history", "That is not the described change unless it affects inputs."],
      ["The historical catalogue has a large file size", "Size alone does not describe stale results."],
      ["A result ranks highly after its underlying product has gone out of stock", "Rapid updates introduce a freshness failure the original evaluation may miss."],
      ["The new phase is written in a different programming language", "That does not establish stale ranking."]
    ], "Design a test that replays the operational change being introduced."]
  ]);

  add("learning-signal", "Find how each example gets the target or feedback that will teach the system.", [
    ["defects", "A factory has photos labelled by inspectors as defective or clear. It needs to predict that judgment on new photos. What learning setup fits?", 1, [
      ["Supervised classification", "Each example pairs an input with a target class."],
      ["Unsupervised clustering", "It need not reproduce the inspector’s categories."],
      ["Reinforcement learning", "No sequence of actions and delayed reward is described."],
      ["Self-supervised masking only", "Masking supplies a different target from the defect label."]
    ], "Find the explicit reference label before choosing the learning approach."],
    ["segments", "A shop wants candidate patterns in shopping baskets. It has no target field and expects an analyst to interpret the groups. What fits?", 3, [
      ["Supervised regression on expected basket sizes", "That would require a defined numeric target."],
      ["Policy training from delayed reward", "The task describes discovery without an acting policy."],
      ["Unsupervised grouping based on basket features", "It examines input structure without known group labels."],
      ["Fine-tuning from human category labels", "Those categories have yet to be created."]
    ], "Evaluate whether the groups reveal useful structure, then design any separate labelling task."],
    ["recording", "An audio model learns to estimate the next frame from earlier frames in the same recording. Where is the target from?", 2, [
      ["A human judgement on audio quality", "No human quality label was required."],
      ["The recording itself", "The later frame is automatically available in training examples."],
      ["A reward issued after a sequence of physical actions", "The example constructs a prediction task directly from data."],
      ["A cluster identifier assigned at random", "The target is the actual later frame."]
    ], "A constructed target makes this a self-supervised prediction task."],
    ["human-unlabelled", "A team trains on 100 labelled claims and uses consistency across transformed unlabelled claims in the same training run. What evidence determines the paradigm?", 4, [
      ["The presence of text fields", "Text works with many paradigms."],
      ["The size of the labelled batch by itself", "The dividing fact is what contributes to training."],
      ["Whether deployment is automated", "Release choices do not define the training signal."],
      ["Both labelled and unlabelled examples contribute to the target task", "That is the characteristic semi-supervised setup."]
    ], "Check whether unlabelled examples actually alter fitting rather than only being stored."],
    ["delivery-policy", "A learning system chooses whether to dispatch now or wait, changing later options. It earns feedback after the shift based on cost and delay. Why does an action model fit?", 1, [
      ["Today’s actions affect future state and cumulative reward", "Sequential consequences are central to reinforcement learning."],
      ["Each action has a reviewed ideal label", "The scenario supplies reward rather than per-action labels."],
      ["Input clusters reveal which package is late", "Grouping alone does not solve the sequence of decisions."],
      ["The target is always the final input token", "The target here is operational reward."]
    ], "Compare action sequences under realistic reward and safety constraints."]
  ]);

  add("model-lifecycle", "Identify which artifact or evidence changes at each step between fitting and serving.", [
    ["frozen-artifact", "A served classifier was frozen last month. Label volume doubled this week. What is required before the new labels influence fitted weights?", 3, [
      ["More live requests with the current version", "Inference consumes weights and does not fit them."],
      ["Changing the alert dashboard", "A dashboard does not update the artifact."],
      ["A training run using eligible new labels", "Only fitting or another explicit update changes the artifact."],
      ["Lowering the policy cutoff", "The cutoff is downstream of the model score."]
    ], "Separate collecting feedback from using it to fit a versioned model."],
    ["promotion", "A candidate passes a validation report but the canary serves another digest. Which evidence establishes the currently selected model?", 1, [
      ["The serving events report the model digest and its deployment version", "This verifies what actually received traffic."],
      ["A training job reports success", "A trained artifact need not be deployed."],
      ["A dashboard describes the candidate by nickname", "The nickname may be ambiguous across versions."],
      ["A retraining trigger fired", "This is an upstream action."]
    ], "Identify the precise artifact at inference time."],
    ["feedback-sample", "A team plans to train using cases corrected by reviewers. What lifecycle change is important before fitting?", 4, [
      ["Treat unreviewed cases as correct predictions", "This introduces an unsupported target class."],
      ["Make feature availability irrelevant", "Serving still depends on what is available at decision time."],
      ["Use all corrections as the final evaluation split", "A test drawn from the selection process may miss other errors."],
      ["Check label quality and selection bias and reserve separate evaluation data", "Reviewed cases can be systematically different from other requests."]
    ], "Audit any feedback source as a dataset with its own coverage and quality risks."],
    ["static-config", "A service changes the maximum number of allowed reviews while reusing scores from the same model. Where does the change belong?", 2, [
      ["In the fitted weights", "There is no need to refit an output-to-action limit."],
      ["In versioned decision policy after inference", "Capacity constrains actions, independently of the score-producing model."],
      ["In the expected class label", "The reference target can remain fixed."],
      ["In the training loss columns", "Those do not directly enforce current queue limits."]
    ], "Version the decision policy alongside the trained artifact."],
    ["rolled-back", "A candidate model generated a large score shift and was rolled back. Which record makes future comparison reproducible?", 4, [
      ["Which engineer worked a shift", "Identity alone does not reproduce the release."],
      ["Only the post-rollback average score", "It omits the settings and candidate behaviour."],
      ["The training date without feature or model artifact", "The date under-specifies the run."],
      ["Candidate and restored artifact IDs, feature versions, rollout cohort and observed errors", "This captures the main variables needed to replay the event."]
    ], "A release record connects training, service behaviour and operational results."]
  ]);

  add("evaluation-split", "Identify what must remain unseen and which fields were available at prediction time.", [
    ["person-duplicates", "A classifier will serve households absent from training. The dataset contains repeated requests per household. Which split is appropriate?", 2, [
      ["Randomly distribute individual requests", "The same household can appear on both sides."],
      ["Keep each household entirely in a single split", "This recreates evaluation on unseen households."],
      ["Keep one request from every household in training and another in test", "That guarantees overlap."],
      ["Hold out the newest request per household only", "This suits known households better than unseen ones."]
    ], "Group by the entity whose generalisation is being claimed."],
    ["forecast-timing", "A weekly forecast reports performance for June. July data was used when computing a running average for June. What correction addresses leakage?", 3, [
      ["Recalculate only the target labels", "Features would still contain future observations."],
      ["Randomise all dates before recomputing the running average", "This does not recreate available history."],
      ["Recompute features using only observations available at each prediction time", "This restores serving-time availability."],
      ["Use a larger training set including August", "More future data worsens the timing mismatch."]
    ], "Replay the cutoff time for every example, including fitted preprocessing."],
    ["feature-tuning", "An analyst uses test errors to choose three strong features, then reports a new result on that test set. How should the final quality estimate be obtained?", 4, [
      ["Report the same result because only feature selection changed", "Selecting features uses test information."],
      ["Average the old and new test results", "Both share now-used observations."],
      ["Repeat until the result stops changing", "Repeated inspection further reduces independence."],
      ["Make choices on validation data and estimate once on a fresh sealed set", "The final estimate is separated from design decisions."]
    ], "Any dataset that influences a choice serves a validation role."],
    ["retained-copies", "A deduplication job finds the same case copied into training and evaluation with slightly changed whitespace. What action best protects the test?", 1, [
      ["Group related copies before splitting", "Representations of the same case cannot cross boundaries."],
      ["Remove spaces from evaluation only", "This changes features while retaining the case overlap."],
      ["Keep copies because they have distinct row IDs", "A unique row ID does not make the case independent."],
      ["Fit a larger model so duplicates matter less", "Model size cannot repair the split."]
    ], "Decide whether a case is shared using its provenance and content, not just its row ID."],
    ["training-median", "A model fits a median replacement on training. The serving process instead recalculates a median using every new request batch. Which evaluation best verifies the intended fixed preprocessing?", 3, [
      ["Allow evaluation to estimate its own median", "That measures a different data path."],
      ["Drop missing-value rows from evaluation", "This hides how the serving transform behaves."],
      ["Freeze the training median and apply the same transform to validation, test and serving", "This exercises the exact learned preprocessing across environments."],
      ["Pull the median from tomorrow’s arrivals", "Those arrivals are not available at prediction time."]
    ], "Include fitted preprocessing in the versioned model artifact."]
  ]);

  const threshold = variants("threshold-arithmetic");
  const errors = variants("error-accounting");
  for (let variant = 1; variant <= 16; variant += 1) {
    const cutoff = 55 + variant;
    const scores = [cutoff - 1, cutoff + variant, cutoff, 90 - 2 * variant, 50 + variant * 2];
    const eligible = scores.filter((score) => score >= cutoff);
    const asScore = (value) => (value / 100).toFixed(2);
    threshold(`audit-${variant}`, number(
      `The reviewer threshold is ${asScore(cutoff)}, inclusive. Case scores are ${scores.map(asScore).join(", ")}. How many go to review?`,
      eligible.length, `Compare each score to ${asScore(cutoff)}. The qualifying scores are ${eligible.map(asScore).join(", ")}. Count all ${eligible.length} entries, even when scores repeat.`,
      "Enter the number of cases", "A case at the cutoff qualifies."
    ));

    const caught = 5 + variant;
    const missed = variant % 4 + 1;
    const falseAlarms = variant % 5 + 2;
    const actual = caught + missed;
    const flagged = caught + falseAlarms;
    const askMisses = variant % 2 === 1;
    errors(`shift-replay-${variant}`, number(
      `An analyst verifies ${actual} urgent tickets. The route flags ${flagged} cases and correctly flags ${caught} urgent ones. How many ${askMisses ? "urgent tickets did it miss" : "routine tickets did it incorrectly flag"}?`,
      askMisses ? missed : falseAlarms,
      `Start with the ${askMisses ? actual + " actual urgent" : flagged + " flagged"} cases. Subtract the ${caught} urgent cases correctly flagged. The result is ${askMisses ? missed : falseAlarms}.`,
      "Enter the number of cases", "Choose the total that includes all the mistakes you are counting."
    ));
  }

  add("threshold-implementation", "Trace the cases on either side of the boundary, including the exact cutoff and missing values.", [
    ["sort-before-zip", "Evaluation sorts scores and then pairs them with the unsorted labels. What symptom should a focused test expose?", 4, [
      ["A guaranteed divide-by-zero error", "Sorting a nonempty list need not make the denominator zero."],
      ["A different numerical cutoff", "Ordering scores need not alter the configured cutoff."],
      ["A different set of candidate score values", "Sorting preserves the multiset of values."],
      ["A score attached to the wrong case label", "Sorting one side of the pair breaks per-case alignment."]
    ], "Pair by case ID or keep each case as a single record through sorting."],
    ["bool-score", "An API inadvertently accepts True as a score of 1.0. Its score contract requires real numeric scores. What validation targets the bug without excluding integers?", 2, [
      ["Use isinstance(score, int) alone", "A Boolean passes that check and floats would be excluded."],
      ["Reject Boolean explicitly, then validate numeric type, finiteness and range", "This distinguishes a control flag from a numeric score."],
      ["Cast all values to float first", "This converts the Boolean to 1.0 and masks the bug."],
      ["Reject every exact integer including 0 and 1", "Valid boundary scores would also be rejected."]
    ], "Validate the type before coercion, then check its numeric meaning."],
    ["cutoff-present", "Which test would detect a comparison written with > when policy requires >=?", 1, [
      ["A score exactly equal to the cutoff", "The two comparisons disagree at equality."],
      ["A score well above the cutoff", "Both comparisons admit it."],
      ["A score well below the cutoff", "Neither comparison admits it."],
      ["An empty case list", "Neither comparison runs."]
    ], "Select a fixture where the two candidate implementations produce different outputs."],
    ["return-too-early", "A counter returns after reaching its first flagged case. Which test isolates the flaw?", 3, [
      ["A single unflagged case", "It does not exercise the early-return path."],
      ["One flagged case at the end of the input", "There are no later qualifying cases to lose."],
      ["Two flagged cases separated by an unflagged one", "The correct count exceeds the count before return."],
      ["A score that needs no rounding", "That does not exercise complete traversal."]
    ], "Counting all qualifying items requires scanning past the first match."],
    ["time-of-rounding", "An evaluator rounds 0.797 to two decimals before applying the cutoff 0.80. The cutoff is defined on the original score. What change is correct?", 4, [
      ["Always round to one decimal instead", "Rounding earlier still changes the decision boundary."],
      ["Raise the threshold to 0.81", "That excludes legitimate cases from 0.80 to 0.81."],
      ["Treat all values within 0.01 as invalid", "Those values may be entirely valid."],
      ["Compare the original score and round only the displayed value", "The enforced threshold matches the contract."]
    ], "Separate the value used for decisions from the formatting shown to a user."]
  ]);

  add("review-budget", "Count all cases that consume a review slot in the same window.", [
    ["fallback-load", "A shift has eight review slots. A policy flags six cases and sends three invalid-input cases to manual fallback. Does the policy fit?", 3, [
      ["Yes, because six is below eight", "This ignores the manual fallback."],
      ["Yes, because invalid inputs never enter the workflow", "The stated fallback directs them to people."],
      ["It exceeds capacity by one", "Six plus three is nine and only eight slots are available."],
      ["It exceeds capacity by three", "Two of the invalid-input cases fit in the remaining slots."]
    ], "Model-selected and fallback work share the declared capacity."],
    ["max-missed", "A queue can review five cases. Policy A flags five and misses two urgent cases. B flags six and misses none. The miss limit is one. What should be released?", 4, [
      ["A, because every case it flags will be reviewed", "That does not satisfy the missed-case limit."],
      ["B, because catching all urgent cases is sufficient", "It exceeds capacity."],
      ["Both, because each satisfies one requirement", "Each candidate must satisfy both requirements."],
      ["Neither until a feasible alternative is tested", "A fails the miss limit and B fails workload."]
    ], "Compare the result to every constraint for the same cohort."],
    ["shift-split", "Daily work averages ten cases across two five-slot shifts, but the first shift receives all ten. What evidence informs a safe staffing decision?", 1, [
      ["Arrival counts and waiting time per shift, including carry-over", "These show backlog and service impact at the actual staffing granularity."],
      ["Daily average alone", "The average hides concentration in the first shift."],
      ["Number of false alarms only", "Both true and false reviews consume time."],
      ["Total trained parameters", "Model size does not estimate the queue backlog."]
    ], "Use workload and service capacity over the same window."],
    ["duplicate-alerts", "The dashboard counts eight alerts, but two alerts refer to the same case and each case needs review once. What change estimates work correctly?", 2, [
      ["Review all eight separately", "This overstates the work under the stated case contract."],
      ["Count distinct reviewable case IDs and retain duplicate-event metrics separately", "Workload is determined by actual tasks."],
      ["Deduplicate by model probability", "Different cases can have equal scores."],
      ["Remove the lowest two alerts without checking IDs", "This may exclude different cases."]
    ], "Choose a unit of workload before aggregating events."],
    ["delay-risk", "A workflow meets its 24-hour review count and still misses its response promise for urgent cases. What redesign is most relevant?", 3, [
      ["Raise the average confidence target", "A confidence average does not measure time to review."],
      ["Allocate all reviews in the last hour", "This can make time-sensitive decisions slower."],
      ["Measure time-to-review by urgency and test a dedicated escalation path", "This aligns the policy with deadline risk."],
      ["Count only reviews that met their deadline", "This hides delayed cases."]
    ], "Capacity and time to act are separate constraints."]
  ]);

  add("human-oversight", "Name what the reviewer can see, decide and change, and who is responsible if action is delayed.", [
    ["backlog-owner", "A classifier defers 20% of cases. Its dashboard has no queue owner or response target. What completes the control?", 2, [
      ["Lowering the deferral percentage without checking the queue", "That may simply send uncertain cases through automatically."],
      ["Assign ownership and response deadlines, and test the escalation route", "This makes deferral an actionable process."],
      ["Publishing model confidence for all cases", "Confidence does not assign responsibility."],
      ["Archiving deferred requests after a day", "This removes unhandled work rather than resolving it."]
    ], "A handoff needs a receiver and a tested deadline."],
    ["independent-review", "A team wants to detect automation bias in reviewers. What experiment best diagnoses it?", 3, [
      ["Compare total throughput before and after a model refresh", "This may reflect many process differences."],
      ["Count how often the model is confident", "Confidence does not show review independence."],
      ["Compare judgments made with and without seeing the suggestion on matched cases", "This can detect whether suggestions systematically influence reviewers."],
      ["Let the model grade all reviewer outcomes", "This supplies circular evidence."]
    ], "Measure whether recommendations change human decisions and whether the changes help."],
    ["appeal", "An automated classification affects eligibility for help. Which workflow change makes an incorrect decision contestable?", 1, [
      ["Give people a clear appeal path and a reviewer who can correct the outcome", "A usable challenge mechanism connects to actual decision authority."],
      ["Publish a generic model name", "Identification alone offers no remedy."],
      ["Leave appeals to the same score cutoff", "The system repeats the same decision rule."],
      ["Record only aggregate acceptance", "Aggregate evidence cannot correct individual decisions."]
    ], "Accountability includes a path to inspect and remedy consequential errors."],
    ["review-allows", "A person must verify evidence before a refund is issued, but the interface only displays a score. What should change?", 4, [
      ["Raise all displayed scores", "This supplies no evidence."],
      ["Preselect approval to reduce clicks", "This makes inconsistent verification more likely."],
      ["Move the button to the top", "Location does not disclose evidence."],
      ["Show the relevant claim and approved references and allow the reviewer to decline", "This gives a real basis and mechanism for review."]
    ], "Design human review around the evidence and control the reviewer actually needs."],
    ["low-risk-sample", "Reviewers audit only cases the model flags. Which extra sample helps estimate harm from automatic clearance?", 2, [
      ["A second sample from the same flagged queue", "It leaves clearances unobserved."],
      ["A representative sample of cleared cases with independent labels", "It exposes cases the automatic path may have missed."],
      ["Only high-scoring flagged cases", "These do not show false negatives among cleared cases."],
      ["Last year's load forecasts", "These do not label today's decisions."]
    ], "Review outcomes on both sides of the policy decision."]
  ]);

  add("monitoring-slices", "Separate a direct observation of inputs or scores from evidence of prediction quality.", [
    ["counts-base", "Two teams see the same 20% error rate. One reviewed 5 cases and the other 500. What should the release report show?", 3, [
      ["Only the two equal percentages", "The strength and uncertainty of the evidence differ."],
      ["Only aggregate error counts", "This obscures which team generated the evidence."],
      ["Error counts, denominators and review selection by team", "This makes the comparison interpretable."],
      ["The current maximum confidence", "It does not define the reviewed population."]
    ], "A slice metric needs its denominator and sampling context."],
    ["spike", "Today, null postal codes jump from 1% to 35%. Quality labels will arrive tomorrow. What conclusion is justified now?", 2, [
      ["Accuracy fell by 34 percentage points", "A missing-value rate and an outcome rate are different measures."],
      ["An input-quality issue warrants investigation and fallback checks", "The feature shift is observable without reference outcomes."],
      ["The model is definitely still correct", "No labels support this conclusion."],
      ["Only the evaluation metric changed", "A direct input measure changed."]
    ], "Investigate immediate infrastructure signals without treating them as measured error rates."],
    ["stable-overall", "Overall accuracy stays fixed after launch, but complaints about one product rise. Which investigation preserves the signal?", 4, [
      ["Dismiss complaints because average quality is unchanged", "A small group can be hidden by averaging."],
      ["Stop collecting product fields", "That removes evidence needed to find the affected slice."],
      ["Compare only training-set scores", "That does not measure the new release."],
      ["Compare reviewed errors and severities by product and release version", "This tests whether a meaningful subgroup regressed."]
    ], "Check error slices and consequences before declaring a release stable."],
    ["threshold-alert", "A monitoring alert fires because model certainty decreases. Which follow-up distinguishes changed outputs from changed correctness?", 1, [
      ["Sample independently labelled outcomes and compare errors under the same use conditions", "This directly measures correctness and preserves a fair comparison."],
      ["Treat the confidence shift as the exact accuracy change", "Confidence requires calibration and does not supply labels."],
      ["Reweight old models only", "That changes behaviour before measuring the failure."],
      ["Compare interface colours", "This does not test output or outcome changes."]
    ], "Audit both the score distribution and observed outcomes."],
    ["noisy-week", "One thin slice has three reviewed cases and one error. Which reporting choice avoids hiding it or overclaiming?", 3, [
      ["Publish zero errors because the sample is small", "The observed error should remain visible."],
      ["Conclude exactly one third of all future cases will fail", "The sample is too small for such a precise claim."],
      ["Report one error in three reviewed cases and collect a broader representative sample", "This preserves both the observation and its limitations."],
      ["Merge the slice into overall accuracy only", "This removes the subgroup signal."]
    ], "Treat a small observation as evidence to investigate with explicit uncertainty."]
  ]);

  const evaluation = variants("evaluation-code");
  for (let variant = 1; variant <= 12; variant += 1) {
    const tp = variant + 4;
    const fp = 13 - variant;
    const fn = variant % 4 + 1;
    const tn = 20 + variant * 2;
    const asksUrgent = variant % 2 === 1;
    evaluation(`denominator-${variant}`, number(
      `An evaluator counted ${tp} true positives, ${fp} false positives, ${fn} false negatives and ${tn} true negatives. How many ${asksUrgent ? "cases were actually urgent" : "cases were predicted urgent"}?`,
      tp + (asksUrgent ? fn : fp),
      `Join true positives with ${asksUrgent ? "false negatives (both have urgent references)" : "false positives (both have urgent predictions)"}. Add ${tp} + ${asksUrgent ? fn : fp} to get ${tp + (asksUrgent ? fn : fp)}.`,
      "Enter the number of cases", "Check whether you are choosing cases by the reference label or by the predicted flag."
    ));
  }
}
