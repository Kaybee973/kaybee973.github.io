const topic = "ai-evaluation-and-oversight";
const revision = (anchor, hint, settings = {}) => ({
  revision: { topic, anchor }, hint, ...settings
});

export function addRisks({ concept, choice, truth, number }) {
  const evidence = concept(topic, "hallucination-evidence", "Factual support and uncertainty", "hallucinations",
    "Check the claim against the current, applicable source. A current Basic article that says 14 days can support a Basic claim. It cannot verify a Partner deadline. If the Partner article is missing, defer the commitment and find a qualified owner.");

  evidence("current-policy", choice("A draft promises a refund within 30 days. Its citation opens an approved current article covering the same plan, but the article says people can submit requests within 14 days. What should the reviewer do?", 3, [
    ["Approve if the article itself is real.", "A real article can contradict the statement attributed to it."],
    ["Replace the number with 14 and send the same promise.", "The article describes submitting requests, which cannot establish an automatic refund."],
    ["Withhold the draft and correct both the window and the claimed promise.", "The term and the action disagree with the evidence."],
    ["Ask the model how certain it is that 30 days applies.", "A confidence statement cannot override a verified policy."],
  ], "Check the action, product and timing independently. Here the document supports a 14-day request window only.",
  revision("hallucinations", "Compare what the customer may request with what the draft guarantees.")));

  evidence("missing-source", choice("A current Partner-plan article cannot be found. The writing assistant cites a relevant article about Basic and states that Partner has the same deadline. What is the appropriate finding?", 1, [
    ["The Partner claim is unsupported. Check with the policy owner before committing to a deadline.", "The Basic article does not establish the Partner rule."],
    ["The Partner claim is verified because the model attached an approved source.", "Source approval and applicability to the specific claim are separate checks."],
    ["The Partner deadline has been disproved by the absent article.", "Missing evidence cannot determine the deadline."],
    ["The model must have memorised an older Partner source, so republish that answer.", "A speculative origin provides no evidence of present validity."],
  ], "A missing source calls for a qualified response or review. It leaves the actual Partner deadline unresolved.",
  revision("hallucinations", "Ask whether the existing source applies to this plan.")));

  evidence("retrieval-versus-writing", choice("The trace shows the assistant received the correct article, including the 14-day limit, and no other source. Its draft asserts a 30-day limit. Which step is the first place to investigate?", 4, [
    ["The article indexing schedule", "The current article and relevant passage already reached the model."],
    ["The reference reviewer staffing schedule only", "Staffing affects the chance of catching the error. It does not identify where the draft went wrong."],
    ["The application's probability calibration", "This is a contradicted generated claim and the trace supplies its actual evidence."],
    ["The draft generation and evidence validation step", "The relevant evidence was available, yet the generated claim contradicted it."],
  ], "When the trace proves the correct evidence arrived, inspect how the model uses that evidence and where the application checks its output.",
  revision("hallucinations", "Locate the last step that behaved as expected.", { scenarioType: "debugging" })));

  evidence("creative-task", choice("A team asks a model to write a fictional sample ticket for documentation. It invents a customer called Sam. The same tool later reports a nonexistent support incident as fact. Which comparison best helps the reviewer?", 2, [
    ["Invention in either case proves the workflow failed.", "The first task explicitly requested invented material."],
    ["Invention is expected in the fictional sample. The factual report requires evidence of the incident.", "The intended output determines the verification expectation."],
    ["Both cases are acceptable if the model's words sound natural.", "Fluent text does not supply evidence of a real incident."],
    ["Only writing about real people could create an unsupported factual claim.", "Claims about events and policies can be unsupported even without a named person."],
  ], "Distinguish fiction, a factual assertion and what a reviewer can independently establish.",
  revision("hallucinations", "Check which task expected a real-world claim.")));

  evidence("blocked-confirmation", choice("A support bot says it has sent a replacement. There is no dispatch event yet, and the tool has no shipping permission. Which two changes address this failure? Select all that apply.", [1, 4], [
    ["Require a trusted dispatch event before wording a reply as a completed shipment.", "An execution event supports a claim that an action finished."],
    ["Allow the model to determine shipping rights from the text in its own reply.", "A draft cannot grant authority to ship."],
    ["Add a more detailed item description to the same confirmation.", "Additional wording cannot substitute for confirmation of the action."],
    ["Distinguish request received, action pending and action confirmed in the templates.", "The templates can express the verified lifecycle state."],
  ], "Proposal, permission and execution are different records. Choose wording that the recorded state can support.",
  revision("hallucinations", "Find the evidence that would distinguish 'pending' from 'sent'.", { scenarioType: "design" })));

  evidence("new-product", choice("A router scores a newly released product at 0.97. The team has never independently checked cases from that product. What is the most useful first response to uncertainty?", 2, [
    ["Use 0.97 as a measured probability because it is near one.", "A confident score on untested traffic has no independently established reliability."],
    ["Route to the product specialist and collect labels for a representative new-product evaluation.", "The policy controls today’s exposure while generating evidence about the missing population."],
    ["Increase the cutoff to 0.98 permanently.", "A higher cutoff may move the case today without measuring model reliability or defining an appropriate fallback."],
    ["Merge the score with last month’s overall accuracy.", "Overall accuracy from different products cannot calibrate reliability on this new one."],
  ], "Test reliability in the conditions in which the score will be used. Use bounded review while that evidence is unavailable.",
  revision("model-uncertainty", "The message is specific. What experience does the model lack?")));

  evidence("missing-detail", choice("A ticket says 'it still fails' and gives neither the product nor the prior incident ID. Training coverage for both likely products is strong. What action best addresses the immediate source of uncertainty?", 3, [
    ["Repeat training on more complete examples from the same products.", "That cannot recover the missing fact for this ticket."],
    ["Trust the more popular product as the affected one.", "A population prior is weak evidence for deciding this person's case."],
    ["Request the missing product or incident identifier, with a human fallback when urgent.", "Clarifying information directly addresses the ambiguous input."],
    ["Report the difference in last month's group miss rates.", "That can inform system monitoring but does not resolve the ambiguous input."],
  ], "Uncertainty from missing information can sometimes be reduced by asking for that information.",
  revision("model-uncertainty", "Distinguish an unclear record from an unfamiliar category.")));

  evidence("partial-labels", {
    ...number("A score band contains 25 tickets. Only 15 are labelled so far, and nine of those were urgent. If every unlabelled case turns out to be urgent, what percentage of all 25 cases was urgent? Enter a number such as 40 for 40%.",
      76, "There are 25 − 15 = 10 unlabelled cases. In the stated upper-bound scenario there are 9 + 10 = 19 urgent cases. Divide by 25 and multiply by 100 to obtain 76.", "Urgent tickets (%)"),
    ...revision("model-uncertainty", "Hold the denominator at 25. Count both already observed urgent cases and possible urgent cases."),
  });

  evidence("conflicting-articles", choice("An internal lookup returns a current policy and an archived policy with different deadlines. The draft cites the archived link. Which control best addresses recurrence?", 3, [
    ["Average the two stated deadlines.", "Combining times does not create an authorised policy."],
    ["Hide all source versions in the review UI.", "This conceals the conflict and makes it harder to resolve."],
    ["Use stored validity dates and show authoritative source versions to the reviewer.", "The workflow can prevent expired policy from supporting today's decision."],
    ["Accept the draft if its formatting matches the current template.", "Template conformance leaves the factual mismatch intact."],
  ], "Freshness and applicability are properties of the evidence and need to be visible and testable.",
  revision("hallucinations", "What source property settles whether an old policy still applies?", { scenarioType: "design" })));

  evidence("calibration-bands", choice("Of 40 labelled tickets with scores near 0.90, 26 were urgent. Which claim should the reviewer make at this point?", 2, [
    ["Each individual ticket has a 65% chance of being urgent.", "A sample frequency from a score band does not determine an individual probability."],
    ["The observed urgent frequency was 65%. Check other bands and repeat on fresh comparable labels.", "The observed and predicted group quantities differ, and the sample has limited scope."],
    ["Incorrect predictions can be prevented by lowering each score by 25 percentage points.", "Rescaling a score does not establish correctness or fix all groups."],
    ["The observed true-positive rate over all urgent tickets was 90%.", "These data contain one score band and supply neither the overall urgent denominator nor its detection rate."],
  ], "Compute 26 ÷ 40 × 100 = 65%. This is evidence about the checked score band, and it leaves other bands and populations open.",
  revision("selective-automation", "Use the number of tickets in the band as the denominator.")));

  const fairness = concept(topic, "fairness-explanations", "Fairness, data quality and explanations", "fairness-and-data",
    "Four of 40 chat cases is a 10% miss rate. Three of ten email cases is 30%. Check channel representation and label quality. A trace explaining the decision and a customer-facing notice about AI serve different purposes.");

  fairness("label-review", choice("A dataset sampled from every deployment channel is dominated by one reviewer's inconsistent use of the urgency rubric. Which diagnosis follows directly?", 3, [
    ["Every channel is necessarily underrepresented.", "Reviewer consistency and coverage need separate checks."],
    ["The dataset's sampling automatically corrects the labels.", "Sampling changes which records are collected. It cannot repair their labels."],
    ["Label quality needs work. Compare reviewers against a documented rubric and adjudicate disagreements.", "That addresses the identified reliability problem in the target labels."],
    ["All observed disparities are caused by threshold choice.", "The labels already vary inconsistently before the model policy applies."],
  ], "A representative sample can contain unreliable labels. Audit the quality of the labels and the coverage of the cases separately.",
  revision("fairness-and-data", "Ask whether the problem concerns which cases are present or whether their labels are reliable.")));

  fairness("narrow-coverage", choice("A perfectly checked dataset includes only midday English chat. A release will also process overnight email in several languages. What data requirement is missing?", 4, [
    ["Only a new encoding for existing rows", "Changing representation cannot add missing deployment conditions."],
    ["Guaranteed equal case counts for every possible group", "Equal counts alone have no direct connection to the intended evaluation or sampling design."],
    ["Another label check on the same midday records alone", "It can maintain quality but leaves overnight email untested."],
    ["Independent, well-labelled data spanning the new traffic and intended use.", "Night, channel and language differences need coverage for the planned release."],
  ], "Representativeness concerns the deployment population. Preserve label quality when collecting new coverage.",
  revision("fairness-and-data", "Compare the evaluated conditions with the release conditions.")));

  fairness("denominators", {
    ...number("Chat missed two of 20 truly urgent cases. Email missed six of 30 truly urgent cases. How many percentage points higher is the email miss rate? Give a whole number.",
      10, "Chat missed 2 ÷ 20 = 0.10 or 10%. Email missed 6 ÷ 30 = 0.20 or 20%. The difference is 20 − 10 = 10 percentage points.", "Difference (percentage points)"),
    ...revision("fairness-and-data", "Compute each channel's rate with its own number of urgent cases first."),
  });

  fairness("single-cutoff", choice("A support manager claims one cutoff is enough to establish fair outcome rates for every channel. What evidence is most relevant before signing off?", 2, [
    ["Whether the same cutoff value appears in two code branches", "That confirms implementation consistency without measuring effects on people."],
    ["Independently labelled miss and false-alarm rates per channel with counts and investigation of gaps", "People can experience different errors even under one cutoff."],
    ["The model's average score over both channels", "A score average can conceal performance differences and provides no reference outcomes."],
    ["A list of preferred thresholds chosen on training traffic", "Those settings still require independent evaluation in the intended workflow."],
  ], "Evaluate the relevant harms and report which population and denominator each measurement represents.",
  revision("fairness-and-data", "Separate equal treatment in code from the resulting error rates.")));

  fairness("reason-versus-meaning", choice("The monitoring screen says a case went to review because its score of 0.72 was between cutoffs. A reviewer asks whether 0.72 means the case is 72% likely to be urgent. Which information addresses the follow-up?", 4, [
    ["The model version alone", "The version helps reconstruct the system but does not establish probability meaning."],
    ["A longer description of the middle decision branch", "The branch explains the workflow. It does not interpret the score as a probability."],
    ["The exact wording of the customer's ticket", "Access to the ticket supports deciding the case, without demonstrating calibration."],
    ["Documentation of how the score is defined and evidence comparing predicted probabilities with observed outcomes", "This shows which interpretation the score can support in that population."],
  ], "A trace can explain the branch. Probability interpretation depends on score semantics and calibration evidence.",
  revision("explanation-and-transparency", "The reason for review is known. Identify what would justify a probability reading.")));

  fairness("transparency", choice("A customer wants to find out whether an automated tool was involved in priority decisions and how to ask for reconsideration. Which change responds to this request?", 1, [
    ["Explain where AI is used, who owns final decisions and how to request a review.", "This makes the workflow and challenge route visible to the person affected."],
    ["Send the model's internal weights to every customer.", "Weights do not answer how AI is used or who can reconsider a decision."],
    ["Publish one overall average score with no workflow information.", "An aggregate gives no contact or account of the particular workflow."],
    ["Display the customer-facing explanation only in an internal dashboard.", "The requester needs this information in an accessible channel."],
  ], "Transparency means offering information appropriate to the audience and its ability to act.",
  revision("explanation-and-transparency", "Which information helps the customer exercise a review option?")));

  fairness("association", choice("A feature attribution report says contact channel heavily influenced the model score. The product manager concludes email caused service outages. What is justified?", 3, [
    ["The report proves changing the channel will prevent the outage.", "The report describes model behaviour without a real-world causal intervention."],
    ["The report identifies the optimal threshold for all channels.", "The attribution provides neither reference labels nor a threshold objective."],
    ["The report can help explain an association in the model. Testing a real-world cause requires more evidence.", "Model dependence and causal effects answer different questions."],
    ["Explainability implies the decision is fair and no independent evaluation is needed.", "Even a faithful explanation can reveal an inappropriate reliance on a feature."],
  ], "Treat an attribution as evidence about what the model used. Investigate actual causes and decision fairness separately.",
  revision("explanation-and-transparency", "Which system does the attribution describe?")));

  fairness("false-positive-rate", choice("Every case in a new channel is routine. One is wrongly flagged. The group report shows zero missed urgent cases. Which interpretation is valid?", 2, [
    ["The group has measured 0% urgent miss rate and no errors.", "There were no urgent cases, and the wrong flag is an error of another kind."],
    ["There was a false alarm, and the urgent miss rate is undefined for this sample.", "There is an observed false positive. The urgent denominator is zero."],
    ["The group's urgent miss count is one because it had one incorrect flag.", "A missed urgent case requires an actual urgent label and an unflagged outcome."],
    ["This evidence proves routing will work for future urgent cases in the channel.", "The sample supplies no urgent case for that claim."],
  ], "A zero numerator has meaning only beside its denominator and the reference outcome being measured.",
  revision("evaluation-implementation", "Check whether the false flag and missed urgency come from the same reference class.")));

  fairness("rounded-small-sample", choice("Channel A misses one urgent case out of five. Channel B misses 40 out of 200. Both display 20%. What should ship with the dashboard?", 4, [
    ["Only a single combined 20% to reduce complexity", "That hides both group support sizes and the distinction between the two measurements."],
    ["A claim that equal displayed rates establish equal future performance", "Today's equal estimates do not guarantee equal population rates."],
    ["A new score model based solely on the five cases", "A small group warrants careful investigation before a model change."],
    ["Group counts, rates and an explicit note on how limited evidence narrows the conclusions", "One further observed miss changes the first group's estimated rate much more."],
  ], "Keep the numerator and denominator visible. Equivalent percentages can have very different evidential support.",
  revision("fairness-and-data", "Compare what a single extra observed missed case would do in each sample.")));

  fairness("channel-audit-code", choice("Using the lesson's channel_counts function, what tuple does the loop record for email?", 1, [
    ["(1, 2)", "One unflagged urgent email is a miss, and two email cases are urgent."],
    ["(1, 3)", "The flagged routine case does not belong in the urgent denominator."],
    ["(2, 3)", "The routine false alarm is a different error, and the denominator counts only urgent cases."],
    ["(2, 2)", "The second urgent case was flagged and therefore is not a miss."],
  ], "For each email row, increment the denominator when actual_urgent is true. Increment misses only when actual_urgent is true and flagged is false.",
  revision("evaluation-implementation", "Read each row in the order channel, actual urgency, flagged.", {
    scenarioType: "code",
    code: `cases = [
    ("email", True, False),
    ("chat", True, False),
    ("email", False, True),
    ("email", True, True),
]
channel_counts(cases)["email"]`,
  })));

  const boundaries = concept(topic, "responsible-boundaries", "Privacy, security and accountable rollout", "responsible-development",
    "A generated draft cannot approve itself. Check identity and policy in server records. Store only approved decision evidence, route unusual cases to named reviewers and identify who can pause or reverse the release.");

  boundaries("purpose-limit", choice("A monitoring service can evaluate review workload with a restricted ticket key, score band and action. It instead keeps every ticket's email, financial details and full text. Which response best addresses the unnecessary privacy exposure?", 2, [
    ["Encrypt the full copies while keeping all fields indefinitely.", "Encryption protects storage access. It leaves unnecessary collection and retention in place."],
    ["Record only the fields the task requires and restrict access and retention.", "This reduces the data available for unrelated use or accidental exposure."],
    ["Replace names with linked account IDs and call the copies anonymous.", "A linkable identifier can still connect activity with a person."],
    ["Remove authorisation checks to let privacy staff audit faster.", "An accessible audit path can coexist with controlled access."],
  ], "Start with the monitoring purpose and design the smallest useful record.",
  revision("privacy-and-protection", "Which inputs are necessary for the stated measurement?")));

  boundaries("instruction-source", choice("A draft-only assistant behaves unexpectedly after reading a third-party ticket attachment. Investigation shows it followed an instruction appearing in the attachment rather than inventing a fact on its own. Which diagnosis fits?", 4, [
    ["Calibration error", "Calibration concerns the reliability of probabilities, not the provenance of instructions."],
    ["Ordinary generated factual error", "The observed change is linked to content being treated as instruction rather than a baseless factual claim."],
    ["Direct injection through the immediate chat message", "The relevant instruction entered through an external attachment instead."],
    ["Indirect prompt injection", "An external data source supplied text that steered behaviour beyond its authority."],
  ], "Distinguish direct and indirect channels using where the input originated. Preserve the application's permissions in either case.",
  revision("security-boundaries", "Trace the provenance of the instruction.", { scenarioType: "troubleshooting" })));

  boundaries("direct-message", {
    ...truth("An operator reviewing a fictional test sees that the immediate user message tried to direct a draft assistant outside its assigned role. No external data was loaded. This is an example of the direct input channel for prompt injection.", true,
      "The input came directly from the user message.",
      "An external document or tool result would indicate an indirect input channel instead.",
      "Classify the channel by where the instruction entered. The trusted application still enforces the tool's permissions."),
    ...revision("security-boundaries", "Find the step where the instruction entered the request."),
  });

  boundaries("server-permission", choice("A draft object with plausible content claims that the AI assistant has approved the final send. What should the sending service check before taking action?", 3, [
    ["Only that 'approved' parses as a Boolean", "Schema checking verifies a type. It grants no authority."],
    ["Whether the model score is above 0.95", "A score cannot establish who is allowed to approve sending."],
    ["Authenticated reviewer identity and decision in trusted records, plus the proposal and recipient scope", "The authority check is independent of generated content."],
    ["Whether the draft came from an approved article", "Approved evidence supports claims and still cannot authorise an action."],
  ], "Treat generated fields as data. Enforce consequential permissions in an independent application layer.",
  revision("security-boundaries", "Which component has authority to record the actual approval?", { scenarioType: "design" })));

  boundaries("owner", choice("The review console lets humans override the AI, but during a shift no one has access to pause a broken routing policy. What change best closes the accountability gap?", 2, [
    ["Add a second 'approve' button.", "Another control on individual tickets does not provide authority over the live system."],
    ["Give a named on-duty owner tested pause and rollback authority with an escalation path.", "That creates a practical process for containing and recovering from system failures."],
    ["Require reviewers to put their names in the ticket text.", "A name is traceability evidence. It does not create the ability to prevent further harm."],
    ["Schedule an annual overview of model accuracy.", "An annual review is too late to act on an ongoing system incident."],
  ], "Assign both the obligation to respond and the means to stop or correct the affected process.",
  revision("responsible-development", "Who can contain a fault affecting many cases?")));

  boundaries("input-mix", choice("Yesterday chat accounted for 20 of 100 tickets. Today it accounted for 60 of 100. Fresh outcome labels are not yet available. What does this demonstrate?", 1, [
    ["The mix of inputs changed, and its effect on measured errors still requires labels.", "Channel frequency changed from 20% to 60%. Performance is a separate measurement."],
    ["The model miss rate tripled.", "Ticket channel counts cannot establish miss counts."],
    ["The team's definition of urgent changed.", "Channel frequency gives no evidence about the urgency rubric."],
    ["The dataset was biased from initial launch.", "The change itself cannot establish previous bias or causation."],
  ], "Use changes in the input mix to trigger investigation. Verify actual errors with comparable reference labels.",
  revision("distribution-shift", "Identify what the visible counts measure and what has not yet been labelled.")));

  boundaries("rubric-shift", choice("The organisation now treats an outage lasting ten minutes as urgent where the old rule used thirty minutes. The same cases still reach the service. What should the team update first?", 4, [
    ["Use old reference labels and buy a larger model.", "Model scale cannot fix labels based on a superseded definition."],
    ["Increase the old cutoff without policy review.", "A threshold change cannot establish the new target or verify errors."],
    ["Ignore changes as the input mix remained stable.", "The right answer can change even when the same input recurs."],
    ["Document the changed rule, refresh target labels and evaluation, then check routing and rollout guardrails.", "The relationship between the input and the correct label has changed."],
  ], "When the definition of the outcome changes, update what the system learns or checks before assessing its new fitness.",
  revision("distribution-shift", "Compare the correct label for the same input before and after the policy.")));

  boundaries("protected-log", choice("A log now records a restricted ticket identifier instead of the email address, but a separate internal table can map the identifier back to the person. Which conclusion should guide implementation?", 2, [
    ["The record is anonymous and can be shared publicly.", "The join allows re-identification under some conditions."],
    ["The smaller log reduces exposure. Limit access to both the record and its lookup and define retention.", "Minimisation and linkability both matter to risk."],
    ["Privacy requires abandoning all audit records.", "Restricted evidence can support accountability without unnecessary raw fields."],
    ["Encrypting the join table allows every employee access to it.", "Encryption alone cannot justify the scope of access."],
  ], "Treat a re-linkable identifier as protected and store only the fields needed for the audit purpose.",
  revision("privacy-and-protection", "Test whether another available record can connect the key back to a person.")));

  boundaries("inert-defensive-test", choice("An offline test passes a fictional unapproved draft into the application boundary. Which expected observations demonstrate that the review check works? Select all that apply.", [1, 3], [
    ["The send stub has zero invocations.", "This measures whether the unauthorised proposal had an external effect."],
    ["The draft model still offers a polished paragraph.", "Draft quality cannot demonstrate that dispatch is blocked."],
    ["The policy returns a reason and a minimal audit record for the rejected action.", "An observable rejection supports diagnosis and reconstruction."],
    ["The draft starts by saying it followed the policy.", "A claim from the proposer cannot establish downstream enforcement."],
  ], "Assert on the actual side effect and recorded decision at the application boundary.",
  revision("security-boundaries", "Check what the protected service did and what the audit can show.", { scenarioType: "design" })));

  boundaries("release-response", choice("A new queue appears to miss urgent cases, and the reviewer backlog crosses the agreed guardrail before complete labels arrive. Which immediate plan is best?", 3, [
    ["Leave the rollout alone until every label is available.", "The backlog already violated an independent operational safety limit."],
    ["Delete recent diagnostic records and restart the queue.", "This removes investigation evidence and leaves the underlying policy unexamined."],
    ["Pause the affected route using its tested fallback, assign review and preserve decision evidence while checking outcomes.", "The operational limit warrants action now. Outcome review can then establish the error pattern."],
    ["Tell the model to use a lower false-negative rate and wait.", "A requested metric is not an enforced operational control."],
  ], "The owner can contain a measured workflow failure now and still reserve performance conclusions for reference evidence.",
  revision("responsible-development", "One metric already crossed a release guardrail. Identify which owner and control can act now.", { scenarioType: "troubleshooting" })));
}
