export const learningTypes = {
  id: "ai-learning-paradigms",
  title: "Types of Machine Learning",
  prerequisites: [
    "Introduction to Artificial Intelligence. Review the distinction between an input, a reference label, a prediction and an action.",
    "Addition, subtraction and division of small numbers. The examples explain absolute difference, squares and averaging when first used.",
  ],
  objectives: [
    "Choose among supervised, unsupervised, semi-supervised, self-supervised and reinforcement learning by tracing the source of the training signal.",
    "Manually predict a queue from a labelled neighbour, group unlabelled records and construct two different kinds of training targets.",
    "Evaluate a reward over several actions and recognise the limits of learning from a simplified simulator.",
    "Run Python demonstrations and select independent evidence to judge whether a learning approach helped.",
  ],
  html: `
<h2 id="learning-signals">Identify what teaches the model</h2>
<p>The support team has just expanded into a new product. It owns thousands of old tickets, a small collection that specialists tagged with the right destinations, and daily records of response times. “We have lots of data” leaves three specific questions unanswered. Which of those records are available before the decision? What training signal tells the model that an output is useful? How will we tell whether a learned pattern works on the new product? Start with the signal you can defend.</p>
<p>A <strong>learning paradigm</strong> describes how the learner obtains a signal about what to learn. Think of learning from a worked answer, finding groups in a pile of notes, or improving a practice route after experiencing delays. In each case the useful feedback arrives in a different form. A single product can use more than one paradigm across different stages.</p>
<p><strong>Supervised learning</strong> uses examples with a known target. A training row might contain the message “charged twice” and the reviewer's target <code>billing</code>. The model predicts a queue, a training procedure measures how far its output is from the target, and the procedure changes the model to improve its training objective. Classification learns categories. Regression learns a number, for example minutes until first response, from numerical targets. If reviewers give contradictory labels to equivalent cases, a more complex model may learn the inconsistency rather than fixing it. Audit examples against a shared labelling guide.</p>
<p><strong>Unsupervised learning</strong> looks for structure without a task-specific target in each training row. Suppose you represent tickets with two counts, mentions of “payment” and mentions of “login.” The records <code>(3, 0)</code> and <code>(2, 0)</code> lie closer to each other than to <code>(0, 3)</code> in that representation. Clustering could put them together based on distance. A reviewer can call the resulting group a billing theme after inspecting it. Without appropriate features, the strongest clusters might instead reflect writing length or language. A cluster number has no implied business meaning.</p>
<p><strong>Semi-supervised learning</strong> uses both labelled and unlabelled examples to learn the same target task. In a simple self-training method, fit a queue classifier on the tickets specialists labelled. Ask it to suggest targets for the unlabelled tickets and keep only suggestions that meet a confidence rule. Fit again with the original labels plus these <em>pseudo-labels</em>. A ticket suggested as billing at 0.95 might be added, whereas one at 0.55 might be left out under a 0.90 rule. A systematic error can then teach the second model the same error. Check high-confidence mistakes and evaluate against a separate human-labelled set. [<a href="https://scikit-learn.org/stable/modules/semi_supervised.html">Scikit-learn's semi-supervised learning guide</a>]</p>
<p><strong>Self-supervised learning</strong> constructs input and target from the data itself. Start with “The password reset email expired.” Hide the word “reset” and give the learner “The password [MASK] email expired.” The hidden word supplies the target. Repeating such tasks encourages a model to represent patterns in language. A later supervised training stage may use those representations to predict queue labels. This approach differs from pseudo-labelling in where the target comes from. A pseudo-label is a model's guess for the desired downstream task. A hidden word is observed in the original input before the training task is constructed. [<a href="https://arxiv.org/abs/1810.04805">BERT paper on masked prediction pre-training</a>]</p>
<p><strong>Reinforcement learning</strong> learns a decision policy from interactions and rewards. An agent observes a state, chooses an action and receives a reward while the environment moves to a new state. In a simulation, a scheduling policy might prioritise the shortest ticket and earn 2 points immediately, then lose 5 when a critical case passes its response deadline. Its two-step total is 2 − 5 = −3. A different choice might earn 0 now and 4 after a timely incident response, yielding 0 + 4 = 4. Each point represents a designer-chosen value. The reward is a guide to the objective, and a bad reward can favour fast closure even when users reopen tickets. Learn with a defensible reward, safe simulation and checks on longer-term outcomes. [<a href="https://mitpress.mit.edu/9780262039246/reinforcement-learning/">Sutton and Barto, Reinforcement Learning</a>]</p>
<table>
  <caption>Inspect the signal before choosing a learning approach</caption>
  <thead><tr><th scope="col">Evidence</th><th scope="col">Candidate approach</th><th scope="col">What to verify</th></tr></thead>
  <tbody>
    <tr><td>Trusted historical queue targets</td><td>Supervised classification</td><td>Reviewers agree on what the target means and new products are represented.</td></tr>
    <tr><td>Raw tickets and a need to discover themes</td><td>Unsupervised clustering</td><td>Clusters reflect useful support themes and are stable under reasonable input changes.</td></tr>
    <tr><td>Few trusted targets plus similar unlabelled tickets</td><td>Semi-supervised learning</td><td>Wrong pseudo-labels do not overwhelm the trusted signal.</td></tr>
    <tr><td>Raw text used to learn reusable language patterns</td><td>Self-supervised pre-training</td><td>Representations help on the downstream evaluation and the text can be used under the data policy.</td></tr>
    <tr><td>Actions change future states and feedback arrives later</td><td>Reinforcement learning</td><td>The reward and simulation reflect consequences worth optimising.</td></tr>
  </tbody>
</table>
<p>Families can be used in sequence. Self-supervised pre-training followed by supervised adaptation is an example. Moving to a more complex paradigm adds requirements. If you already have trusted labels and the desired output is one queue, a supervised baseline gives you an interpretable comparison before collecting trajectories for a sequential decision system.</p>

<h2 id="labelled-learning">Learn from reference answers</h2>
<p>Common supervised tasks include sorting support tickets into known queues, predicting demand from past sales and estimating the delivery time on an unseen order. A target can be set by a human reviewer or measured later. A recorded delivery duration provides a numerical reference once delivery happens. The <strong>loss</strong> is a number chosen to describe a prediction error during training. For the simplest classification example, a wrong label can cost one point and a matching label zero. The next lessons explain how training uses an error to change a model.</p>
<p>Take a supervised method that remembers reviewed examples and uses the nearest one for each new ticket. As a toy feature, count occurrences of billing terms. The training rows are <code>(0, "access")</code>, <code>(1, "access")</code>, <code>(4, "billing")</code> and <code>(5, "billing")</code>. The incoming ticket has two occurrences. Its distances from the four cases are <code>|2 − 0| = 2</code>, <code>|2 − 1| = 1</code>, <code>|2 − 4| = 2</code> and <code>|2 − 5| = 3</code>. The bars mean <strong>absolute value</strong>, the distance of a number from zero. The subtraction inside can be negative and its distance is always nonnegative. The smallest distance is one, so the labelled neighbour suggests access.</p>
<p>The same neighbour idea can estimate a number. If response durations for the two closest comparable tickets were 8 and 12 minutes, the average estimate is (8 + 12) ÷ 2 = 10 minutes. A fraction of a minute is a meaningful regression prediction. Queue names have no meaningful numerical average. The chosen distance and feature must represent the examples well. Identical term counts can describe unrelated tickets. Use independently reviewed labels and test on future products and real wording before acting on the classification.</p>
<p>In the Python version below, a <code>lambda</code> is a short function. For each reviewed row it returns the difference between the query count and the stored count, after taking the absolute value. <code>min</code> selects the row with the smallest result. An equal-distance tie goes to the first row due to Python's stated <code>min</code> behaviour. Decide tie handling explicitly in production, where row order may change. A scan checks each example once and keeps the examples available for future predictions. For large collections, inference cost is one reason to compare different algorithms. [<a href="https://docs.python.org/3/library/functions.html#min">Python documentation for min</a>]</p>
<pre><code>def nearest_label(examples, query):
    if not examples:
        raise ValueError("At least one labelled example is required")
    _, label = min(examples, key=lambda row: abs(query - row[0]))
    return label</code></pre>

<h2 id="pattern-discovery">Discover patterns without target labels</h2>
<p>An unsupervised method can group support themes or flag unusual sensor patterns before anyone has defined a target for each record. Groups can guide investigation, but a mathematical cluster can reflect language, message length or duplicate records rather than useful issue types. Similarity is a choice about what counts as a meaningful difference.</p>
<p>Here each ticket has two coordinates, or numbers in fixed positions. They count mentions of payment and login, in that order. Consider grouping <code>(3, 0)</code>, <code>(2, 0)</code>, <code>(0, 3)</code> and <code>(0, 2)</code> around two starting centres, <code>(3, 0)</code> and <code>(0, 3)</code>. In the following formula, squaring means multiplying a number by itself. For <code>(2, 0)</code> the first distance calculation is (2 − 3)² + (0 − 0)² = 1 + 0 = 1. To the second centre the result is (2 − 0)² + (0 − 3)² = 4 + 9 = 13. Compare the totals, with the smaller total indicating the nearer centre. Repeat for each ticket.</p>
<table>
  <caption>One assignment step with fixed starting centres</caption>
  <thead><tr><th scope="col">Example</th><th scope="col">Distance squared to (3, 0)</th><th scope="col">Distance squared to (0, 3)</th><th scope="col">Assigned group</th></tr></thead>
  <tbody>
    <tr><td>(3, 0)</td><td>0</td><td>18</td><td>0</td></tr>
    <tr><td>(2, 0)</td><td>1</td><td>13</td><td>0</td></tr>
    <tr><td>(0, 3)</td><td>18</td><td>0</td><td>1</td></tr>
    <tr><td>(0, 2)</td><td>13</td><td>1</td><td>1</td></tr>
  </tbody>
</table>
<p><strong>K-means</strong> is a clustering method that repeats two steps. Assign cases to similar centres, then replace each centre with the average of its current members. For group 0 the updated payment count is (3 + 2) ÷ 2 = 2.5 and its login count is (0 + 0) ÷ 2 = 0. Applying the same calculation gives (0, 2.5) for group 1. Here the grouping remains the same on the next assignment. The example fixes the number and starting positions of centres. Different starts or desired group counts can produce different results. In a real project, review sample tickets and check that conclusions hold across reasonable changes. [<a href="https://scikit-learn.org/1.8/modules/generated/sklearn.cluster.KMeans.html">Scikit-learn KMeans documentation</a>]</p>

<h2 id="derived-labels">Combine scarce labels or construct new targets</h2>
<h3 id="few-reviewed-labels">Semi-supervised learning with reviewed and unreviewed tickets</h3>
<p>The team has 100 reviewed cases and a pile of unreviewed cases. It wants to learn the same queue classifications the reviewers already use. A small labelled baseline suggests queue labels for unreviewed cases. The table shows a selection rule accepting scores strictly above 0.90. Treat “strictly above” as failing equality. The examples preserve review labels and flag the source of automatically proposed labels for later analysis.</p>
<table>
  <caption>One controlled pseudo-labelling round</caption>
  <thead><tr><th scope="col">Suggestion</th><th scope="col">Score</th><th scope="col">Result under score &gt; 0.90</th></tr></thead>
  <tbody>
    <tr><td>billing</td><td>0.95</td><td>Add a billing pseudo-label.</td></tr>
    <tr><td>access</td><td>0.55</td><td>Keep the case unlabelled.</td></tr>
    <tr><td>billing</td><td>0.90</td><td>Keep the case unlabelled at equality.</td></tr>
  </tbody>
</table>
<p>After this step one new case enters the next fit, so 100 + 1 = 101 examples have usable targets. The score comes from the original classifier. A wrong guess can qualify if the classifier is confident about a systematic error. Sample accepted cases by product and predicted queue. Compare a supervised baseline and a semi-supervised model using the same independently reviewed evaluation set. Scores that appear high can be misleading when their accuracy differs by group. Scikit-learn's self-training estimator can repeat selection and can use thresholds or a configured number of top candidates. Its documentation recommends a calibrated base classifier in threshold mode. A calibrated score tracks observed frequency under the conditions checked. See the responsible AI lesson for how to check this. [<a href="https://scikit-learn.org/1.8/modules/generated/sklearn.semi_supervised.SelfTrainingClassifier.html">Scikit-learn SelfTrainingClassifier documentation</a>]</p>
<h3 id="observed-targets">Self-supervised learning with targets observed in the input</h3>
<p>Split “The password reset email expired” into words separated by spaces. Number each position starting from zero. The word at position 2 is “reset.” Keep a copy of “reset” as the target and replace the input word with <code>[MASK]</code>. If the model predicts “account,” that is an error against the original text word. Repeating the task teaches patterns about terms and their neighbours. Another self-supervised task can ask for the next word in a text or recover a missing piece of an image. In all cases the data supplies the target before the model makes its attempt.</p>
<p>A <strong>representation</strong> is an internal numerical description of an input. A team can reuse patterns learned from masking as a starting representation, then adapt the model with reviewed queue labels. The two stages have distinct targets. The masked-word target is observed in original text, while a queue target describes where a business process should send the case. Test the resulting queues with fresh reviewer labels because performance at filling gaps only demonstrates the earlier training task. The example's whitespace splitting serves the manual exercise. Language models typically split text into smaller units with a defined <strong>tokenizer</strong>, explained in the language-model phase. [<a href="https://arxiv.org/abs/1810.04805">BERT masked-prediction paper</a>]</p>

<h2 id="sequential-learning">Learn from the consequences of actions</h2>
<p>In reinforcement learning, a <strong>policy</strong> tells the agent how to choose an action given its current state. The <strong>state</strong> summarises what matters now, such as queue lengths and the time remaining until a deadline. After one action, the simulator updates the state and reports a <strong>reward</strong>, a numerical signal the designer picked. A complete run is an <strong>episode</strong>. Its <strong>return</strong> here is the sum of all rewards through the end of the run. Later lessons can give rewards nearer and farther in time different weights. This demonstration gives each reward equal weight.</p>
<p>Compare two policies from the same simulated starting state. Their only difference is the first action. Subsequent choices follow the same rule, so the runs estimate the consequences of the initial action in this setup.</p>
<table>
  <caption>Two episodes for each starting action</caption>
  <thead><tr><th scope="col">First action</th><th scope="col">Episode 1 return</th><th scope="col">Episode 2 return</th><th scope="col">Mean return</th></tr></thead>
  <tbody>
    <tr><td>Shortest ticket first</td><td>2 + (−5) = −3</td><td>2 + (−3) = −1</td><td>(−3 + (−1)) ÷ 2 = −2</td></tr>
    <tr><td>Urgent ticket first</td><td>0 + 4 = 4</td><td>0 + 2 = 2</td><td>(4 + 2) ÷ 2 = 3</td></tr>
  </tbody>
</table>
<p>Selecting the action with higher observed mean is a simple improvement to the initial policy in this simulated state. Two episodes cannot establish that it will work at other queue loads. <strong>Exploration</strong> tries actions to collect evidence, while <strong>exploitation</strong> chooses the action estimated to work best now. Exploration is inexpensive in this toy simulation. Real actions affect customers and can cause harm, so develop with simulated or suitably constrained evaluation first. When training rewards closure count only, an agent can learn to close tickets quickly even if users need to reopen them. Check the operational goal using evidence that is independent of the reward. [<a href="https://mitpress.mit.edu/9780262039246/reinforcement-learning/">Sutton and Barto on reinforcement learning</a>]</p>

<h2 id="paradigm-implementation">Run the manual and library demonstrations</h2>
<p>Download <a href="./examples/phase-01/paradigms.py" download>paradigms.py</a> and <a href="./examples/phase-01/test_paradigms.py" download>test_paradigms.py</a> into the same folder. Run <code>python3 paradigms.py</code> and <code>python3 -m unittest test_paradigms -v</code> using Python 3.10 or newer. The manual examples use Python alone. If scikit-learn 1.8.0 is available, the tests also run two library implementations.</p>
<p>The cluster code computes one squared distance between each point and centre and chooses a centre index. It uses <code>zip(..., strict=True)</code> to fail when a case and centre have different dimensions. For four tickets and two centres that means 4 × 2 = 8 distance calculations. The pseudo-label code examines each supplied score and returns only labels with valid scores strictly above the cutoff. That step neither trains nor calibrates a model. Masking uses <code>split</code> to form a word list, copies the target and joins the altered list into the masked sentence. The reinforcement example sums each episode's rewards and divides the combined total by the number of episodes. The code rejects empty episode lists because a mean would require division by zero.</p>
<pre><code>access
[0, 0, 1, 1]
['billing']
('The password [MASK] email expired', 'reset')
{'shortest': -2.0, 'urgent': 3.0}</code></pre>
<p>Compare <code>nearest_label</code> with <code>KNeighborsClassifier(n_neighbors=1)</code>. The library's <code>fit</code> receives a table with one row per training example and one column for the count, plus a separate list of reviewed labels. <code>predict([[2]])</code> requests one prediction for one feature. The checked fixture avoids a nearest-distance tie, since neighbour ordering for ties can vary. The library K-means example starts at the same explicit centres, sets <code>n_init=1</code> to use one initialisation, and repeats centre updates as well as assignment. The two examples agree on the grouping shown above. In independent cluster runs numbers can be exchanged even when the grouping is the same. [<a href="https://scikit-learn.org/1.8/modules/generated/sklearn.neighbors.KNeighborsClassifier.html">Scikit-learn KNeighborsClassifier documentation</a>]</p>
<p>In production, begin with the simplest viable signal. If reviewers already supply reliable queue labels, supervised learning gives a useful baseline. If they are still working out the category scheme, review unlabelled groups first. When cases are scarce, compare labelling another small sample with bringing in large volumes of unreviewed cases. Introducing self-supervised training or exploring a sequential policy has a larger cost, so measure the incremental gains under the real task.</p>

<h2 id="types-practice"><span id="learning-practice">Practice and revision</span></h2>
<ol>
  <li>Use the reviewed counts above. Predict the queue for a ticket with three billing terms. Write every distance and explain why this case can still be wrong in practice.</li>
  <li>For an unlabelled ticket at (1, 2), calculate both squared distances to the original centres (3, 0) and (0, 3). Ask whether the answer describes a discovered group or a reviewed queue.</li>
  <li>Change the acceptance threshold to 0.94 and add a second suggestion with a score of 0.93. Run the pseudo-label helper. Construct a masked example from that same ticket's text and identify where the two targets originated.</li>
  <li>A developer changes the score check from <code>threshold &lt; score</code> to <code>threshold &lt;= score</code>. Add an assertion using the 0.90 score that catches the change.</li>
  <li>A policy receives rewards of 3, −4 and 2 in one run. Calculate the return. Design an independent check that detects whether early ticket closures increase the reopen rate.</li>
</ol>
<details class="details">
  <summary>Check your worked practice</summary>
  <ol>
    <li>The distances are 3, 2, 1 and 2. The closest training count is 4 and its reviewed label is billing. Billing words can also appear in tickets about logging in to view an invoice. One count throws away that context.</li>
    <li>The first total is (1 − 3)² + (2 − 0)² = 4 + 4 = 8. The second is (1 − 0)² + (2 − 3)² = 1 + 1 = 2. The point joins group 1. A reviewer could later interpret the group.</li>
    <li>The 0.95 example passes. The scores 0.93, 0.90 and 0.55 fail. The accepted queue label comes from the classifier. The masked word comes from the message before masking.</li>
    <li>Assert that <code>keep_pseudo_labels([("billing", 0.90)], 0.90)</code> returns an empty list. Equality must fail the intended check, so the changed code would return billing and the test would fail.</li>
    <li>The return is 3 + (−4) + 2 = 1. Compare closure and reopen events for comparable ticket groups over a fixed follow-up window. Separately inspect delayed urgent cases and any groups excluded from the simulation.</li>
  </ol>
</details>
<p><strong>Revision.</strong> Start with the learning goal and trace the source of each target. Supervised learning uses provided targets, unsupervised learning discovers patterns, semi-supervised learning also uses unlabelled rows for the same task, self-supervised learning constructs targets from the original data, and reinforcement learning values actions over their consequences. The evaluation should measure the intended real-world job.</p>
`,
};
