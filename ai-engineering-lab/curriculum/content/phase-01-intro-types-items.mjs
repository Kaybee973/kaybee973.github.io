const intro = "ai-problem-framing";
const types = "ai-learning-paradigms";

export function addIntroTypes({ concept, choice, truth, number }) {
  const families = concept(intro, "ai-families", "AI methods, outputs and capabilities", "ai-families",
    "A multilayer network labelling a product photo is deep learning used for classification. The same model family can support a generator that creates a product image. Describe the structure, the output and the tested scope separately.");
  families("camera", choice("A factory trains a network on reviewed pass and fail labels. The network has several learned layers and predicts a result for each camera image. The team calls it generative AI because it produces a label. Which description fits its deployed task?", 2, [
    ["Generative AI because a label is new content.", "A choice from existing labels is the classification task described here."],
    ["Deep learning for supervised classification.", "The network has multiple learned layers, and outputs one of two categories."],
    ["Unsupervised deep learning because factory images arrive unlabelled.", "Serving inputs arrive without labels, but the task described is trained to classify."],
    ["A rule-based vision system because it returns the same label for a fixed image.", "Repeatable behaviour does not imply hand-written decision rules."]
  ], "Describe how the network was built and what it returns. This network learns from labelled camera examples and returns a class.",
  { hint: "Check the structure of the model and what kind of answer it returns." }));
  families("word-counts", choice("A program counts word continuations from a collection, then samples successive words from those frequencies to create a sentence. Which conclusions follow? Select all that apply.", [1, 4], [
    ["The program uses a learned pattern to generate text.", "The word counts come from examples and guide production of new sequences."],
    ["The counting code establishes a deep neural network.", "The example supplies a count table and no learned layers."],
    ["The program can verify factual claims because it uses a probability.", "A continuation frequency measures which word followed another in the sample."],
    ["The program demonstrates generation without a deep network.", "A small frequency model is enough to construct a sequence."]
  ], "Generation is about output. Deep learning describes model structure, so a shallow statistical model can also generate text."));
  families("chess", choice("A specialised system wins a championship chess match. Which release claim is warranted by the reported evidence?", 3, [
    ["It can safely recommend hospital schedules because both tasks involve planning.", "The new context has different states, constraints and costs that need their own evidence."],
    ["It has general intelligence because it surpassed experts.", "This demonstrates one capability. A general intelligence claim has a much broader scope."],
    ["It showed high chess capability under the tested conditions.", "The claim matches the task and its documented evidence."],
    ["It demonstrates superintelligence because search evaluated many positions.", "Throughput on one task does not establish capability across intellectual work."]
  ], "State where, how and on what the system was evaluated.",
  { hint: "Check the breadth of the evidence against the breadth of each claim." }));
  families("translator", truth("A translation system builds sentences with a multilayer trained network. Calling it deep learning and calling it generative AI can both be accurate.", true,
    "The trained layers make it deep learning and producing a sentence is generation.",
    "These labels describe different aspects of the same system.",
    "A system can have a multilayer architecture and generate content."));
  families("rule-and-search", choice("A game procedure explores legal moves using scores that a person wrote by hand. It plays new boards without fitting any parameters on examples. What engineering choice does this illustrate?", 4, [
    ["Supervised learning with winning moves as labels.", "The scenario supplies neither reviewed examples nor a fitted predictor."],
    ["Reinforcement learning whenever choices have long-term effects.", "The algorithm searches using fixed scores and does not learn a policy from reward."],
    ["Generation because each searched move is a new output.", "Choosing a legal move is a decision over alternatives."],
    ["AI search with explicitly programmed rules and scores.", "Exploring moves is an AI technique and can work with hand-written rules."]
  ], "Search selects feasible decisions. Learning from examples is a separate way of obtaining estimates that search could use."));
  families("image-source", choice("A product catalogue uses one multilayer model to label existing product photos and a second to draw sample products from a description. What regression test best distinguishes failures in the two tasks?", 1, [
    ["Check photo labels against reviewed classes and judge drawn images against their prompts and quality criteria.", "Each task gets evidence suited to its output."],
    ["Use the percentage of labels that are in the catalogue for both models.", "The generation task does not output product label IDs."],
    ["Require the same exact pixels on every generated sample and compare labels to pixel values.", "Sampling can legitimately yield different images and labels need a class reference."],
    ["Check serving memory for both and treat matching memory as matching quality.", "Memory is operational evidence and cannot reveal task correctness."]
  ], "Comparable production metrics can coexist with different task-specific quality tests.",
  { scenarioType: "design" }));
  families("method-change", choice("A team moves from manually selected colour and shape features to small patterns learned from pixels across several layers. Which change has taken place if both systems still choose a single catalogue label?", 2, [
    ["Classification became generation.", "Both systems still choose from fixed categories."],
    ["The representation changes, while the task remains classification.", "The trained layers compute intermediate features from pixels."],
    ["The new system understands arbitrary photos because it uses raw inputs.", "New inputs or conditions still require validation."],
    ["The first system was necessarily rule-only.", "Hand-designed features can be used by a learned classifier."]
  ], "A representation describes how input information is encoded. A class label describes what the task returns.",
  { hint: "Compare how features are obtained with what remains unchanged at the output." }));

  const outputs = concept(intro, "output-selection", "Prediction, ranking, recommendation and generation", "output-selection",
    "If an article service estimates relevance, maximum score defines an order. Publication rules determine which ranked articles can be recommended. A separate generator can draft text based on eligible sources.");
  outputs("guide-ranking", choice("The help desk must list its three most relevant available guides without altering their text. What output contract fits?", 3, [
    ["One category indicating broad request intent.", "One category cannot provide an ordered list of guide IDs."],
    ["A generated prose answer.", "A new answer would change both the expected output and the evidence needed."],
    ["A ranking of eligible guide IDs after checking availability.", "The contract specifies an ordered list of existing entries under a constraint."],
    ["A regression estimate of one guide's reading time.", "A duration estimate serves a different decision."]
  ], "Candidate order and availability are distinct fields in the service contract.",
  { hint: "Identify whether the service creates new content or orders existing candidates." }));
  outputs("service-window", choice("A customer wants an estimate of how many minutes their parcel will take to arrive. Which objective matches the request?", 4, [
    ["Classify the parcel as domestic or international.", "That category does not estimate a duration."],
    ["Recommend a courier company.", "A courier suggestion is a different decision from estimating arrival time."],
    ["Rank the last five parcels by actual arrival time.", "That produces an order for observed deliveries and no new duration."],
    ["Regress delivery duration and check the error against observed minutes.", "The target and prediction are quantities in the same unit."]
  ], "Regression estimates a number, even when a user interface rounds to whole minutes."));
  outputs("refund-draft", choice("A helpdesk ranks published refund articles then writes a personalised reply. Which distinct checks should the team keep? Select all that apply.", [2, 4], [
    ["Treat a single thumbs-up as proof that every claim is correct.", "A broad approval can coexist with an unsupported or missed claim."],
    ["Check if relevant articles occur near the top of the ranking.", "Review of candidate relevance evaluates retrieval quality."],
    ["Count how many exact company phrases the text contains and treat that as grounding.", "Matching phrases does not establish that every claim follows the source."],
    ["Check the draft's statements against the selected references.", "Generated claims can be checked separately against evidence."]
  ], "The second stage can fail after the first succeeds, so separate evaluation and logging for the two stages."));
  outputs("only-published", choice("A library app estimates a fit score for each guide and returns the highest-ranked guide the current user can access. Which statement correctly locates the recommendation?", 1, [
    ["It is the accessible guide suggested to the user.", "A recommendation is the candidate chosen for presentation after policy checks."],
    ["It is the internal fit score.", "The score is evidence used to choose the recommendation."],
    ["It is the user's final decision to open a guide.", "The user's action can be recorded after the recommendation."],
    ["It is the access rule by itself.", "The access rule decides eligibility and has no preference among eligible items."]
  ], "Trace ranking scores, eligibility, recommendation and user response as separate states."));
  outputs("eligible-count", number("A recommender considers six ranked articles. Its policy excludes three as unpublished and a different one as staff-only. How many articles can be recommended?",
    2, "Start with 6. Removing the three unpublished articles leaves 6 − 3 = 3. Removing the one different staff-only article leaves 3 − 1 = 2.",
    "Enter the eligible article count", "Apply eligibility to the candidates before interpreting their rank."));
  outputs("probability-versus-class", truth("A classifier returns a fraud-risk score for a transaction and the policy compares it against a cutoff. The presence of the numerical score makes the underlying task predicting a fraud class a regression task.", false,
    "The score estimates strength for a categorical target.",
    "The target is a class, even if the classifier uses or returns a number to support its decision.",
    "Choose the task from what the target means. A class probability is a numerical representation of a categorical prediction."));
  outputs("taxonomy-downstream", choice("An application currently estimates delivery minutes, then applies a schedule rule to display on-time or late. If the team replaces only the estimate with a classifier trained directly on historical on-time labels, what must it change in its evaluation?", 3, [
    ["Continue checking only mean error in minutes.", "The classifier does not return a duration with which to calculate minute errors."],
    ["Evaluate the new classifier only against its own likelihood scores.", "Its scores provide no independent reference for correctness."],
    ["Check on-time decisions against recorded on-time labels and retain operational timing metrics separately.", "The predicted quantity changed to a category, while delay can still matter to users."],
    ["Compare exact article rankings produced by the two components.", "The described application does not rank articles."]
  ], "When the model output changes, evaluate the new target directly and keep measurements of the surrounding workflow.",
  { scenarioType: "design", hint: "Inspect the units and definition of the reference target." }));

  const labelled = concept(types, "labelled-learning", "Reference targets in supervised learning", "labelled-learning",
    "For reviewed examples at counts 1 and 5, a new count of 2 has distances |2 − 1| = 1 and |2 − 5| = 3. The nearest reviewed label supplies the estimate. A test set still needs independent review.");
  labelled("reference-delay", choice("A team predicts delivery minutes at dispatch and logs the actual duration after delivery. Which roles do dispatch-time package size and completed delivery duration have?", 4, [
    ["Both are inference features.", "The actual duration has not happened at dispatch."],
    ["Both are targets of the dispatch model.", "Package size is already known and is a candidate input."],
    ["The dispatch ETA is the target, and recorded duration is irrelevant.", "The recorded outcome provides stronger independent evidence of the quantity being predicted."],
    ["Size is a candidate feature, and completed duration is a supervised reference target.", "This respects timing and uses the actual target in training and evaluation."]
  ], "A label can be an observed measurement recorded later. Separate training reference data from prediction-time inputs."));
  labelled("nearest", choice("Reviewed payment-word counts and queues are (0, access), (3, billing), (8, payments) and (12, access). Which queue does a one-neighbour classifier predict for count 6?", 3, [
    ["Access from count 0.", "The absolute difference there is 6."],
    ["Billing from count 3.", "The absolute difference is 3, and a closer example exists."],
    ["Payments from count 8.", "Its absolute difference is 2, the smallest of the four."],
    ["Access from count 12.", "The absolute difference there is 6."]
  ], "The four distances are 6, 3, 2 and 6. The winning row has count 8 and supplies its reviewed class.",
  { hint: "List absolute differences. Use the label attached to the minimum." }));
  labelled("label-audit", choice("Two reviewers disagree about almost every ticket involving both payments and account access. Which change addresses the most immediate supervised-learning problem?", 2, [
    ["Increase training time before changing the data.", "Fitting harder can preserve the disagreement instead of resolving it."],
    ["Write criteria for mixed-intent tickets, review a representative sample together and check agreement again.", "A consistent reference makes the desired task learnable and evaluable."],
    ["Treat the deployed model's predictions as the final labels in the evaluation data.", "This makes the independent evaluation follow the candidate being checked."],
    ["Collapse every disagreement into the most common queue without checking effects.", "This can hide served cases that need distinct handling."]
  ], "Clarify what correct routing means before fitting or evaluating a classifier.",
  { scenarioType: "troubleshooting" }));
  labelled("minutes-average", number("A two-neighbour delivery predictor uses closest reviewed durations of 7 and 15 minutes. What duration does their arithmetic mean predict?",
    11, "Add 7 and 15 to obtain 22. Divide by the two neighbours to obtain 22 ÷ 2 = 11 minutes.",
    "Enter the predicted duration in minutes", "The average is the total duration divided by the number of neighbours."));
  labelled("easy-training", truth("An exact nearest-neighbour model is right on every training row when asked to predict that same row. This shows that it will be equally accurate on future products.", false,
    "A stored case can be its own nearest neighbour, which does not measure behaviour on new cases.",
    "Evaluation on independently labelled examples is needed to measure transfer.",
    "Measure on tickets from the intended products that played no part in fitting or selection."));
  labelled("rare-queues", choice("A classifier reaches 97% accuracy overall, but the reviewed data include only five urgent-language cases. A release would automate that queue. What follow-up supplies relevant evidence?", 3, [
    ["Remove those cases from the report to keep the estimate stable.", "This excludes the population whose experience matters for the release."],
    ["Rely on the overall percentage because five cases have little weight.", "A good aggregate score can hide poor results in a small subgroup."],
    ["Collect representative labelled urgent-language cases and report their errors with the sample size.", "This checks the target population rather than borrowing certainty from another group."],
    ["Use the model's confidence as a replacement for review labels.", "Confident predictions can still be systematically wrong."]
  ], "Identify the decision population and obtain independent reference targets for its relevant subgroups.",
  { scenarioType: "design" }));
  labelled("counts-code", choice("Which reviewed label does the Python prediction return for query 6?", 2, [
    ["Access from the first row.", "Its absolute distance is 5."],
    ["Billing from the second row.", "The second row is exactly one away, which is the smallest distance."],
    ["Access from the third row.", "Its distance is 3."],
    ["A numerical average of the labels.", "The code returns the label from the selected row."]
  ], "The three distances are 5, 1 and 3. Taking min by distance selects (5, billing).",
  { scenarioType: "code", code:
`records = [(1, "access"), (5, "billing"), (9, "access")]
query = 6
prediction = min(records, key=lambda row: abs(query - row[0]))[1]` }));

  const patterns = concept(types, "pattern-discovery", "Grouping unlabelled examples", "pattern-discovery",
    "For point (2, 0) and centres (3, 0) and (0, 3), the squared distances are (2 − 3)² + 0² = 1 and (2 − 0)² + (0 − 3)² = 13. The first centre wins. An analyst still has to interpret the cluster.");
  patterns("topic-discovery", choice("An operations team clusters unlabelled support conversations using message length and login-token counts. Clusters separate short and long messages. What should it do before using the groups as issue types?", 4, [
    ["Name the largest cluster login failure based only on its size.", "Group size gives no evidence of shared issue meaning."],
    ["Score each group ID as its known correct support queue.", "IDs are centre indices and no queue-labelled evaluation data was provided."],
    ["Change the group count until assignments look equally frequent.", "Equal sizes do not establish useful separation of issues."],
    ["Inspect samples and compare groupings with a representation less dominated by message length.", "Inspection and an alternate representation test whether length overwhelms useful semantics."]
  ], "Clustering reflects its input representation. Evaluate whether discovered grouping serves the intended analysis.",
  { scenarioType: "troubleshooting" }));
  patterns("centre", number("A group contains payment-word counts 2, 4 and 6. What payment coordinate replaces its one-dimensional centre in a K-means update?",
    4, "Add the group values to obtain 2 + 4 + 6 = 12. Divide by the three assigned cases to obtain 12 ÷ 3 = 4.",
    "Enter the updated payment count", "Average over cases assigned to the centre."));
  patterns("group-ids", truth("A run labels the groups 0 and 1. A second run exchanges those IDs while keeping the same members within each group. The grouping can still be identical.", true,
    "Cluster IDs name groups. Membership determines whether they match.",
    "Swapping arbitrary group IDs need not change the grouping.",
    "Compare memberships or matched group contents across runs, rather than raw ID equality."));
  patterns("distance", choice("A new ticket is at (2, 1) in payment and login counts. Two centres are (0, 0) and (4, 2). Which assignment is justified by squared distance alone?", 2, [
    ["Centre (0, 0), because the distance is 3 rather than 5.", "Both distances squared are 5 because differences are squared and added."],
    ["Neither centre wins by distance alone, since both squared distances are 5.", "The differences are (2, 1) and (−2, −1). Squaring both pairs gives 4 + 1."],
    ["Centre (4, 2), because negative differences reduce the total.", "A squared negative difference contributes positively."],
    ["The ticket must be excluded because distances cannot tie.", "An implementation may apply a documented tie rule."]
  ], "Compute both totals before assuming a winner.",
  { hint: "Square every coordinate difference before adding." }));
  patterns("replay", choice("A clustering evaluation compares two different centre initialisations. Which observations can show meaningful stability? Select all that apply.", [1, 4], [
    ["The same near-duplicate issue descriptions stay grouped together.", "Stable relationships between cases are useful even if numeric IDs change."],
    ["The job emits exactly the same group numbers for its first two rows.", "Checking two arbitrary IDs is insufficient to show stable grouping."],
    ["A larger log file accompanies the later run.", "Logging volume does not establish stability or useful interpretation."],
    ["Representative examples support the same interpretation in matched groups.", "Interpretation checks whether the structure has the same practical meaning."]
  ], "Inspect membership and meaning under plausible changes in how the method was started."));
  patterns("rare-sensor", choice("A sensor-monitoring team sees a very small cluster. It suspects an equipment fault. Which response treats the cluster as useful evidence without treating it as a diagnosis?", 3, [
    ["Send a formal fault notice for every member immediately.", "An unusual group may reflect a site, unit change or rare normal pattern."],
    ["Remove the group so the remaining clusters look cleaner.", "This can remove the cases the team wants to understand."],
    ["Review members with a domain specialist and check whether known unit changes explain the pattern.", "A review can test both the fault hypothesis and a benign alternative."],
    ["Train on the cluster IDs and assume the resulting classifier confirms the fault.", "Reproducing cluster IDs does not provide independent diagnostic evidence."]
  ], "Pattern discovery proposes a candidate pattern. Trusted observations establish what the pattern means.",
  { scenarioType: "design" }));
  patterns("mean-two-d", choice("A centre currently at (0, 0) receives members (2, 6) and (4, 0). What coordinates does the update produce?", 1, [
    ["(3, 3)", "Average each coordinate independently. (2 + 4) ÷ 2 = 3 and (6 + 0) ÷ 2 = 3."],
    ["(6, 6)", "These are coordinate sums before division."],
    ["(2, 6)", "K-means can place a centre between observations rather than selecting one member."],
    ["(2, 2)", "The update uses observed coordinate values rather than the number of members for each coordinate."]
  ], "The centre of the assigned set is given by two separate means.",
  { hint: "Use one mean for the first coordinate and another for the second." }));

  const derived = concept(types, "derived-labels", "Pseudo-labels and self-supervised targets", "derived-labels",
    "A classifier calling an unreviewed case billing supplies a pseudo-label. Hiding the observed word “reset” supplies a self-supervised target. Each target has a different source and a later queue deployment needs independently reviewed examples.");
  derived("sources", choice("Pipeline A hides an observed word and predicts it. Pipeline B predicts an unreviewed ticket's queue, then retrains on accepted guesses and human queue labels. What distinguishes the targets?", 2, [
    ["Both targets are human labels because the tickets were written by people.", "Human authorship of the original text is different from reviewed supervision on the task."],
    ["A gets the target directly from text and B gets new queue targets from a model.", "One reconstructs an observed item and the other accepts predictions for a downstream task."],
    ["A uses no learning signal and B uses simulator rewards.", "Both have explicit targets and neither uses action rewards."],
    ["Both pipelines have the same target because both read tickets.", "Input source does not determine what the model is trying to predict."]
  ], "Trace where the expected answer comes from before naming the paradigm.",
  { hint: "Ask whether the target is observed in the example or guessed by another model." }));
  derived("filter", number("Pseudo-label scores for four cases are 0.93, 0.90, 0.64 and 0.99. The procedure keeps scores strictly above 0.90. How many cases does it add?",
    2, "Only 0.93 and 0.99 are greater than 0.90. Equality and values below the cutoff fail this rule.",
    "Enter the number of accepted pseudo-labels", "Check how the rule treats equality."));
  derived("label-audit", choice("A semi-supervised model assigns high scores to incorrect queue labels for a new product. What change best tests whether another pseudo-labelling round will help?", 4, [
    ["Lower the cutoff to increase the quantity of guesses.", "This can increase exposure to systematic errors."],
    ["Use a held-out set labelled entirely by the current base model.", "This only checks agreement with the original model's errors."],
    ["Track the number accepted and promote when it increases.", "Volume by itself is no evidence of label quality."],
    ["Audit accepted cases by product and compare against a trusted independent sample.", "This measures accepted-label quality and whether the downstream task improves."]
  ], "High scores only justify accepting guesses after performance is checked on the relevant distribution.",
  { scenarioType: "troubleshooting" }));
  derived("paired-stages", choice("A service first trains on hidden words and then updates its network using reviewed priority labels. What evidence applies to the second stage? Select all that apply.", [2, 3], [
    ["Accuracy at reproducing hidden words is the only necessary evidence.", "First-stage quality can be useful, but the second stage changes the target."],
    ["Evaluate priority predictions on newly reviewed cases.", "The new labels provide independent evidence for the deployed target."],
    ["Compare the adapted model with the same classification pipeline trained without pre-training.", "This tests whether the earlier task helped the intended use under comparable conditions."],
    ["Use the model's own priority output as the correct result.", "This would hide disagreement with the operational definition of priority."]
  ], "Choose evaluation evidence tied to the final workflow, and use a controlled comparison for the contribution of pre-training.",
  { scenarioType: "design" }));
  derived("source-index", choice("A pre-training helper masks position 2 (counting from zero) in 'Carefully verify billing records'. Which input and target does it create?", 2, [
    ["'Carefully [MASK] billing records' with target verify.", "Verify is the second word, at index 1."],
    ["'Carefully verify [MASK] records' with target billing.", "Billing is the third word, at index 2."],
    ["'Carefully verify [MASK] records' with target invoice.", "This would substitute a guess for the actual word."],
    ["'Carefully verify billing [MASK]' with target records.", "Records is the fourth word, at index 3."]
  ], "Index zero is Carefully, index one is verify and index two is billing.",
  { hint: "Number the words starting at zero and keep a copy of the observed target." }));
  derived("use-similar", truth("Adding unrelated unlabelled traffic with high pseudo-label confidence guarantees an improvement over a baseline trained on trusted labels.", false,
    "High scores can survive a change in input distribution even when predictions are wrong.",
    "Production-like reviewed cases are needed to establish improvement.",
    "Keep a trusted baseline and validate the composition of the unlabelled pool before another fitting round."));
  derived("pseudo-code", choice("A developer wants only guesses strictly above 0.90. With the displayed list, what does the helper return?", 1, [
    ["Billing only.", "0.96 exceeds the threshold. 0.90 merely equals it and 0.81 is lower."],
    ["Billing and access.", "Access scores exactly 0.90 and fails a strict greater-than condition."],
    ["All three labels.", "The last two items fail the required condition."],
    ["Access only.", "Access fails the cutoff and billing exceeds it."]
  ], "Check the inequality for each row independently.",
  { scenarioType: "code", code:
`suggestions = [("billing", 0.96), ("access", 0.90), ("status", 0.81)]
kept = [label for label, score in suggestions if score > 0.90]` }));

  const sequential = concept(types, "sequential-learning", "States, actions and rewards", "sequential-learning",
    "A first action can earn 2 immediately and lose 5 at deadline, giving a return of −3. A different action could earn 0 then 4, giving 4. Compare full episodes and test reward incentives against real outcomes.");
  sequential("delayed", number("A simulated scheduling policy earns 4 points immediately, loses 9 when an urgent case misses its deadline, and earns 2 at final closure. What is its total undiscounted return?",
    -3, "Treat the loss as a negative reward and add all three. 4 + (−9) = −5, then −5 + 2 = −3.",
    "Enter the signed total reward", "A delayed loss contributes its full negative value in this exercise."));
  sequential("reward-gap", choice("An agent receives one point whenever any request is closed. The measured number of closed tickets increases but customer reopens also increase. Which follow-up tests an objective mismatch?", 4, [
    ["Train longer against the same closure reward.", "More optimisation may strengthen the behaviour causing reopens."],
    ["Change to clustering since the ticket dataset lacks categories.", "Clustering does not address whether the chosen reward fits the policy goal."],
    ["Compare final model parameter counts.", "Parameter count has no direct relationship with correct resolution."],
    ["Measure reopens and overdue urgent cases separately and revise the simulated reward with domain reviewers.", "This checks the operational goal and attempts to align feedback with it."]
  ], "An agent can improve its measured reward while its effect on people deteriorates.",
  { scenarioType: "troubleshooting" }));
  sequential("comparison", choice("Two policies start from the same simulated queue. A earns 5 immediately then −6. B earns 1 immediately then 3. Which conclusion is warranted by these runs?", 2, [
    ["A performed better because its first reward was 5.", "Its total return is 5 − 6 = −1."],
    ["B earned the higher observed total for this starting state. Additional evidence is needed for other states.", "B earns 1 + 3 = 4, and this comparison describes two observed runs."],
    ["B will perform better in every live queue because 4 is positive.", "A positive reward on one simulated run is insufficient evidence for deployment."],
    ["The returns are equal because both policies use two actions.", "Equal trajectory length does not imply equal total reward."]
  ], "Sum the rewards across each episode, then keep the claim within the tested conditions.",
  { hint: "Compare complete episode totals in the stated state." }));
  sequential("choice-control", choice("A team first sends an urgent ticket in one simulator trial and a routine ticket in another. It wants the observed difference to inform the effect of that first choice. What should it control? Select all that apply.", [1, 3], [
    ["Use equivalent starting states or compare within matched starting state groups.", "Comparable starts reduce differences unrelated to the choice."],
    ["Let each trial define a different meaning of a reward point.", "Totals using different units or objectives cannot be compared directly."],
    ["Use the same subsequent policy and evaluation rules for both choices.", "Consistent continuation and measurement improve comparability."],
    ["Stop as soon as one initial reward is higher.", "This removes the delayed effects that motivated the comparison."]
  ], "A fair simulator comparison holds the environment, continuation and objective consistent as far as possible.",
  { scenarioType: "design" }));
  sequential("supervision-boundary", choice("A new messaging tool only needs to map each single request to a reviewer-defined category. The batch has many reliable target labels and the system never chooses actions affecting later states. Which baseline fits?", 1, [
    ["A supervised classifier evaluated on fresh reviewed requests.", "The inputs are paired with the exact category target the service needs."],
    ["A reinforcement learner rewarded for how often users later return.", "The reward introduces a different objective without a stated sequential decision problem."],
    ["A clustering model that treats group IDs as queue labels.", "Cluster numbering has no independent correspondence to the provided categories."],
    ["A next-word generator evaluated only by its language accuracy.", "That test measures a different capability from assigning a reviewer-defined category."]
  ], "Choose the learning setup that reflects the signal and the operational job."));
  sequential("explore-live", truth("A simulated policy safely tried several low-priority routing actions. The simulation result alone establishes that it is safe to explore the same unfamiliar actions on real urgent cases.", false,
    "A simulator leaves assumptions about real-world consequences unverified.",
    "Exploration on live urgent cases can cause harm and requires a different release decision.",
    "Compare real outcomes with the simulation assumptions and constrain any approved operational rollout."));
  sequential("episode-mean", number("A policy has simulated returns of −2, 4 and 7. What is its mean return over these three episodes?",
    3, "Sum the returns first. −2 + 4 + 7 = 9. Divide by three episodes to obtain 9 ÷ 3 = 3.",
    "Enter the mean reward points", "Count each episode once in the mean."));

  const distanceValues = [[1, 4, 5], [2, 3, 8], [-2, 2, 6], [3, 6, 9], [5, 8, 12]];
  for (const [caseNumber, [point, centre, other]] of distanceValues.entries()) {
    const firstDistance = Math.abs(point - centre);
    const secondDistance = Math.abs(point - other);
    patterns(`distance-check-${caseNumber + 1}`, number(
      `An analyst groups tickets by a scaled payment signal. This ticket has value ${point}. The two trial centres are ${centre} and ${other}. What is the smaller squared distance?`,
      Math.min(firstDistance ** 2, secondDistance ** 2),
      `The distances are |${point} − ${centre}| = ${firstDistance} and |${point} − ${other}| = ${secondDistance}. Their squares are ${firstDistance ** 2} and ${secondDistance ** 2}. Take the smaller square.`,
      "Enter the smaller squared distance", "Square each difference before choosing the smaller result."
    ));
  }

  const rewards = [[3, -7, 2], [4, -3, 6], [0, -5, 3], [6, -4, 2], [2, -6, 8]];
  for (const [caseNumber, [first, second, third]] of rewards.entries()) {
    const total = first + second + third;
    sequential(`return-check-${caseNumber + 1}`, number(
      `A simulated queue policy earns ${first} points at intake, ${second} when the deadline passes and ${third} at closure. What is the full undiscounted return?`,
      total,
      `The first two steps give ${first} + (${second}) = ${first + second}. Add the closure reward to obtain ${first + second} + ${third} = ${total}.`,
      "Enter the signed return", "Include every observed reward, even when its value is negative."
    ));
  }
}
