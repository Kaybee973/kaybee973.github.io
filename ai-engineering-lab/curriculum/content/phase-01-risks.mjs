export const responsibleAI = {
  id: "ai-evaluation-and-oversight",
  title: "Limitations, Risks and Responsible AI",
  prerequisites: [
    "Introduction to Artificial Intelligence. Be able to distinguish a reference label, a prediction and an executed action.",
    "Machine Learning Lifecycle. Be able to choose independent test cases and compare a score with a cutoff.",
    "Addition, subtraction, multiplication and division. The worked examples show how to convert a fraction to a percentage.",
  ],
  objectives: [
    "Calculate the four outcomes of a binary urgency decision and compare a model with a rule on the same cases.",
    "Explain why higher accuracy and lower estimated error cost can lead to different release decisions.",
    "Trace a workflow that can abstain and measure the resulting automation coverage and review demand.",
    "Diagnose unsupported generated claims, uncertainty, distribution shift and performance differences across groups.",
    "Distinguish transparency, explainability, interpretability, privacy and security and choose controls for each.",
    "Design meaningful review, monitoring, accountability and rollback for a bounded support-triage pilot.",
  ],
  html: `
<h2 id="responsible-use">Start with the outcome a person experiences</h2>
<p>Imagine a support team adding two AI features. An urgency model suggests which tickets to handle first. A writing assistant drafts replies from the help centre. A mistaken priority can leave someone waiting for needed help. An invented refund promise can make someone act on terms the organisation never offered. Before either feature goes live, the team needs to know who could be affected, how to detect a mistake and who can correct it.</p>
<p>A <strong>limitation</strong> is something the system cannot reliably do under its intended conditions. A <strong>risk</strong> is the possibility of a harmful outcome when the system is used. For example, a model has little evidence about tickets written in a language missing from its training set. The team then risks delaying people who use that language. A <strong>control</strong> is a measure that changes how likely the harm is or how severe it can be. Routing the new language to a staffed review queue limits the risk while the team collects independent labels.</p>

<h2 id="error-costs">Count the outcomes before deciding what to automate</h2>
<p>A learned support router finds urgent cases that the current rule misses. On the first pilot shift it flags so many tickets that the reviewer cannot reach all of them. The improvement in detection only helps when someone can act on it. Replay both policies against the same independently labelled tickets. Keep two separate questions in the release review: did the predictor recognise urgent cases, and could the response workflow handle the action it proposed?</p>
<p>A <strong>confusion matrix</strong> is a table of counts for actual and predicted classes. Here the positive class means urgent. A reference reviewer supplies the actual class using a written rubric. A policy predicts positive when it flags the ticket. Read the row for the label and the column for the flag. Each ticket belongs to one cell.</p>
<table>
  <caption>Four outcomes when a policy flags tickets for urgency review</caption>
  <thead><tr><th scope="col">Reference label</th><th scope="col">Flagged</th><th scope="col">Unflagged</th></tr></thead>
  <tbody>
    <tr><th scope="row">Urgent</th><td>True positive (TP), a caught urgent case</td><td>False negative (FN), a missed urgent case</td></tr>
    <tr><th scope="row">Routine</th><td>False positive (FP), an unnecessary urgent review</td><td>True negative (TN), a routine case left unflagged</td></tr>
  </tbody>
</table>
<p>Take 24 independently labelled tickets from one shift. Six are urgent and 18 are routine. The rule flags five tickets, including four urgent ones. The model flags ten tickets, including all six urgent ones. To find the rule's misses, start with all six urgent cases and subtract the four it caught. That leaves two false negatives. To find its false alarms, start with its five flags and subtract the four urgent flags. That leaves one false positive. Of 18 routine tickets, 18 − 1 = 17 are correctly unflagged.</p>
<table>
  <caption>Replay both policies on the same 24 labelled cases</caption>
  <thead><tr><th scope="col">Policy</th><th scope="col">True negative</th><th scope="col">False positive</th><th scope="col">False negative</th><th scope="col">True positive</th><th scope="col">Review demand</th></tr></thead>
  <tbody>
    <tr><th scope="row">Rule</th><td>17</td><td>1</td><td>2</td><td>4</td><td>5</td></tr>
    <tr><th scope="row">Model</th><td>14</td><td>4</td><td>0</td><td>6</td><td>10</td></tr>
  </tbody>
</table>
<p>For the model, 6 − 6 = 0 urgent cases were missed and 10 − 6 = 4 routine cases were flagged. Its remaining 18 − 4 = 14 routine tickets were correctly unflagged. As consistency checks, the four outcome counts add up to 24 for each policy, and the two cells in the urgent row add up to six for both policies.</p>
<p><strong>Accuracy</strong> is the share of all cases labelled correctly. For the rule, add 17 correct routine predictions and four correct urgent predictions to obtain 21, then divide by 24. The result is 0.875, or 87.5% after multiplying by 100. The model is correct on 14 + 6 = 20 of 24 cases, approximately 83.3%. <strong>Urgent recall</strong> is the share of truly urgent cases that were caught. The rule caught 4 ÷ 6, about 66.7%, and the model caught 6 ÷ 6, or 100% on this sample. These measures answer different questions. A shift with zero urgent cases has no measured urgent recall because its denominator is zero.</p>
<p>Suppose stakeholders assign eight example cost units to an urgent miss and one to an unnecessary review. Calculate cost as eight times FN plus FP. The rule incurs 8 × 2 + 1 = 17 units. The model incurs 8 × 0 + 4 = 4 units. These are agreed example weights, so neither the weights nor the estimated costs generalise to another operation without evidence. The cost score also leaves out delays caused by a queue backlog. With six review slots, the rule fits the budget and the model exceeds it by ten minus six, or four slots. A viable rollout needs a feasible way to use the detections. For example, test whether always handling independently verified incidents and prioritising the rest can satisfy both the miss and capacity limits on new shifts.</p>

<h2 id="selective-automation">Abstain when the score or input calls for review</h2>
<p>A prediction score orders cases by a model's estimated strength. To read a score as a probability, first check <strong>calibration</strong>, the agreement between reported probabilities and observed frequencies on comparable data. Suppose 20 evaluated tickets scored near 0.80 and 12 were urgent. The observed share is 12 ÷ 20 = 0.60, or 60%. That sample gives reason to check whether the 0.80 scores are too high. It does not establish the exact probability of a specific ticket. Examine multiple score bands, record counts, and verify with fresh labels from the intended traffic. Once workflow behaviour changes, repeat the check.</p>
<p><strong>Abstention</strong> is an explicit decision to withhold an automatic prediction-based action. In this example a high score takes an urgent routing path, a low score takes a routine routing path and the middle range requires a reviewer. A missing or invalid score also requires a reviewer. An authorisation rule or a trusted verified-incident signal can apply before these cutoffs. The exact precedence belongs in the policy contract and tests.</p>
<figure class="lesson-flow">
  <figcaption>Trace one ticket from the automatic policy to the outcome record.</figcaption>
  <ol>
    <li><strong>Validate.</strong> Check the trusted fields and permitted actions.</li>
    <li><strong>Score.</strong> Apply the fixed model to available inputs.</li>
    <li><strong>Decide.</strong> Route very high or very low scores when allowed. Send ambiguous and invalid cases to review.</li>
    <li><strong>Observe.</strong> Record the dispatch, any reviewer override and later reference label separately.</li>
  </ol>
</figure>
<p>For eight scores, use an urgent cutoff of 0.87 inclusive and a routine cutoff of 0.58 inclusive. First group scores at or above 0.87: 0.95, 0.91 and 0.87 give three automatic urgent routes. Next group scores at or below 0.58: 0.58 and 0.54 give two automatic routine routes. The remaining 0.76, 0.71 and 0.67 give three reviews.</p>
<p><strong>Automation coverage</strong> is the fraction of eligible cases the policy handles automatically. Here the starting population is all eight cases. Add the three automatic urgent and two automatic routine routes to get five. Divide five by eight to get 0.625, then multiply by 100 to obtain 62.5%. The other three out of eight, or 37.5%, need review. Coverage is a workflow measure. These eight scores lack reference labels, so they cannot tell us whether either automatic branch was accurate. On labelled cases, narrow or widen the review band and remeasure both automated errors and required review work.</p>

<h2 id="model-uncertainty">Ask why an individual case is uncertain</h2>
<p><strong>Model uncertainty</strong> concerns how much trust to place in a prediction under the circumstances. Different causes call for different responses. If a ticket says only “it still fails,” the information needed to decide may be missing. Asking the customer which service is down can reduce that ambiguity. If a ticket clearly describes an issue in a product released yesterday, the model may lack experience with cases like it. A product specialist can decide today and help label a representative sample for later evaluation. A poorly trained model can still score either case highly. Use input checks, data known about the deployment and evaluated fallback rules as well as the score.</p>
<p>Calibration asks whether predicted probabilities agree with observed frequencies in a group. The local uncertainty question is whether this decision has enough evidence for the proposed action. Suppose a score band contains 20 tickets and 12 have already been labelled. Nine of those are urgent. The current labelled share is 9 ÷ 12 = 75%. The other eight outcomes are unknown. If none of those eight is urgent, the final share is 9 ÷ 20 = 45%. If all eight are urgent, it is (9 + 8) ÷ 20 = 85%. Until the labels arrive, the 75% measurement represents the labelled subset only. Prioritise collecting the missing evidence before making a strong calibration claim.</p>

<h2 id="hallucinations">Check generated claims against evidence</h2>
<p>A <strong>hallucination</strong> is a generated assertion that is wrong or fabricated even though it may sound convincing. NIST calls this failure <em>confabulation</em>. A language model learns patterns that help it produce plausible text, and fluent completion can occur without verification of the stated facts. A classifier assigning the wrong priority is a prediction error. A writing assistant inventing a non-existent refund clause is a generated factual failure. An assistant writing a fictional customer for a sample script is performing the creative task it was given. <a href="https://doi.org/10.6028/NIST.AI.600-1">NIST Generative AI Profile, section on confabulation</a></p>
<p><strong>Evidence</strong> is information a reviewer can trace to an authorised source and check. <strong>Grounding</strong> relates the model's answer to that evidence. First break a draft into claims that can be checked. Next confirm that the source exists, applies to this product, time and customer case, and actually supports each claim. A true fact about one plan can become false when applied to a different plan. If a source does not settle the question, describe what is unknown and choose a safe route such as showing the approved article or escalating to a specialist. This process also detects missing retrieval and mismatched documentation even when the factual claim happens to be correct.</p>
<table>
  <caption>Compare three draft claims with current, approved sources</caption>
  <thead><tr><th scope="col">Draft claim</th><th scope="col">Evidence found</th><th scope="col">Decision and reason</th></tr></thead>
  <tbody>
    <tr><td>“A Basic-plan request can be filed within 14 days.”</td><td>The current Basic article says requests can be filed within 14 days.</td><td>Supported. Confirm the customer has the Basic plan and retain the approved source version.</td></tr>
    <tr><td>“You can request an automatic refund within 30 days.”</td><td>The cited article permits submitting a Basic request within 14 days and leaves approval to a reviewer.</td><td>Contradicted. Correct the time limit and remove the unsupported automatic promise before sending.</td></tr>
    <tr><td>“A Partner-plan request must be filed within seven days.”</td><td>No current Partner article is available. The link points to a page about shipping.</td><td>Insufficient evidence. Refer the question to the policy owner and avoid committing to a window.</td></tr>
  </tbody>
</table>
<p>Give the reviewer a claim and a source side by side, with the document date and version. Measure unsupported claims on a sample, including questions where no approved answer exists. Fix the retrieval step when it returned the wrong plan. Fix the generation or approval workflow when the correct evidence was present but the draft contradicted it. A citation and a confident tone are weak signals compared with checking the actual text.</p>

<h2 id="fairness-and-data">Measure who receives good service</h2>
<p><strong>Bias</strong> can arise when recurring patterns in data, modelling choices or human decisions systematically favour some results over others. A review policy may classify urgent reports written in a familiar style more accurately because training examples mainly came from one channel or language. Earlier practices, such as treating certain reporters as less credible, can also become part of labels used as reference answers. <strong>Fairness</strong> concerns how benefits, errors and burdens are distributed and justified. Ticket reviewers may choose missed urgent cases and review delays as relevant harms. A different workflow may require measuring wrongful flagging or access to an appeal. Each choice should name the harm, who is affected and the denominator used. <a href="https://doi.org/10.6028/NIST.SP.1270">NIST guidance on identifying and managing bias</a></p>
<p><strong>Data quality</strong> includes accuracy and consistent definitions, completeness of relevant fields, correct units, and timeliness. <strong>Representativeness</strong> concerns how well data reflect the population and conditions in which decisions will be made. A perfectly labelled daytime English-only sample may have high data quality within its scope and still fail to represent night shifts and other languages. A wide sample can be representative of traffic and still contain incorrect urgency labels. Compare data collection coverage with actual use and check label quality directly with double review and adjudication. The causes can sit at collection, labelling, modelling or deployment, so check the pipeline rather than immediately changing a threshold.</p>
<p>Suppose a pilot processes 40 urgent cases from a chat channel and misses four. It processes 10 urgent cases from email and misses three. The chat miss rate is 4 ÷ 40 = 10%. The email miss rate is 3 ÷ 10 = 30%. Subtract 10 from 30 to obtain a gap of 20 percentage points. Overall the pilot missed (4 + 3) ÷ (40 + 10) = 7 ÷ 50 = 14%. That 14% averages over the two channels and may obscure greater harm in email. With only ten urgent email cases, one case changes the email rate by 10 percentage points. Inspect case quality and follow up with more independently reviewed email examples before claiming that the gap is stable or determining its cause.</p>
<p>Investigate group differences using relevant, responsibly acquired data. A language can be useful for operational measurement and still overlap with other circumstances such as channel or product. Check meaningful combinations when there are enough cases. Excessively fine grouping can make results volatile and make people identifiable. Limit access, report counts at an appropriate level and track how much of the population has no recorded group. A single common cutoff applies the same rule, yet populations with different model errors can still experience different outcomes.</p>

<h2 id="explanation-and-transparency">Explain a decision and make it possible to challenge</h2>
<p><strong>Transparency</strong> means giving the relevant people a clear view of how AI is used, how decisions are reviewed, and who controls the workflow. A customer can learn that an AI router suggests priority, a human can review the decision, and a support channel can receive a correction. A deployment reviewer can inspect documented intended uses, evaluation slices and model versions. That information answers who and what is involved.</p>
<p><strong>Explainability</strong> describes the mechanism or factors behind an output in terms appropriate to the audience. For an explicit rule, the route trace can identify the exact branch. For a learned score, an explanation tool may estimate which input features influenced a prediction. <strong>Interpretability</strong> concerns what an output means in context. For example, the number 0.72 is an estimated urgency score on a named scale. It falls in the team's review band. If it has not been calibrated, a reviewer cannot treat it as a 72% frequency. These concepts support one another and address different questions. <a href="https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/">NIST AI RMF trustworthiness characteristics</a></p>
<table>
  <caption>Explain a deferred ticket to the people who can act on it</caption>
  <thead><tr><th scope="col">Question</th><th scope="col">Information to provide</th></tr></thead>
  <tbody>
    <tr><td>Where was AI used, and who can change the result?</td><td>The model estimates urgency, the ticket is assigned to human review, and a queue owner can reassign it. Provide the correction route.</td></tr>
    <tr><td>Why did this case enter review?</td><td>The validated score was 0.72, between the inclusive routine cutoff of 0.58 and the urgent cutoff of 0.87. The middle branch sent it to review.</td></tr>
    <tr><td>What does 0.72 mean for this ticket?</td><td>The score is above the routine cutoff and below the urgent cutoff. Reliability and probability interpretation depend on evidence from comparable cases.</td></tr>
  </tbody>
</table>
<p>That example faithfully explains the workflow branch. It leaves open why the learned scorer assigned 0.72. A separately generated rationale may sound plausible and still misdescribe the model. Verify proposed explanations against actual pipeline traces, use small input tests when appropriate and state which part is explained. A correlation or feature attribution can indicate an association in the fitted model. Establishing a real-world cause requires additional evidence. Avoid publishing other customers' records in an effort to make a decision transparent.</p>

<h2 id="privacy-and-protection">Limit personal information at each step</h2>
<p><strong>Privacy</strong> concerns the effects of collecting and using data about people, including uses they might reasonably not expect. <strong>Data protection</strong> is the set of measures that safeguard those records and govern how they are processed. <strong>Security</strong> helps prevent unauthorised reading, changes or interruptions. Access can be correctly restricted while a system still collects far more than it needs. Encryption can protect storage while an organisation still keeps records longer than its purpose requires. Map what information enters collection, training, prompts, logs and archives, and decide which fields each step genuinely needs. <a href="https://www.nist.gov/privacy-framework">NIST Privacy Framework</a></p>
<p>Compare two logs for the same ticket. A raw debug log stores a person's email, the full message, an account balance, the routing score and the action. A decision record stores a restricted case reference, model and policy versions, a score band, the action and the time. The second record can answer which policy branch ran and who owns follow-up. An authorised investigator can separately open the original when a reported issue requires it. A case reference that can be joined back to a person still needs protection. Define access, retention and deletion for versions and copies, and verify that routine diagnostics do not quietly reintroduce raw text.</p>

<h2 id="security-boundaries">Keep authority in application controls</h2>
<p>A language model can read both genuine instructions and text that merely describes instructions. <strong>Prompt injection</strong> is a security problem in which an input attempts to change the system's intended behaviour through this shared text channel. In a direct case the content arrives through a user's message. In an indirect case it enters through a document, ticket attachment or other content the application supplies to the model. Both are about who can control behaviour. A model that invents a ticket policy without any external attempt has a factual reliability problem. A model steered by document text to act outside its intended authority has an input trust problem. <a href="https://owaspai.org/docs/2_threats_through_use/#22-prompt-injection">OWASP AI Exchange prompt injection overview</a></p>
<p>A <strong>trust boundary</strong> is a point where data or a requested action crosses into a part of the system with different permissions. Imagine a draft-only writing assistant with an approved help article and a customer attachment containing the harmless placeholder <code>[external suggestion]</code>. The attachment is untrusted evidence. It confers no new permissions. Keep the assistant limited to drafts. Validate model outputs against a narrow schema, independently confirm document permissions and the recipient, and require an authorised reviewer before sending. Record and test rejected actions. Document source allowlists, scoped service accounts and review help at different boundaries. Putting instructions and content in clearly labelled fields can assist model behaviour; the application still enforces consequential permissions.</p>
<ol>
  <li>An intake service identifies the source of each input. Server records establish role and permissions.</li>
  <li>The draft assistant reads only evidence approved for the case. Its output is a proposal.</li>
  <li>The application validates the proposal and checks the authenticated reviewer and recipient against its own rules.</li>
  <li>The sending service uses a scoped identity, records the reviewed decision and rejects proposals outside scope.</li>
</ol>
<p>Check these controls with local, fictional records and a stub for the sending service. Give it a valid draft and another draft whose claimed authority disagrees with the recorded reviewer. The first may continue only if all application conditions are satisfied. The second must remain unsent. Inspect the outcome log and check that rejected records cannot begin dispatch. This fixture tests the action boundary without using a model or sending anything to a customer.</p>

<h2 id="human-oversight">Make the reviewer a decision-maker</h2>
<p>A review queue creates work. Publish who owns it on each shift, how quickly decisions must be made and what happens during an outage or a surge. Give reviewers the evidence needed to challenge a recommendation, enough time to decide and an accessible way to override it. If the tool preselects approval and makes reversal slow, it can encourage rubber stamping. Check override reasons and periodically review a sample without showing the model's recommendation. Reviewers can disagree too. Use a labelling guide and an adjudication path for difficult cases.</p>
<p>Record the final action and enough context to reconstruct why it happened. Use a restricted ticket identifier with policy and model versions, the branch selected, the review disposition and timestamps. Avoid copying message text into the operational log when authorised reviewers can access the source directly. Review access, permitted fields and retention with the workflow owner.</p>
<p>Sampling only flagged tickets tells you about their outcomes. It leaves misses among the unflagged group unmeasured. Sample both branches and ask reviewers to label the cases independently. If the evaluation samples different proportions from each branch, keep those proportions with the records so an aggregate can account for them. The team can start by reporting rates within each sampled branch and its sample size.</p>
<p>Continuous measurement, clear ownership and response options are part of risk management across the system lifecycle. <a href="https://airc.nist.gov/airmf-resources/airmf/5-sec-core/">NIST AI Risk Management Framework 1.0 core</a></p>

<h2 id="monitoring">Monitor the system after rollout</h2>
<p>Start in <strong>shadow mode</strong> by comparing the new candidate's proposed routes with today's workflow without dispatching from the candidate. This measures what it would have recommended on part of real traffic. For a later limited rollout, give the operator a tested route back to the original rule and a way to isolate the affected queue. Write the guardrails down before the rollout. For example, do not exceed six reviews in any pilot shift. Pause if observed misses exceed the agreed maximum, or if the most urgent review waits longer than the agreed response window.</p>
<table>
  <caption>Separate immediate signals from evidence that needs reference labels</caption>
  <thead><tr><th scope="col">When observed</th><th scope="col">Measure</th><th scope="col">Action to investigate</th></tr></thead>
  <tbody>
    <tr><th scope="row">At routing time</th><td>Missing score and fallback rate, by product and channel</td><td>Compare model, preprocessing and policy versions before diagnosing a jump.</td></tr>
    <tr><th scope="row">During each shift</th><td>Review arrivals, backlog and the age of the oldest urgent review</td><td>Invoke the overflow or fallback when thresholds are crossed.</td></tr>
    <tr><th scope="row">After labels arrive</th><td>Misses out of urgent cases and false alarms out of flagged or routine cases, with the denominator named</td><td>Compare the same labels across the candidate and baseline. Break out supported teams and languages.</td></tr>
  </tbody>
</table>
<p>A small subgroup can disappear in an aggregate. If the original workflow misses one out of ten urgent tickets in language A and four out of 100 in language B, the reported rates are 10% and 4%. Together the missed count is five out of 110, approximately 4.5%. Report both the counts and the subgroup rates. Ten urgent cases provide limited evidence about language A, so investigate those examples and collect more data before asserting a stable difference. An upward shift in missing scores can trigger an immediate check. It cannot reveal a change in actual accuracy until labels arrive.</p>

<h3 id="distribution-shift">Watch for a change in the conditions that made the model useful</h3>
<p>A <strong>distribution</strong> describes how common different values or outcomes are. A <strong>distribution shift</strong> occurs when those patterns change between the data used to build or evaluate a model and the data it now sees. During a launch week, a chat share rising from 20 of 100 tickets to 60 of 100 is a change in the mix of inputs. Changes in the overall percentage of urgent tickets are changes in how common the labels are. A revised support policy can make a familiar complaint urgent where it previously was routine. That changes the relationship between the input and the right answer. Different shifts can occur together. Each points to a different investigation.</p>
<p>Work out what changed before retraining. Compare input mix, field availability and recent pipeline versions. When independent labels arrive, compare errors on stable groups and new use cases. If the urgency rubric changed, update the label process, evaluation data and routing policy ahead of a new model. If a logging deployment broke a field, restore the data pipeline and replay a verified baseline. If the problem is credible performance deterioration, restrict use or roll back while a candidate learns from freshly labelled, representative records. A dramatic change in inputs can justify investigation immediately. A change in measured performance requires outcome evidence.</p>

<h2 id="responsible-development">Assign ownership from proposal through recovery</h2>
<p><strong>Responsible AI development</strong> is the way a team makes design and release decisions with affected people, tests the likely harms, and responds to new evidence. A risk register is a short record of risks, evidence, controls and owners. Governance names who decides acceptable use, who can suspend the system and which records must be available. Human <strong>accountability</strong> includes the obligation and authority to explain, correct and follow up on the effects of a decision. A reviewer can override a ticket. A named service owner can suspend routing, investigate patterns and contact affected people. These are separate responsibilities. <a href="https://airc.nist.gov/airmf-resources/airmf/5-sec-core/">NIST AI RMF govern, map, measure and manage</a></p>
<table>
  <caption>Example risk register for the support team</caption>
  <thead><tr><th scope="col">Scenario and people affected</th><th scope="col">Evidence and control</th><th scope="col">Owner and response</th></tr></thead>
  <tbody>
    <tr><td>Email from a new region receives slower urgent handling.</td><td>Measure urgent misses and queue delay by region and channel with denominators. Route unsupported products to specialist review while labels are gathered.</td><td>Support operations owner. Pause the affected queue when its pilot guardrail is crossed.</td></tr>
    <tr><td>A draft promises a refund based on an expired article.</td><td>Require approved, current evidence and approval. Sample approved and deferred drafts for unsupported claims.</td><td>Policy owner corrects the article. Support supervisor checks already sent messages and resolves customer impact.</td></tr>
    <tr><td>A ticket's raw contents persist in debug logs.</td><td>Confirm allowed diagnostic fields, access controls and retention. Test that the processing path records only approved fields.</td><td>Data steward investigates the affected data and verifies remediation. Incident owner manages notification and follow-up according to the organisation's policy.</td></tr>
  </tbody>
</table>
<p>During design, map stakeholders, allowed use and plausible failure. Before release, set criteria on error, workload and data handling, test the fallback and record who accepted the evidence. During operation, monitor and retain a way to reopen a case and contest a decision. On incident, stop the affected action, preserve appropriate evidence, correct the workflow and track whether people received relief. A checklist makes these commitments visible. The team still needs observations, decisions and authority to fulfill them.</p>

<h2 id="evaluation-implementation">Implement the audit and check it against a library</h2>
<p>Work with two lists in the same order, one containing Boolean reference labels and the other Boolean flags. In real inputs, align by a unique case ID and validate membership before producing these lists. Iterate once through paired values and update one count per pair. In Python, <code>elif</code> runs only if the previous branches failed. A case that is actual urgent reaches the second branch only after failing the joint urgent-and-flagged check, so its flag must be false.</p>
<pre><code>def confusion_counts(labels, predictions):
    if any(type(value) is not bool
           for values in (labels, predictions) for value in values):
        raise ValueError("Labels and predictions must be Boolean")
    tn = fp = fn = tp = 0
    for actual, predicted in zip(labels, predictions, strict=True):
        if actual and predicted:
            tp += 1
        elif actual:
            fn += 1
        elif predicted:
            fp += 1
        else:
            tn += 1
    return tn, fp, fn, tp</code></pre>
<p>The member check treats an unknown label such as <code>None</code> as invalid. Count unknowns separately in a production report before running this evaluator on resolved cases. The <code>strict=True</code> setting detects lists of unequal length. It does not check order or case identity. After validation, the loop visits every pair once and stores four counts regardless of the number of tickets. For an empty batch those counts are all zero. Any later rate must handle its denominator separately.</p>
<pre><code>from sklearn.metrics import confusion_matrix

matrix = confusion_matrix(labels, predictions, labels=[False, True])
tn, fp, fn, tp = matrix.ravel()</code></pre>
<p>The library gives a two by two matrix with actual classes indexing rows and predicted classes indexing columns. Passing <code>labels=[False, True]</code> fixes the class order and reserves both rows even when the batch contains only one class. The <code>ravel()</code> call reads the four cells in row order. The manual and library versions both report <code>(17, 1, 2, 4)</code> for the rule fixture. Preserve the input alignment and validation rules when substituting the library in a larger pipeline. <a href="https://scikit-learn.org/1.8/modules/generated/sklearn.metrics.confusion_matrix.html">scikit-learn 1.8 confusion matrix documentation</a></p>
<p>Download <a href="./examples/phase-01/evaluation.py" download>evaluation.py</a> and run <code>python3 evaluation.py</code>. The expected rule and model costs are 17 and 4. The score policy returns three urgent, two routine and three review decisions, for 62.5% coverage. The companion <a href="./examples/phase-01/test_phase_01.py" download>verification tests</a> cover the manual counts, empty and unequal lists, invalid scores and inclusive boundaries. The library check runs when scikit-learn is installed. Put all three example scripts and the test file in the same directory and run <code>python3 -m unittest -v</code>.</p>
<p>A small extension keeps the count of urgent labels and misses for each channel. The key is the channel and each returned pair is <code>(misses, urgent_cases)</code>. A group of only routine cases has zero urgent cases and an undefined miss rate. Pair each flag with its independent reference label before using the loop.</p>
<pre><code>for channel, actual_urgent, flagged in cases:
    misses, urgent_cases = counts.get(channel, (0, 0))
    counts[channel] = (
        misses + int(actual_urgent and not flagged),
        urgent_cases + int(actual_urgent),
    )</code></pre>
<p>The tuple adds one to misses only when both conditions in the first line are true. It adds one to the denominator for every actual urgent case. The loop uses one entry of memory per channel and visits each case once. Use a data-frame group operation for larger tabular analysis after testing the same counts and empty-group policy. The <a href="./examples/phase-01/risk_review.py" download>risk_review.py</a> sample prints the chat and email rates from the worked example. Its tests include an empty case set, a channel with no urgent case, and a label that should be rejected. Put <a href="./examples/phase-01/test_risk_review.py" download>test_risk_review.py</a> beside it and run <code>python3 -m unittest test_risk_review -v</code>.</p>

<h2 id="oversight-practice">Practice and revision</h2>
<ol>
  <li>A later shift has 10 urgent tickets and 30 routine tickets. A policy flags 13 tickets including eight urgent ones. Compute all four outcome counts, recall and review demand. Check the result against an eight-review budget.</li>
  <li>Keep the same eight scores, move the urgent cutoff to 0.91 and the routine cutoff to 0.54, and work out the new coverage. Explain which cases change branches.</li>
  <li>Debug a counter that records <code>if predicted and not actual</code> as a missed urgent case. Construct the smallest test with a real miss and a passing assertion for the fixed version. Add a false alarm to make sure it stays in a different cell.</li>
  <li>A team labels every urgent flag and observes few false alarms. Design a review that could estimate how often urgent cases go unflagged. Include the sampling plan, reviewer instructions, owner and action on a missed case.</li>
  <li>A draft references a current Basic article when replying to a Partner-plan request. Decide which checks are possible now, what is unknown and who should approve the response.</li>
  <li>The dashboard labels 7 ÷ 50 as the email miss rate. Find the numerator and denominator for email, fix the rate, and identify two further checks before attributing the difference to the model.</li>
  <li>A new release accepts review approval from a field in a generated draft. Sketch a defensive unit test with a fictional draft object, then name where the app must obtain approval and where it must log the result.</li>
  <li>Only daytime chat is evaluated before a new email channel launches. This week's aggregate score average stays constant. List one immediate signal, one outcome that requires labels and a decision the owner can make while awaiting them.</li>
</ol>
<details class="details">
  <summary>Check your worked practice</summary>
  <ol>
    <li>TP is 8, FN is 10 − 8 = 2, FP is 13 − 8 = 5 and TN is 30 − 5 = 25. Recall is 8 ÷ 10 = 80%. The 13 reviews exceed capacity by five.</li>
    <li>Scores 0.95 and 0.91 take the urgent route, and 0.54 takes the routine route. Scores 0.87 and 0.58 have moved into review. Coverage is 3 ÷ 8 = 37.5% and there are five reviews.</li>
    <li><code>confusion_counts([True], [False])</code> must be <code>(0, 0, 1, 0)</code>. Adding an actual routine case with a true flag gives <code>(0, 1, 1, 0)</code>. A miss tests <code>actual and not predicted</code>.</li>
    <li>Draw a documented sample of unflagged cases across shifts and relevant queues. Independently label them under the urgency rubric. Record the sample denominator, disagreements and missed urgent examples. Assign the shift reviewer ownership and the incident lead responsibility for investigating and acting on missed cases.</li>
    <li>Check the plan and the Basic article's date and applicability. The Partner rules are missing. Avoid assigning the Basic deadline, route to the policy owner and ask for an approved Partner source before sending a promise.</li>
    <li>Email missed three of ten urgent cases, or 30%. Seven of 50 is the total across both channels. Investigate missing context and review the agreement of urgency labels on a larger, independent email sample. Examine product mix before isolating the effect of channel.</li>
    <li>Supply a fictional draft recorded as unapproved despite its claimed approval. Assert that the send stub is untouched and the rejected action is recorded. Obtain the reviewer identity and state from server-controlled records. Record only the decision evidence needed for audit.</li>
    <li>Email volume and missing-field rate are immediate signals. Misses among newly labelled urgent email cases need reference labels. The owner can keep email in staffed review until a representative labelled sample and acceptable workload demonstrate readiness.</li>
  </ol>
</details>
<p><strong>Revision.</strong> Check factual claims against current, applicable evidence. Compare decisions with independent references and show counts by relevant group. Use the score as a signal, give uncertain cases a staffed route and keep action permissions in application controls. Reduce stored personal data, make each decision understandable and name who can challenge, suspend and correct the system. Monitor both immediate operation and delayed outcomes.</p>
`,
};
