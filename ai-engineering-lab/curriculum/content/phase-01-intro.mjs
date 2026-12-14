export const introduction = {
  id: "ai-problem-framing",
  title: "Introduction to Artificial Intelligence",
  prerequisites: ["No prior AI or mathematics. The Python example introduces its conditional rules before asking you to run them."],
  objectives: [
    "Explain how artificial intelligence, machine learning, deep learning and generative AI relate, and distinguish the scope of a capability from the method used.",
    "Choose an output that fits a prediction, recommendation, classification, regression, ranking or generation problem.",
    "Specify the input, prediction, allowed action and success criteria for a support triage system.",
    "Explain where behaviour comes from in explicit rules, search and learned models.",
    "Trace a ticket through a hybrid router and test the boundary between model suggestions and policy.",
    "State a model's supported scope and choose a baseline that can test whether a model adds value.",
  ],
  html: `
<h2 id="what-is-intelligence">What intelligence means here</h2>
<p>Imagine a friend planning a trip across town. She reads a map, remembers where traffic gets busy, compares routes and changes plans when a road closes. Each action illustrates a capability we often associate with <strong>intelligence</strong>. It includes noticing information, learning from experience, reasoning and choosing actions in pursuit of a goal. There is no single measurement that captures all of those capabilities. Someone who navigates one familiar neighbourhood well may need a map in a different city.</p>
<p><strong>Artificial intelligence</strong>, or AI, is the study and engineering of machines that use inputs to infer useful outputs for tasks like these. To <strong>infer</strong> is to draw a conclusion from available information. A map application can infer likely travel times from previous journeys, then suggest a route from a street map and live road closures. For engineering work, write down the capability, which inputs it uses, and what evidence would show that it works. The OECD definition describes outputs such as predictions, content, recommendations and decisions. [<a href="https://www.oecd.org/en/publications/explanatory-memorandum-on-the-updated-oecd-definition-of-an-ai-system_623da898-en.html">OECD explanation of AI systems</a>]</p>
<p>Traditional programming gives a computer explicit instructions. A checkout program might allow free shipping when the order total reaches a published minimum. A developer writes the condition, and the program checks it every time. A map search is also explicitly programmed. It encodes rules for exploring possible routes rather than storing every route in advance. A learned travel-time estimator gains its behaviour from earlier examples. The estimator and the search both run as software. The difference is how each obtains the behaviour needed for its job.</p>

<h2 id="approaches">Rules, search and learned behaviour</h2>
<p>AI techniques include reasoning with explicit rules, searching possibilities and learning from data. An ordinary calculator follows a prescribed arithmetic procedure. A <strong>symbolic system</strong> reasons with facts represented explicitly, such as names and true-or-false statements. A diagnosis system can combine “every confirmed outage requires incident triage” with a fact about a product to infer that its ticket needs incident triage. Several chained rules might work from an incident report through its product dependency to the team that owns that dependency. A single routing condition is ordinary policy code and can form part of a larger AI system.</p>
<p><strong>Explicit rules</strong> encode what a person already knows. A rule about a verified incident has a direct rationale and can be tested at its boundaries. A list of phrases like “charged twice” is also explicit, but new wording, mixed languages and negation create maintenance work. <strong>Search</strong> explores possible choices according to constraints and a scoring criterion. A route planner can search paths from a start to a destination, rejecting closed roads. A learning model can supply the travel-time estimates that the planner uses to compare the remaining paths. The estimate and the path search are different computations. [<a href="https://deepmind.google/blog/traffic-prediction-with-advanced-graph-neural-networks/">Google DeepMind's traffic prediction case study</a>]</p>
<p>Try a search with two feasible routes. The bus route takes 5 minutes to walk to the stop and 16 minutes to ride, for 5 + 16 = 21 minutes. The train route takes 9 minutes to walk and 8 minutes to ride, for 9 + 8 = 17 minutes. A shortest-time search chooses the train. If its station closes, the search removes that route before comparing times and can return the bus route even when the old train estimate remains 17. Search gets harder when thousands of routes interact, as exhaustive exploration can become expensive. Rules and search also depend on accurate facts, such as whether the station is open.</p>
<p><strong>Machine learning</strong> uses experience represented as data to fit a model. A classifying model maps case features to one of a defined set of outcomes. A feature is information supplied to the model, such as which product the customer selected. For ticket text, the model can learn that several phrasings are associated with the same queue. Historical patterns can include quirks of the old workflow, so a historically common association needs a test on fresh cases. A learned model can provide the same result on repeated runs with fixed input and execution settings. Whether a system behaves deterministically tells you little about how its behaviour was obtained.</p>

<h2 id="ai-families">Machine learning, deep learning and generative AI</h2>
<p>A <strong>model</strong> is a representation that turns new inputs into outputs. A learned model has adjustable settings that were fitted to examples. Imagine learning to recognise photos of bikes. A simple rule might check for two detected circles. A trained model can use many signals that distinguish a bike from a cart even when the wheels are partially hidden. The training pictures influence which signals it uses. A model can inherit gaps in those pictures, so test images should include the situations expected when it is used.</p>
<p><strong>Deep learning</strong> is a family of machine learning methods using neural networks with multiple layers of computation. A layer transforms numbers from the previous layer. An image enters as numbers representing pixel values. Early layers can respond to small patterns such as edges. Later layers combine earlier results into signals useful for a label such as “bicycle.” These examples describe possible patterns. A trained network does not come with a guaranteed human name for each internal signal. Deep learning can learn useful representations from raw inputs, particularly when hand-writing the right features is difficult. Training and serving a large network can require substantial data and computing power, so compare with a simpler baseline on the same task. [<a href="https://www.nature.com/articles/nature14539">LeCun, Bengio and Hinton on deep learning</a>]</p>
<p><strong>Generative AI</strong> produces content such as text, images or audio using patterns learned from examples. A translation assistant produces a sequence of words. An image model produces a new arrangement of pixels. Deep learning powers many such systems. A deep network that only labels product photos is deep learning used for classification. A much simpler learned model can generate content too. For instance, it can count which word follows “reset” in a toy collection and use those counts to build a phrase.</p>
<p>Suppose the phrase “reset password” occurs three times and “reset token” occurs once. The model records four observations after “reset.” It gives “password” 3 ÷ 4 = 0.75 of the next-word probability and “token” 1 ÷ 4 = 0.25. A generator can choose either word according to those proportions. To generate more than one word, it can repeat the procedure using its updated context. A modern text model uses much more context and a learned network to estimate probabilities. In both cases, a plausible phrase still needs factual checking in a consequential workflow. [<a href="https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf">NIST profile for generative AI</a>]</p>
<table>
  <caption>Separate the method from the output</caption>
  <thead><tr><th scope="col">System</th><th scope="col">Method</th><th scope="col">Output</th></tr></thead>
  <tbody>
    <tr><td>Route planner</td><td>Search with a map and hard constraints. This AI technique can work without a learned model.</td><td>A recommended route</td></tr>
    <tr><td>Ticket word counter fitted to reviewed cases</td><td>Machine learning using simple observed counts</td><td>One queue category</td></tr>
    <tr><td>Camera defect detector with many learned layers</td><td>Deep learning within machine learning</td><td>A defect label or score</td></tr>
    <tr><td>Translation assistant with many learned layers</td><td>Deep learning within machine learning</td><td>Generated translation</td></tr>
  </tbody>
</table>
<p>Read “deep” as a property of the model's structure and “generative” as a description of what it does. For a new system, reason on both axes. Someone can design a narrow generator that speaks in one voice or a general-purpose model that serves many workflows. The range it can handle is a separate question from how it was built.</p>

<h2 id="output-selection">Choose the output before choosing the model</h2>
<p>A <strong>prediction</strong> estimates an unknown value or outcome. A spam label is a prediction even if the incoming message already exists, because its class is unknown to the program. A <strong>recommendation</strong> suggests an item or action to a user. It often uses predicted scores internally, but its usefulness also depends on constraints such as what the user is allowed to view. <strong>Ranking</strong> means arranging candidates in order. A recommender can use a ranking to decide which three candidates to display.</p>
<table>
  <caption>Choose a model output that matches the operational decision</caption>
  <thead><tr><th scope="col">Need</th><th scope="col">Output</th><th scope="col">Application responsibility</th></tr></thead>
  <tbody>
    <tr><td>Suggest a queue</td><td>Classification, a choice from a set of categories</td><td>Allowlist destinations and decide when to request review.</td></tr>
    <tr><td>Predict first-response time</td><td>Regression, an estimated numerical value</td><td>Compare the estimate with an agreed service target and express uncertainty in the interface.</td></tr>
    <tr><td>Find the most useful three help articles</td><td>Ranking, an ordered list of existing items</td><td>Filter unavailable articles and measure whether the top results help the user.</td></tr>
    <tr><td>Propose a reply for an agent to edit</td><td>Generation of new text</td><td>Give the drafter appropriate references, verify claims and approve any message before sending.</td></tr>
  </tbody>
</table>
<p>A help centre has existing articles A, B and C with estimated relevance scores 0.4, 0.9 and 0.7. Ranking by decreasing score gives B, C, A. If C is scheduled for tomorrow, apply the publishing rule and recommend B then A. Classification would answer a different question, such as whether a query concerns billing or login. Regression can estimate the 12 minutes a reader may need to resolve the issue. Generation can draft a new answer from B. Each output calls for its own check. Compare ranks to judged relevance, compare minute estimates to observed durations, and check a generated answer for claims supported by the article.</p>
<p>Trace a spam filter with the same vocabulary. The filter receives a message, a classifier scores it, and the mailbox applies a decision to hold it or deliver it. A “mark as safe” action supplies a possible feedback label. In a recommendation service, a different user history can change the ranked items even with a fixed model. An updated model can change the ranking while the user history stays fixed. Log the model version and the relevant snapshot of input features when you need to distinguish those causes.</p>

<h2 id="history-and-scope">Why methods changed and where they apply</h2>
<p>The 1955 Dartmouth proposal described a research meeting for summer 1956 and asked how machines might use language, form abstractions and learn. Later rule-based systems made expert knowledge explicit. Their value and cost depended on how well experts could cover a domain and keep the rules current. As training data, compute and learning techniques improved, fitting more complex functions became practical. The useful engineering question in each period remained which knowledge is available in a form the system can use. A policy manual gives you different evidence from ten thousand representative labelled tickets. [<a href="https://www-formal.stanford.edu/jmc/history/dartmouth/dartmouth.html">Original Dartmouth project proposal</a>]</p>
<p>In 1997, Deep Blue defeated the reigning world chess champion. Its task used large-scale search, a way to evaluate positions and specialised engineering. In 2012, a deep network trained on a large labelled image collection improved image classification results through a different combination of data and computing power. In 2017, researchers introduced the Transformer for tasks including machine translation. A <strong>Transformer</strong> is a network structure that can learn relationships among parts of an input such as words in a sentence. Later systems reused it for many language and generation tasks. Rules and search still matter in today's products, where learned parts and traditional code frequently work together. [<a href="https://research.ibm.com/publications/deep-blue">Deep Blue technical paper</a>, <a href="https://proceedings.neurips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html">ImageNet classifier paper</a>, <a href="https://arxiv.org/abs/1706.03762">Transformer paper</a>]</p>
<p><strong>Narrow AI</strong> is designed for a specific job and evaluated within a scope. You could document a router as tested on English and French messages about billing and account access submitted through the intake form. A new product, voice transcript, or language extends the scope and calls for new examples and failure handling. <strong>Artificial general intelligence</strong>, or AGI, is a research term for a broad capability across many kinds of intellectual work, including adapting to unfamiliar tasks. Researchers propose different thresholds for generality and performance. <strong>Superintelligence</strong> is a theoretical capability that would greatly exceed human performance across a broad range of intellectual tasks. A machine outperforming people in a single game demonstrates skill in that game. A capability claim like “routes previously unseen French billing requests with an agreed false-routing limit” is specific enough to test. [<a href="https://deepmind.google/research/publications/66938/">Levels of AGI research</a>]</p>

<h2 id="problem-contract">Frame the problem at the point of decision</h2>
<p>A support team receives tickets for payments, account access and service outages. During a busy shift, a payment outage can look like a routine refund request. Forwarding every complaint to the outage team makes that team slower. Leaving every ticket in a common queue makes a real incident wait. The goal is to get people to the right responder sooner while keeping the rate of missed urgent cases within an agreed limit.</p>
<p>Start by writing down one <strong>decision</strong> and who owns it. Here the intake service chooses the next queue when a ticket arrives. It can read the submitted message, the product selected on the form and any incident flag already verified by an operator. The application returns a destination and a reason. A later support resolution can help evaluate the router. At decision time the resolution is in the future, so it cannot serve as an input.</p>
<p>A <strong>label</strong> is the reference answer used to train or evaluate a predictor. A reviewer can label the ticket with the most appropriate queue based on a written rubric. A model makes its prediction before a reviewer resolves the case. The <strong>action</strong> is what the application actually does. A correct prediction can still lead to a poor outcome if the destination is offline or the queue exceeds its capacity. An incorrect prediction can be caught if the policy routes it for review. Track both prediction quality and workflow outcomes.</p>
<dl>
  <dt>Unit of work</dt><dd>One newly submitted ticket. Linked tickets about the same outage can still be measured together when investigating mistakes.</dd>
  <dt>Allowed actions</dt><dd>Send to billing, send to account access, send to the incident queue on verified evidence, or request manual routing. Refunds and account changes have their own authorisation paths.</dd>
  <dt>Baseline</dt><dd>The current intake rule. It uses the product field, handles verified outages first and leaves ambiguous cases for manual routing. Record its version and evaluate candidate systems on the same tickets.</dd>
  <dt>Measures</dt><dd>Missed urgent cases, time to first useful response, review volume and misroutes by product and language. A pilot can set a maximum review volume per shift before comparing options.</dd>
</dl>
<p>Keep the target aligned with the goal. The queue that closed a ticket is an easy historical field to extract. It may reflect staff shortages or a transfer error. A sample of independently adjudicated tickets reveals whether that field is a good proxy for the right destination. Reviewers also need an explicit way to label ambiguous messages that require clarification.</p>

<h2 id="hybrid-routing">Build a hybrid routing policy</h2>
<p>A <strong>hybrid system</strong> combines more than one approach. Keep clear operational constraints in policy code and use a learned predictor for the part whose patterns are hard to enumerate. Here the model suggests one queue and a score on a scale from 0 to 1. The score comes from the model and orders suggestions by its estimated strength. How reliably those numbers correspond to observed correctness is a question for evaluation. Two routine destinations are supported for automation. If the incident flag is verified, the workflow sends the case to incident response immediately. Unsupported suggestions, invalid scores and low-scoring routine suggestions go to a human router.</p>
<ol>
  <li>The intake service validates that the outage flag came from the incident system and is a real Boolean.</li>
  <li>A verified outage routes to the incident queue. Otherwise, the suggestion is subject to the remaining checks.</li>
  <li>The application checks the suggestion against the supported queues. A valid queue must have a finite score between 0 and 1 and meet a minimum score of 0.80 inclusive.</li>
  <li>The service returns one destination and a reason suitable for audit. The delivery worker owns queue delivery and retry separately.</li>
</ol>
<p>Validate the flag at a trusted boundary. A customer can type “outage verified” in free text and a system can store that phrase, but only the incident service may set the verified flag. A reason like <code>verified-outage</code> or <code>unsupported-queue</code> lets an operator tell which branch ran. Avoid storing the entire message in the routing log when that reason, a restricted ticket identifier and version information are sufficient.</p>

<h3 id="routing-example">Trace four example tickets</h3>
<table>
  <caption>Use policy priority before comparing the score</caption>
  <thead><tr><th scope="col">Verified outage</th><th scope="col">Suggestion</th><th scope="col">Score</th><th scope="col">Trace and destination</th></tr></thead>
  <tbody>
    <tr><td>Yes</td><td>Billing</td><td>0.98</td><td>The first branch applies. Send to incident response.</td></tr>
    <tr><td>No</td><td>Billing</td><td>0.80</td><td>Billing is supported. The score equals the inclusive minimum. Send to billing.</td></tr>
    <tr><td>No</td><td>Account</td><td>0.74</td><td>Account is supported. The score is 0.06 below the minimum. Send to manual routing.</td></tr>
    <tr><td>No</td><td>Security</td><td>0.95</td><td>Security is unsupported. Send to manual routing at the allowlist check.</td></tr>
  </tbody>
</table>
<p>Walking through the branches shows why a single “score below the minimum” fallback cannot cover every exception. The first and fourth tickets would instead be treated as actionable model suggestions. Prioritise the policy case and use tests that force competing conditions to hold at the same time.</p>
<figure class="lesson-flow">
  <figcaption>The router enforces policy at the point where a prediction could become an action.</figcaption>
  <ol>
    <li><strong>Intake.</strong> Read the product fields and verified incident status.</li>
    <li><strong>Predict.</strong> Obtain a routine queue suggestion and score.</li>
    <li><strong>Check.</strong> Apply the incident priority, queue allowlist and score checks.</li>
    <li><strong>Dispatch.</strong> Pass the selected destination and policy reason to the delivery worker.</li>
  </ol>
</figure>

<h2 id="routing-implementation">Implement and verify the routing boundary</h2>
<p>The function takes a Boolean, a queue suggestion and a score, then returns a pair of strings. Each <code>return</code> stops evaluation, so branch order establishes priority. Python's <code>in</code> checks membership, <code>None</code> represents missing data, and a real Boolean is either <code>True</code> or <code>False</code>.</p>
<pre><code>def decide_route(has_verified_outage, suggested_queue, score):
    if type(has_verified_outage) is not bool:
        raise ValueError("Verified outage must be a Boolean")
    if has_verified_outage:
        return "incident", "verified-outage"
    if suggested_queue not in ("billing", "account"):
        return "manual", "unsupported-queue"
    if type(score) not in (int, float) or not 0 &lt;= score &lt;= 1:
        return "manual", "invalid-score"
    if score &lt; 0.80:
        return "manual", "low-score"
    return suggested_queue, "model-suggestion"</code></pre>
<p>The comparison against 0 and 1 rejects non-finite float values, numbers outside the scale and strings such as <code>"0.99"</code>. Exact type checks here also reject <code>True</code> as a score, because Python normally treats Booleans as a kind of integer. A malformed trusted flag raises an error to its caller. The service owner must handle that error with an operational fallback and an alert appropriate to the intake contract. There are two allowed routine queues, so the comparisons and memory used per call stay fixed as ticket volume grows. If policy expands to many queues, a set gives efficient membership checks and a configuration validation step can catch duplicate or inconsistent entries.</p>
<p>A professional application boundary can wrap the same decision in two standard-library types, <code>Enum</code> for the allowed destinations and a frozen <code>dataclass</code> for the decision record. <code>Destination("billing")</code> resolves to the known enum member. The returned record names its fields, so a caller can use <code>decision.destination</code> and <code>decision.reason</code>, and frozen fields prevent accidental reassignment. The wrapper calls the manual decision logic once and preserves its reason. Learning to implement and test the policy directly keeps the wrapper's job clear. [<a href="https://docs.python.org/3/library/enum.html">Python enum documentation</a>, <a href="https://docs.python.org/3/library/dataclasses.html">Python dataclasses documentation</a>]</p>
<p>Download <a href="./examples/phase-01/routing.py" download>routing.py</a> and run <code>python3 routing.py</code> from the download directory. Expected destinations in order are <code>incident</code>, <code>billing</code>, <code>manual</code> and <code>manual</code>. The linked script includes the typed wrapper. The <a href="./examples/phase-01/test_phase_01.py" download>verification tests</a> run with all three phase scripts in the same directory on Python 3.10 or later. Run <code>python3 -m unittest -v</code> there.</p>

<h2 id="routing-practice">Practice and revision</h2>
<ol>
  <li>For a photo classifier and an image generator, identify what each receives and returns. Suppose both use many learned layers. Decide which terms apply to each method and output.</li>
  <li>Published articles A, B and C receive relevance scores 0.62, 0.88 and 0.71. B is withdrawn just before results are displayed. Order the candidates and decide what the service should recommend. State which part can be implemented as a published policy rule.</li>
  <li>Specify an intake contract for a help-centre recommender. Include when the decision is made, two features available then, a separately collected evaluation label and a fallback. Check that the features could be recorded before the outcome is known.</li>
  <li>Predict the destination and reason for <code>(False, "account", 0.799)</code>, <code>(False, "account", 1.0)</code> and <code>(False, "account", "0.90")</code>. Run all three after writing down your predictions. Repeat with a verified outage flag.</li>
  <li>Debug a copy of the router where <code>score &lt; 0.80</code> has become <code>score &lt;= 0.80</code>. Add one test that fails and one near-boundary test that still passes. Explain why the example with exactly 0.80 distinguishes the two policies.</li>
  <li>Plan a pilot for a team considering a learned router. Specify which baseline to replay, how to judge whether a queue was correct, which inputs are in scope and which errors should halt a rollout.</li>
</ol>
<details class="details">
  <summary>Check your worked practice</summary>
  <ol>
    <li>The classifier receives an image and returns a category. The generator could receive a description and return an image. Both use deep learning and machine learning. The second generates content.</li>
    <li>The raw order is B, C, A because 0.88 &gt; 0.71 &gt; 0.62. The publication filter excludes B, so show C then A. A visibility check can enforce the published policy before any article is shown.</li>
    <li>A search interface could use the typed query and selected product when the user submits the query. Use reviewer-labelled article relevance to evaluate the ranking. For a query that returns no supported articles, offer navigation to a human help channel.</li>
    <li>The examples return <code>("manual", "low-score")</code>, <code>("account", "model-suggestion")</code> and <code>("manual", "invalid-score")</code>. A verified outage gives <code>("incident", "verified-outage")</code> in each case because that branch runs before routine routing.</li>
    <li>Test <code>decide_route(False, "billing", 0.80)</code> against the expected <code>("billing", "model-suggestion")</code>. At 0.79 both versions return manual routing, so that test alone would miss the regression.</li>
    <li>Replay the current intake rule and candidate on the same production-like tickets. Have specialists independently label proper queues under a written guide. Start with covered products and languages, and halt if the agreed limit on missed urgent tickets or review demand is exceeded.</li>
  </ol>
</details>
<p><strong>Revision.</strong> AI includes rules, search and machine learning. Deep learning is machine learning with multiple learned layers. Generative AI produces learned content. Choose an output for the actual job, document the capability you have tested and compare with a baseline. Keep predictions and final actions separate when a system combines models and policy.</p>
`,
};
