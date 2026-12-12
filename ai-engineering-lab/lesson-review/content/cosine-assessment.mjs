const concepts = {
  coordinates: {
    title: "Comparable vector coordinates",
    revision: "Check what gives two vectors a shared coordinate system and why matching dimensions alone cannot establish compatibility.",
    anchor: "#concepts"
  },
  calculation: {
    title: "Dot products, magnitudes and cosine scores",
    revision: "Work through each signed coordinate product, both square roots and the final division before interpreting the score.",
    anchor: "#worked-examples"
  },
  normalization: {
    title: "Direction, magnitude and normalization",
    revision: "Predict what happens to direction, raw scores and cosine rankings when you scale the query or a candidate.",
    anchor: "#mechanisms"
  },
  validation: {
    title: "Valid inputs and Python debugging",
    revision: "Trace dimension checks, zero norms, non-finite values and signed products in the reference implementation.",
    anchor: "#python-from-scratch"
  },
  metrics: {
    title: "Metric choice and score interpretation",
    revision: "Check which metric the model and index expect, which end of the score range ranks first and when a conversion is justified.",
    anchor: "#professional-implementation"
  },
  diagnosis: {
    title: "Retrieval and production diagnosis",
    revision: "Trace the query, candidate pool, scores and final output. Compare the same items under controlled changes.",
    anchor: "#production"
  }
};

function option(id, text, rationale) {
  return { id, text, rationale };
}

const questions = [
  {
    id: "coords-order", concept: "coordinates", difficulty: "beginner", type: "single",
    prompt: "A prototype uses two features per support ticket. The search query is [0.8, 0.2] in the order [billing, delivery]. An import job wrote each stored vector as [delivery, billing]. What should you do before comparing their cosine similarity?",
    options: [
      option("normalize", "Normalize every query and stored vector.", "Division by a vector's own magnitude leaves the coordinate order intact."),
      option("reorder", "Reorder the stored coordinates to match the query's order.", "Corresponding coordinates then describe the same features and can be multiplied meaningfully."),
      option("absolute", "Take absolute values of the individual coordinate products.", "The products already use nonnegative values and still mix up billing and delivery."),
      option("average", "Replace each vector with its two-coordinate average.", "A single average collapses two different feature profiles into the same value.")
    ],
    answer: "reorder",
    explanation: [
      "The first product should pair the query's billing coordinate with the stored ticket's billing coordinate. The second product should pair delivery with delivery.",
      "For example, a stored [0.2, 0.8] becomes [0.8, 0.2] after this conversion. Their equal coordinate values now express the same feature profile."
    ]
  },
  {
    id: "calc-map", concept: "calculation", difficulty: "beginner", type: "number",
    prompt: "A navigation toy uses two-dimensional vectors to look up similar directions. A request has vector [3, 4] and a candidate has vector [0, 5]. What cosine similarity should the toy return?",
    inputLabel: "Cosine similarity as a decimal",
    answer: 0.8, tolerance: 0.0005,
    explanation: [
      "The dot product multiplies matching coordinates and adds the results. Here 3 × 0 = 0 and 4 × 5 = 20, so the sum is 20.",
      "The request magnitude is √(3² + 4²) = √(9 + 16) = √25 = 5. The candidate magnitude is √(0² + 5²) = √25 = 5.",
      "Multiply the magnitudes to get 5 × 5 = 25. Divide 20 by 25 to get 0.8. This positive score shows that the directions have a substantial component in common."
    ]
  },
  {
    id: "norm-rescale", concept: "normalization", difficulty: "beginner", type: "boolean",
    prompt: "A product team's prototype replaces one candidate vector [2, 1] with [6, 3] to reflect higher item activity. With query [1, 0], its mathematical cosine similarity will increase.",
    options: [
      option("true", "True", "The dot product triples, but the denominator triples too. The ratio stays constant."),
      option("false", "False", "Positive scaling changes length and keeps the direction. Cosine similarity is unchanged.")
    ],
    answer: "false",
    explanation: [
      "The first candidate's score is 2 / √(4 + 1) = 2/√5. For the replacement the score is 6 / √(36 + 9) = 6/√45.",
      "Since √45 = 3√5, the new score is 6/(3√5) = 2/√5. A cosine ranker will ignore this change in item activity."
    ]
  },
  {
    id: "validation-empty-ingest", concept: "validation", difficulty: "beginner", type: "single",
    prompt: "An import job substitutes [0, 0] when a help article has no text. The search API later computes cosine similarity against [1, 2]. What should the import job do?",
    options: [
      option("orthogonal", "Keep the article in the vector search path with a score of zero.", "The norm is zero, so the cosine is undefined. A score of zero is meaningful for two nonzero perpendicular vectors."),
      option("epsilon", "Add 0.00001 to each missing coordinate to avoid division by zero.", "This invents a direction that can match real queries and hides the import problem."),
      option("skip", "Record the missing text and leave the article out of the vector index until it has valid content.", "The search path keeps valid vectors while the import report preserves the data problem."),
      option("average", "Copy the most frequent article's embedding into the missing record.", "The copied embedding makes the missing article a strong match for unrelated content.")
    ],
    answer: "skip",
    explanation: [
      "The zero vector's norm is √(0² + 0²) = 0 and its dot product with [1, 2] is 0.",
      "The denominator is 0 × √5 = 0. The division 0/0 is undefined, which is how missing input differs from a valid orthogonal candidate."
    ]
  },
  {
    id: "metrics-preferred", concept: "metrics", difficulty: "beginner", type: "single",
    prompt: "A team models documents with feature vectors. An experiment shows that proportional profiles should rank equally, even if one document has ten times the feature counts. Both vectors are nonzero. Which metric directly measures whether their directions align?",
    options: [
      option("euclidean", "Euclidean distance on the raw vectors.", "Distances between raw endpoints grow when the candidate moves farther from the query along the same direction."),
      option("dot", "Raw dot product with the query.", "Multiplying candidate counts by ten multiplies its raw dot product by ten."),
      option("cosine", "Cosine similarity.", "Cosine divides out both vector lengths and gives proportional vectors the same score."),
      option("manhattan", "Manhattan distance on the raw vectors.", "Adding coordinate-by-coordinate distances also changes when counts change.")
    ],
    answer: "cosine",
    explanation: [
      "Euclidean distance measures straight-line distance between the vector endpoints. Manhattan distance adds the absolute distance along each coordinate.",
      "Under the stated requirement, the ranker should ignore positive changes in vector length. Cosine compares the direction and keeps the proportional profiles tied."
    ]
  },
  {
    id: "diagnosis-candidate-pool", concept: "diagnosis", difficulty: "beginner", type: "single",
    prompt: "A staff search result omits the correct reimbursement policy. The policy exists in the source system. Your first trace shows the policy's ID is missing from the set of documents sent from search to the application. Which next check directly investigates that observation?",
    options: [
      option("generator", "Change the answer model's instructions and retry the question.", "The source document has already gone missing before answer generation."),
      option("pool", "Check whether the policy was indexed and whether the query's filters exclude it.", "Both checks test reasons a known policy can be absent from the retrieved set."),
      option("rating", "Lower the score threshold before looking at the index.", "This may add candidates, but it cannot recover an unindexed or ineligible policy."),
      option("magnitude", "Increase the default length of every vector.", "This cannot add a missing ID and positive length changes preserve cosine scores.")
    ],
    answer: "pool",
    explanation: [
      "Compare the source record, its indexed document ID and the restrictions applied to the query. A restriction on department or publication status may exclude a correctly indexed document.",
      "If the document is eligible and indexed, inspect its rank and any later filtering or truncation."
    ]
  },
  {
    id: "coords-signed-product", concept: "coordinates", difficulty: "intermediate", type: "single",
    prompt: "A support search engineer compares query [2, 0, -1] with candidates A = [1, 8, 2] and B = [-4, 0, 2]. Which ranking and interpretation follow from cosine similarity?",
    options: [
      option("zero-then-negative", "A ranks first. A is orthogonal to the query and B is opposite to it.", "The nonzero vectors A and query have dot product 0. B equals −2 times the query."),
      option("negative-then-zero", "B ranks first because its absolute cosine is higher.", "Absolute cosine would discard the distinction between opposite and aligned vectors. Standard cosine ranks 0 above −1."),
      option("positive-then-zero", "A ranks first because its large second coordinate increases alignment.", "The query's second coordinate is zero, so that product adds zero to the dot product."),
      option("tie", "They tie because both candidates share a third coordinate of 2.", "The score uses all paired products and both magnitudes.")
    ],
    answer: "zero-then-negative",
    explanation: [
      "For A the dot product is (2 × 1) + (0 × 8) + (−1 × 2) = 2 + 0 − 2 = 0. Both vectors are nonzero, so the cosine score is 0.",
      "For B the dot product is (2 × −4) + (0 × 0) + (−1 × 2) = −8 + 0 − 2 = −10. The magnitudes are √5 and √20, whose product is √100 = 10. The cosine is −10/10 = −1.",
      "A is perpendicular to the query. B points along the same line in the opposite direction."
    ]
  },
  {
    id: "calc-tickets-signed", concept: "calculation", difficulty: "intermediate", type: "number",
    prompt: "A ticket retriever uses query [1, 2, 2] and candidate [2, -1, 2]. A teammate says the first two signed products cancel. Compute the full cosine score and round to three decimal places.",
    inputLabel: "Cosine similarity rounded to three decimals",
    answer: 4 / 9, tolerance: 0.0005,
    explanation: [
      "The products are 1 × 2 = 2, 2 × (−1) = −2 and 2 × 2 = 4. The first two sum to zero, so the dot product is 4.",
      "The query magnitude is √(1 + 4 + 4) = 3. The candidate magnitude is √(4 + 1 + 4) = 3. Squaring the negative coordinate gives a positive contribution to length.",
      "The product of the magnitudes is 3 × 3 = 9. The cosine is 4/9 = 0.444… or 0.444 to three decimal places."
    ]
  },
  {
    id: "norm-dot-reversal", concept: "normalization", difficulty: "intermediate", type: "single",
    prompt: "An incident search uses query [1, 0], candidate A = [3, 0] and candidate B = [6, 8]. The current service sorts by raw dot product. It will be changed to sort by cosine. Which result do you predict?",
    options: [
      option("b-b", "B comes first in both rankings.", "B's greater length helps the raw dot score, but its second coordinate pulls its direction away from the query."),
      option("a-a", "A comes first in both rankings.", "A aligns better with the query but its raw dot product is 3 versus B's 6."),
      option("b-a", "B comes first by dot product and A comes first by cosine.", "The raw scores are 6 and 3. After accounting for length, the cosine scores are 0.6 and 1."),
      option("a-b", "A comes first by dot product and B comes first by cosine.", "The dot product favors B's larger first coordinate and cosine favors A's direction.")
    ],
    answer: "b-a",
    explanation: [
      "The query length is 1. Raw products are 1 × 3 + 0 × 0 = 3 for A and 1 × 6 + 0 × 8 = 6 for B.",
      "A's magnitude is 3. B's magnitude is √(36 + 64) = √100 = 10.",
      "The cosine scores are 3/(1 × 3) = 1 for A and 6/(1 × 10) = 0.6 for B. The rank order changes because cosine divides by candidate length."
    ]
  },
  {
    id: "validation-zip-debug", concept: "validation", difficulty: "intermediate", type: "multiple",
    prompt: "A unit test feeds this Python routine a query of [1, 0, 9] and a document of [1, 0]. Select both correct statements about the routine and the appropriate fix.",
    code: [
      "from math import hypot",
      "",
      "def score(query, document):",
      "    products = [x * y for x, y in zip(query, document)]",
      "    return sum(products) / (hypot(*query) * hypot(*document))"
    ].join("\n"),
    options: [
      option("exception", "The zip call raises an error when one list ends early.", "Python's zip defaults to stopping at the shortest input. Strict mode is optional."),
      option("partial", "The numerator uses two pairs and the query norm still includes 9.", "The two products are 1 and 0. The norm receives the complete query via argument unpacking."),
      option("score-one", "The routine returns 1 because the shared coordinates match.", "The query's full norm is √82, which makes the result about 0.1104."),
      option("reject", "A length check before computing products should reject this pair.", "The mismatch violates the equal-dimensional input contract. A plausible finite score would hide that bug.")
    ],
    answer: ["partial", "reject"],
    explanation: [
      "zip produces (1, 1) and (0, 0), so the numerator is 1 × 1 + 0 × 0 = 1.",
      "The asterisk unpacks all entries into hypot. The denominator is √(1 + 0 + 81) × √(1 + 0) = √82.",
      "The routine returns 1/√82 ≈ 0.1104. The low value cannot reliably reveal the mismatch in real traffic."
    ]
  },
  {
    id: "metrics-distance-sort", concept: "metrics", difficulty: "intermediate", type: "single",
    prompt: "A new search adapter returns cosine distance defined as 1 minus cosine similarity. It returns distances 0.18 for A and 0.63 for B. The old application expects higher similarity first. Which change preserves the intended ranking and its similarity score convention?",
    options: [
      option("sort-distance-desc", "Pass distances through and continue sorting from highest to lowest.", "That puts B first even though B is farther away by the adapter's distance."),
      option("invert", "Convert each distance d to 1 − d and continue sorting from highest to lowest.", "The converted scores are 0.82 and 0.37, so A ranks first with a similarity on the expected scale."),
      option("negative", "Negate each distance and continue sorting from highest to lowest.", "This recovers the rank order but reports −0.18 and −0.63, which are on a different score scale."),
      option("sort-distance-asc", "Sort from lowest to highest and expose the raw values as similarities.", "This recovers the rank order, but labeling the raw distances as similarities breaks the score convention.")
    ],
    answer: "invert",
    explanation: [
      "For the defined distance, solve the relationship by subtracting the distance from 1.",
      "Candidate A has similarity 1 − 0.18 = 0.82. Candidate B has similarity 1 − 0.63 = 0.37. Keep A ahead of B when higher scores appear first."
    ]
  },
  {
    id: "diagnosis-grounding-trace", concept: "diagnosis", difficulty: "intermediate", type: "single",
    prompt: "A search-assisted handbook tool ranks the correct vacation policy first for a test question. The answer says employees receive 12 days, while the policy says 20. Which next check best narrows down where the error entered the pipeline?",
    options: [
      option("index", "Rebuild the vector index using Euclidean distance.", "The trace already found the appropriate policy first. A metric change does not establish that the model received or followed it."),
      option("trace", "Inspect the exact passage and instructions sent to the answer model along with any competing passages.", "A document can rank first even when the relevant section is omitted, clipped or contradicted in the final input."),
      option("promptless", "Turn off retrieval and compare the model's answer.", "This tests a different system and does not locate the failure in the original request."),
      option("final", "Improve the ranking metric until the top score exceeds 0.9.", "A higher similarity score does not establish that the policy statement reached the model.")
    ],
    answer: "trace",
    explanation: [
      "Trace what passed from retrieved document ID to selected passage to model input. Verify whether the sentence about 20 days reaches the model.",
      "A missing sentence points to passage selection, filtering or context assembly. If it is present, check conflicts in the input and how the model used the evidence."
    ]
  },
  {
    id: "coords-model-mismatch", concept: "coordinates", difficulty: "advanced", type: "boolean",
    prompt: "A search migration keeps the old policy index and switches queries to a separately trained embedding model. Both models produce 768 numbers per item and unit-normalize their outputs. The old and new outputs therefore share a coordinate system and can be compared directly.",
    options: [
      option("true", "True", "Matching lengths and norms describe the vectors' shape and scale. They provide no evidence about coordinate alignment."),
      option("false", "False", "The model and its input contract establish the representation. Separately trained outputs may organize the same text differently even with identical shapes.")
    ],
    answer: "false",
    explanation: [
      "Consider [1, 0] and [0, 1]. Both are two-dimensional and unit length, yet their cosine is 0. If the two coordinates swapped meaning across encoders, these could represent the same input.",
      "Use compatible query and document encoders under the same documented scoring contract. Build the new document index or use a separately validated alignment during a migration."
    ]
  },
  {
    id: "calc-score-gap", concept: "calculation", difficulty: "advanced", type: "number",
    prompt: "An exact ranking regression test uses query [4, -3], candidate A = [3, 4] and candidate B = [-3, 4]. The test needs the higher cosine score minus the lower cosine score. What is the difference?",
    inputLabel: "Score gap as a decimal",
    answer: 0.96, tolerance: 0.0005,
    explanation: [
      "For A the dot product is (4 × 3) + (−3 × 4) = 12 − 12 = 0.",
      "For B the dot product is (4 × −3) + (−3 × 4) = −12 − 12 = −24.",
      "Each vector's squared magnitude is 16 + 9 = 25. Taking the square root gives 5 for each vector and a denominator of 25 for both comparisons.",
      "A scores 0/25 = 0. B scores −24/25 = −0.96. The higher score minus the lower is 0 − (−0.96) = 0.96."
    ]
  },
  {
    id: "norm-unit-docs", concept: "normalization", difficulty: "advanced", type: "multiple",
    prompt: "A service stores unit-length document vectors and ranks them by exact inner product with a nonzero, unnormalized query. It applies no other filters after scoring. Compared with cosine similarity, which two statements hold for this query?",
    options: [
      option("ranks", "Both metrics order the documents the same way, including ties.", "For a fixed query, raw inner product equals cosine multiplied by the same positive query norm for every document."),
      option("same-values", "Both metrics give the same numerical scores for every query.", "They agree when the query is unit length, but an arbitrary query norm rescales scores."),
      option("query-normalize", "Normalizing the query makes the inner-product scores equal the cosine scores, up to rounding.", "With both norms equal to 1, the denominator in cosine is 1."),
      option("cutoff", "A fixed cosine cutoff transfers to raw inner product for every nonzero query.", "The needed raw score cutoff depends on the query norm. A fixed cutoff can behave differently across queries.")
    ],
    answer: ["ranks", "query-normalize"],
    explanation: [
      "Call the query q and a document d. Since the document norm is 1, cosine equals the inner product q · d divided by the query norm.",
      "For a single query, dividing every score by the same positive number preserves rank order. Query normalization applies this division before the dot products and restores the cosine scale."
    ]
  },
  {
    id: "validation-absolute-product", concept: "validation", difficulty: "advanced", type: "multiple",
    prompt: "A reranker started returning high scores for documents pointing opposite the query after this refactor. A test uses query [1, 0] and document [-1, 0]. Select both correct statements about the defect and the fix.",
    code: [
      "from math import hypot",
      "",
      "def score(query, document):",
      "    dot = sum(abs(x * y) for x, y in zip(query, document))",
      "    return dot / (hypot(*query) * hypot(*document))"
    ].join("\n"),
    options: [
      option("zero", "The function returns 0 for this test because the scores cancel.", "Its products after abs are 1 and 0. There is no negative value left to cancel 1."),
      option("one", "The function returns +1 for this test.", "abs changes the first product from −1 to +1, and both magnitudes are 1."),
      option("clip", "Clipping the result to the interval [−1, 1] fixes this test.", "The erroneous +1 already lies within that interval."),
      option("signed", "Keep signed products in the numerator and assert a score of −1 for this test.", "A signed dot product of −1, divided by 1, correctly represents opposite directions.")
    ],
    answer: ["one", "signed"],
    explanation: [
      "The products are 1 × (−1) = −1 and 0 × 0 = 0. The refactor turns −1 into +1 before summing.",
      "Since the denominator is 1 × 1, the modified function returns +1. Removing abs restores (−1 + 0)/1 = −1."
    ]
  },
  {
    id: "metrics-unit-distance", concept: "metrics", difficulty: "advanced", type: "single",
    prompt: "An exact search migration compares unit-length vectors. The old backend sorts by descending cosine similarity. The new backend sorts by ascending squared Euclidean distance. Which assertion should a migration test enforce for the same query and candidate pool?",
    options: [
      option("rank-and-scores", "Ranks and numeric scores should match directly.", "The ranks match under these sort conventions, but squared distance and cosine report different numbers."),
      option("rank-inverted", "The new backend should reverse the old ranking.", "Higher cosine produces smaller distance. Sorting small distance first preserves the old order."),
      option("rank-converted", "Order should match, allowing ties, and squared distance equals 2 minus twice cosine.", "For unit vectors, expanding squared distance gives 1 + 1 minus twice the dot product."),
      option("ranking-varies", "Ranking can only match when every candidate lies in two dimensions.", "The same identity applies in any shared dimension because it sums over all matching coordinates.")
    ],
    answer: "rank-converted",
    explanation: [
      "For each coordinate x and y, expanding (x − y)² gives x² + y² − 2xy. Summing gives the query's squared norm plus the document's squared norm minus twice their dot product.",
      "Both squared norms are 1, so squared distance equals 2 − 2 times cosine. This decreases as cosine increases.",
      "For example, with query [1, 0] and document [0.8, 0.6], cosine is 0.8. Squared distance is (1 − 0.8)² + (0 − 0.6)² = 0.04 + 0.36 = 0.4, which equals 2 − 2 × 0.8."
    ]
  },
  {
    id: "diagnosis-ann-reference", concept: "diagnosis", difficulty: "advanced", type: "single",
    prompt: "A team replaces exhaustive search with an approximate index that searches fewer candidates to reduce latency. Relevance declines on the same frozen query set. Which comparison most directly isolates the approximation's contribution?",
    options: [
      option("overall", "Compare the new production click rate with last month's rate.", "Traffic mix, interface changes and seasonality can change clicks independently of index approximation."),
      option("same-inputs", "Run both methods against identical vectors, filters, and metric, then measure how many exact top results the approximate run recovers.", "Keeping inputs fixed makes a discrepancy in returned neighbors attributable to the search method or its implementation."),
      option("different-model", "Compare the new index with exhaustive search after switching its embedding model.", "A representation change makes it impossible to attribute differences to search alone."),
      option("regrade", "Increase the similarity cutoff and compare the mean score of remaining results.", "A cutoff can raise mean score by discarding results without recovering missed neighbors.")
    ],
    answer: "same-inputs",
    explanation: [
      "Use exhaustive scores as the reference for the neighbors the metric actually ranks highest. Compare the first several IDs for the same query while preserving document filters and the corpus snapshot.",
      "A gap points toward index configuration or approximate candidate search. If both methods return the same poor results when judged against labeled relevance, investigate the representation, query construction or candidate pool."
    ]
  },
  {
    id: "coords-versioned-deployment", concept: "coordinates", difficulty: "professional", type: "multiple",
    prompt: "During a gradual rollout, employees randomly see poor policy search results. All requests pass dimension and unit-norm checks. The trace shows the same query can hit a v1 or v2 document index and the query encoder version is chosen independently. Select the two measures that directly prevent or expose this failure.",
    options: [
      option("route", "Route encoded queries only to the index paired with their encoder and preprocessing contract.", "This keeps the intended query and document representations together."),
      option("reorder", "Sort the entries inside every vector before scoring.", "Sorting loses coordinate correspondence, including useful distinctions within a compatible space."),
      option("record", "Record both version IDs in the trace and reject unexpected version pairs.", "This turns a silent quality defect into an observable contract violation."),
      option("length", "Accept any pair once the vector lengths fall in a tighter range around 1.", "Unit norms can be identical across incompatible models. A tighter tolerance will miss the same defect.")
    ],
    answer: ["route", "record"],
    explanation: [
      "Choose the model version and index as one routing decision, then record what actually served the query.",
      "Validate the version pair in addition to shape and norm. During comparisons, run v1 queries against the v1 index and v2 queries against the v2 index with the same labeled cases."
    ]
  },
  {
    id: "calc-adapter-distance", concept: "calculation", difficulty: "professional", type: "number",
    prompt: "You are checking a service adapter against its documented cosine distance convention, distance = 1 − cosine similarity. The captured query is [1, 2, 2] and the captured document is [2, 2, 1]. What distance should the adapter return? Round to three decimal places.",
    inputLabel: "Cosine distance rounded to three decimals",
    answer: 1 / 9, tolerance: 0.0005,
    explanation: [
      "The signed products are 1 × 2 = 2, 2 × 2 = 4 and 2 × 1 = 2, giving a dot product of 8.",
      "The squared magnitudes are 1 + 4 + 4 = 9 and 4 + 4 + 1 = 9. Their square roots are both 3, so the denominator is 9.",
      "Cosine similarity is 8/9. Under the stated distance convention, subtracting from 1 gives (9 − 8)/9 = 1/9, about 0.111 to three decimal places."
    ]
  },
  {
    id: "norm-variable-cutoff", concept: "normalization", difficulty: "professional", type: "single",
    prompt: "Your exact retriever stores unit document vectors but queries with unnormalized vectors. A policy keeps results with cosine similarity at least 0.75. During a migration to raw inner product, two queries have norms 0.5 and 2. Which raw cutoffs reproduce this policy for those queries, respectively?",
    options: [
      option("same", "0.75 and 0.75.", "This ignores query length. A raw inner product of 0.75 is impossible for the first query when a document is unit length."),
      option("divide", "1.5 and 0.375.", "These come from dividing the target by query norm. The raw dot product already includes the query's scale, so the cutoff must use that scale."),
      option("multiply", "0.375 and 1.5.", "The raw cutoff is the desired cosine score multiplied by the query norm."),
      option("reciprocal", "2 and 0.5.", "These are reciprocals of the query norms and omit the desired cosine cutoff.")
    ],
    answer: "multiply",
    explanation: [
      "A document norm of 1 gives cosine = raw inner product / query norm. A result meets the policy when raw inner product is at least 0.75 × query norm.",
      "The two cutoffs are 0.75 × 0.5 = 0.375 and 0.75 × 2 = 1.5. The second value can exceed 1 because it is a raw dot score.",
      "Normalizing queries before scoring is another way to keep the numerical cosine cutoff when document norms are already 1."
    ]
  },
  {
    id: "validation-non-finite", concept: "validation", difficulty: "professional", type: "multiple",
    prompt: "An index update starts accepting malformed vectors despite this guard. The two compared inputs are [0.0, 0.0] and [float('nan'), 0.0]. Select both accurate statements about the behavior and how to correct it.",
    code: [
      "from math import hypot",
      "",
      "def can_index(vector):",
      "    return bool(vector) and hypot(*vector) != 0.0"
    ].join("\n"),
    options: [
      option("zero-kept", "The guard accepts [0.0, 0.0] because the list is nonempty.", "The first check succeeds, but the norm is exactly 0.0 so the second check fails."),
      option("nan-blocked", "The guard rejects the NaN value because comparisons with NaN return False.", "NaN is unordered. Specifically, NaN != 0.0 is True in Python."),
      option("nan-kept", "The guard rejects the all-zero input and accepts the NaN input.", "hypot returns NaN when given NaN and zero, and NaN != 0.0 is True."),
      option("validate", "Require the expected number of finite coordinates and a finite, positive norm under this implementation.", "An explicit finite check catches malformed values and computed norms that exceed the representable range.")
    ],
    answer: ["nan-kept", "validate"],
    explanation: [
      "Python treats a nonempty list as true even if every coordinate is zero. The all-zero vector still fails at the norm check.",
      "NaN means ‘not a number’. In this example hypot returns NaN. The test NaN != 0.0 is True, so the guard accepts a bad record.",
      "Validate expected shape, use math.isfinite for each value, and check the computed norm is finite and greater than zero. Report rejected input with enough context to diagnose its source."
    ]
  },
  {
    id: "metrics-contract-validation", concept: "metrics", difficulty: "professional", type: "single",
    prompt: "The embedding provider recommends raw inner product for your new recommendation model. A demonstration with artificially unit-normalized data shows cosine and inner product produce the same rankings. Norms vary substantially on real queries. The operational goal is to retrieve known relevant items. What validation best supports your metric choice?",
    options: [
      option("replay", "Start with the model's documented recommendation and compare both metrics over labeled, representative production examples.", "The model contract gives a starting point. Labeled data measures whether discarding length affects retrieval on this task."),
      option("demo", "Use cosine because both metrics ranked the same on the normalized demonstration.", "The demonstration forced the condition that makes scores equal. It gives no evidence about real data with varying length."),
      option("bounds", "Use raw inner product only if every production score falls between −1 and 1.", "Raw inner product is unbounded as inputs scale. Its numerical range alone cannot establish retrieval quality."),
      option("mean", "Pick the metric with the higher average score across returned items.", "The two scores have different scales. A higher mean does not measure recovery of relevant items.")
    ],
    answer: "replay",
    explanation: [
      "The inner product equals the cosine score times both norms. Unit normalization hides the term that can make the metrics behave differently on real inputs.",
      "Keep the query set and candidate eligibility the same, rank exhaustively in the first comparison, and measure whether labeled relevant items appear in the returned results. Review differences on important application segments."
    ]
  },
  {
    id: "diagnosis-exact-identifiers", concept: "diagnosis", difficulty: "professional", type: "multiple",
    prompt: "An equipment support search fails on exact identifiers such as A17-Q and A17-R. Both articles are indexed and eligible. Against the same snapshots, the approximate index matches exhaustive cosine ranking on these queries, but that ranking repeatedly puts the wrong identifier first. Select two next actions supported by the trace.",
    options: [
      option("increase-budget", "Spend more compute on approximate candidate exploration as the primary fix.", "The approximate results already agree with exhaustive cosine on the failing queries. Matching exhaustively ranked results more closely cannot fix these cases."),
      option("lexical", "Test a keyword path that preserves exact identifier tokens, with vector search for descriptive questions.", "Identifier equality is a useful retrieval signal when nearby strings represent different equipment."),
      option("regression", "Add labeled examples of similar-looking identifiers and assess exact-identifier retrieval separately.", "This measures whether the change helps the known failure and catches regressions that an overall average can conceal."),
      option("generator", "Teach the answer model to infer the requested article from the nearby identifier.", "The generator cannot reliably recover the correct facts if retrieval supplies the wrong article.")
    ],
    answer: ["lexical", "regression"],
    explanation: [
      "Exhaustive and approximate agreement isolates the observed failure away from approximation. Cosine ranking itself favors similar-looking but distinct identifiers here.",
      "Test an exact token or structured identifier lookup alongside the existing semantic path. Hold eligibility filters constant and evaluate both exact identifiers and descriptive queries with labeled results."
    ]
  },
  {
    id: "coords-dictionary-order", concept: "coordinates", difficulty: "beginner", type: "single",
    prompt: "A rules-based health-check search turns two named features into numeric lists. One record arrives as {'latency': 1, 'errors': 3} and another as {'errors': 3, 'latency': 1}. The raw lists look different when produced in encounter order. What change makes these equal records produce the same vector?",
    options: [
      option("values", "Sort the resulting lists by numeric value for all records.", "Sorting values can make records match even if they swap which signal is high. Coordinate meaning is lost."),
      option("length", "Store only the length of each list.", "The length is two in both cases and tells you nothing about the feature values."),
      option("schema", "Build each list by looking up values in a single published feature order.", "The same named value occupies the same position each time, independent of encounter order."),
      option("divide", "Divide the lists by their magnitudes once they are built.", "The magnitudes are already equal. Scaling will preserve the two different coordinate orders.")
    ],
    answer: "schema",
    explanation: [
      "With the order [latency, errors], looking up those two names yields [1, 3] for both records.",
      "Sorting by value also happens to make these particular records match. Testing with {'latency': 3, 'errors': 1} exposes the flaw. Those different features must give a different vector."
    ]
  },
  {
    id: "calc-opposite-signal", concept: "calculation", difficulty: "beginner", type: "number",
    prompt: "An operations prototype compares the direction of two service signals. The incoming direction is [0, -2] and one stored direction is [3, 4]. Calculate their cosine similarity as a decimal.",
    inputLabel: "Signed cosine similarity as a decimal",
    answer: -0.8, tolerance: 0.0005,
    explanation: [
      "The first product is 0 × 3 = 0. The second is (−2) × 4 = −8. Adding gives −8.",
      "The incoming norm is √(0² + (−2)²) = √4 = 2. The stored norm is √(3² + 4²) = √25 = 5.",
      "The denominator is 2 × 5 = 10. Divide −8 by 10 to get −0.8. The negative result means the vectors point more oppositely than they align."
    ]
  },
  {
    id: "norm-negative-rescale", concept: "normalization", difficulty: "beginner", type: "boolean",
    prompt: "A migration reverses the sign of every coordinate for the stored document [-2, 0], producing [2, 0]. The unchanged query is [1, 0]. Both documents have the same norm, so their cosine similarities to the query are equal.",
    options: [
      option("true", "True", "Equal norms mean the denominator stays the same. The numerator changes sign."),
      option("false", "False", "A sign reversal points the stored vector in the opposite direction and flips the score.")
    ],
    answer: "false",
    explanation: [
      "The two stored norms are both √4 = 2. The query norm is 1.",
      "Before the migration the dot product is −2, so cosine is −2/2 = −1. After migration the dot product is 2, so cosine is 2/2 = 1."
    ]
  },
  {
    id: "validation-orthogonal-result", concept: "validation", difficulty: "beginner", type: "single",
    prompt: "A document ingestion bug stores a blank article as [0, 0]. Your unit test also contains a valid document with vector [0, 4]. The query is [3, 0]. Which behavior belongs in a mathematical cosine implementation?",
    options: [
      option("both-zero", "Return zero for both documents because both dot products are zero.", "The blank input also has a zero norm, so the division for that document is undefined."),
      option("blank-fails", "Reject the blank embedding and return zero for the valid document.", "A valid orthogonal pair has a zero dot product and a nonzero denominator."),
      option("both-fail", "Reject both documents because at least one coordinate is zero.", "A vector may have zero coordinates and still have a positive norm."),
      option("normalize", "Normalize the blank vector to [1, 0] and return one for it.", "Normalization divides by the existing norm. A blank vector has norm zero and no direction to preserve.")
    ],
    answer: "blank-fails",
    explanation: [
      "For the blank input the numerator is 3 × 0 + 0 × 0 = 0 and the denominator is 3 × 0 = 0. That cosine is undefined.",
      "For the valid document the numerator is 3 × 0 + 0 × 4 = 0 and the denominator is 3 × 4 = 12. That cosine is 0."
    ]
  },
  {
    id: "metrics-strength-signal", concept: "metrics", difficulty: "beginner", type: "single",
    prompt: "A prototype uses query [1, 0] to rank candidates [1, 0] and [3, 0]. Your team specifies that for these proportional, aligned candidates, the stronger feature value should produce a larger score. Which listed similarity score has that behavior?",
    options: [
      option("cosine", "Cosine similarity.", "Both candidates point along the query's direction, so both receive 1."),
      option("normalized-dot", "Dot product after normalizing the candidates.", "Both candidates reduce to [1, 0] and both receive 1."),
      option("raw-dot", "Raw dot product.", "The unchanged query gives the candidates 1 and 3, preserving the difference in strength."),
      option("clip", "Raw dot product clamped to a maximum of 1.", "The unclamped scores differ, but clamping them both to 1 removes the desired distinction.")
    ],
    answer: "raw-dot",
    explanation: [
      "The raw scores are 1 × 1 + 0 × 0 = 1 and 1 × 3 + 0 × 0 = 3. Positive changes in an aligned candidate's length can increase its raw score.",
      "Cosine divides the raw scores by 1 × 1 and 1 × 3, respectively, which makes the two values equal."
    ]
  },
  {
    id: "diagnosis-filtered-result", concept: "diagnosis", difficulty: "beginner", type: "single",
    prompt: "An old and a new search service both include guide X among their first five scored candidates. Only the new service omits X from the results returned to this user. Which trace gives you the most direct next lead?",
    options: [
      option("vector", "Plot the angle between the query vector and the guide's vector.", "The guide was already retrieved in the new service's candidate set. The angle will not show where it was removed afterwards."),
      option("reindex", "Re-embed X and compare its new score with its current score.", "This changes a retrieval input before you know why the existing candidate disappeared."),
      option("filters", "Compare the candidate-to-response steps, including permissions, cutoffs and duplicates, for X in both runs.", "These steps determine whether an already retrieved candidate reaches the response."),
      option("more", "Increase the number of candidates retrieved before tracing the request.", "X is already in the retrieved set. Widening it leaves the removal unexplained.")
    ],
    answer: "filters",
    explanation: [
      "The earliest stage known to differ is after scoring. Compare which candidates each step receives and which IDs each step returns.",
      "If a new eligibility rule correctly removes X, the desired fix belongs upstream in the data or expectations. If a cutoff or duplicate rule removed the wrong record, test that rule directly."
    ]
  },
  {
    id: "coords-dual-permutation", concept: "coordinates", difficulty: "intermediate", type: "boolean",
    prompt: "A hand-built identification system compares query [5, 12] with candidate [0, 13]. The feature order changes from [age, size] to [size, age], so both vectors are rewritten along with every other vector. Their cosine score will remain the same.",
    options: [
      option("true", "True", "Reordering both vectors preserves which features are paired. The same terms are added in both the product and the squared magnitude sums."),
      option("false", "False", "Reordering only one vector could alter the paired products. The scenario reorders both with the same rule.")
    ],
    answer: "true",
    explanation: [
      "Before migration the numerator is 5 × 0 + 12 × 13 = 156. Afterwards the vectors are [12, 5] and [13, 0]. The numerator is 12 × 13 + 5 × 0 = 156.",
      "The coordinate squares for each vector still sum to 169, so both norms remain 13. The cosine therefore stays 156/169 = 12/13."
    ]
  },
  {
    id: "calc-signed-logging", concept: "calculation", difficulty: "intermediate", type: "number",
    prompt: "A monitoring dashboard applies a zero floor to displayed similarities. The raw query and event vectors are [1, -2, 2] and [2, 3, -6]. Compute the cosine before the floor. Round to three decimal places.",
    inputLabel: "Raw cosine similarity rounded to three decimals",
    answer: -16 / 21, tolerance: 0.0005,
    explanation: [
      "The products are 1 × 2 = 2, (−2) × 3 = −6 and 2 × (−6) = −12. The sum is 2 − 6 − 12 = −16.",
      "The query norm is √(1 + 4 + 4) = 3. The event norm is √(4 + 9 + 36) = √49 = 7. The denominator is 3 × 7 = 21.",
      "The raw cosine is −16/21 = −0.761904…, or −0.762 to three decimal places. The dashboard's clamping rule hides negative differences."
    ]
  },
  {
    id: "norm-query-only", concept: "normalization", difficulty: "intermediate", type: "multiple",
    prompt: "A recommendation service ranks a fixed set of candidate vectors using raw dot product. It replaces the query [0, 2] with its unit version [0, 1]. Candidate vectors are unchanged and can have different lengths. Choose the two effects that follow for the exact raw scores.",
    options: [
      option("halved", "Every raw dot-product score is halved.", "The second query coordinate is halved, while the first coordinate remains zero."),
      option("preserved", "The candidate order among the raw scores stays the same, including ties.", "Multiplying all raw scores by the same positive factor preserves their order."),
      option("native", "The new raw scores necessarily equal the cosine scores.", "Candidate norms still vary. Cosine would also divide by each candidate norm."),
      option("passing", "Every document that passed a fixed positive raw cutoff still passes.", "A score of 1 can become 0.5. With a cutoff such as 0.75 the decision changes.")
    ],
    answer: ["halved", "preserved"],
    explanation: [
      "Write a candidate as [x, y]. The original score is 0 × x + 2 × y = 2y. The new score is 0 × x + 1 × y = y.",
      "Each score changes by the same positive factor of 1/2. Their ordering stays the same, but the original absolute cutoff may select fewer candidates."
    ]
  },
  {
    id: "validation-default-norm", concept: "validation", difficulty: "intermediate", type: "single",
    prompt: "An ingestion lead uses this Python fallback after zero vectors cause division errors. A test passes [1, 2] and [0, 0]. What result does the function produce and why should the team reconsider the change?",
    code: [
      "from math import hypot",
      "",
      "def score(query, document):",
      "    dot = sum(x * y for x, y in zip(query, document))",
      "    query_norm = hypot(*query) or 1.0",
      "    document_norm = hypot(*document) or 1.0",
      "    return dot / (query_norm * document_norm)"
    ].join("\n"),
    options: [
      option("zero-masks", "It returns 0 and makes an invalid vector look like a valid orthogonal result.", "The fallback replaces the zero norm with 1.0, so the zero numerator becomes a legitimate-looking zero."),
      option("one-masks", "It returns 1 because the fallback changes the alignment to perfect.", "The denominator uses 1.0 for the document norm, but the dot product remains 0."),
      option("exception", "It still raises a division error.", "A numeric 0.0 is false in Python, so the or expression falls back to a nonzero number."),
      option("zero-fixes", "It returns 0 and faithfully represents the direction of the zero vector.", "A zero vector has no direction. The returned 0 has no mathematical cosine interpretation.")
    ],
    answer: "zero-masks",
    explanation: [
      "The products are 1 × 0 and 2 × 0, both 0. The query norm is √5. The document norm is initially 0, so Python uses 1.0.",
      "The function computes 0/(√5 × 1) = 0. Rejecting the zero vector explicitly preserves the difference between a bad input and a genuine zero cosine."
    ]
  },
  {
    id: "metrics-distance-cutoff", concept: "metrics", difficulty: "intermediate", type: "number",
    prompt: "The review service used to keep results with cosine similarity of 0.82 or more. The new component reports exactly 1 minus cosine similarity. What is the largest distance that should pass under the original policy?",
    inputLabel: "Maximum allowed cosine distance",
    answer: 0.18, tolerance: 0.0005,
    explanation: [
      "A similarity of 0.82 maps to a distance of 1 − 0.82 = 0.18.",
      "As similarity increases, this distance decreases. For example, a similarity of 0.90 maps to 0.10. The old minimum similarity becomes a maximum distance, including equality."
    ]
  },
  {
    id: "diagnosis-missing-chunk", concept: "diagnosis", difficulty: "intermediate", type: "single",
    prompt: "A technical policy page appears in search results, but answers to questions about its appendix consistently lack evidence. For a failing query, the retrieved text contains the page introduction and ends before any appendix sections. Which observation would best distinguish missing index coverage from weak ranking?",
    options: [
      option("prompt", "Whether a different answer prompt gives a longer response.", "A longer response gives no evidence about which passages entered the index."),
      option("high-score", "Whether the page introduction has a high cosine score.", "The returned passage's score gives no evidence that any appendix chunk exists."),
      option("chunk-catalog", "Whether any eligible indexed chunks contain the appendix text for the same policy version.", "This verifies the candidate pool before asking how the embedded query scores it."),
      option("total-count", "Whether the total document count grew with the last indexing job.", "An overall count cannot show whether the specific appendix was indexed.")
    ],
    answer: "chunk-catalog",
    explanation: [
      "Inspect the stored text and version of the policy chunks that are eligible for the query. A page can appear in search through one chunk while other parts never enter the index.",
      "If the relevant chunk exists, compare its score and position with the returned chunks. If the chunk is missing, trace text extraction and chunking."
    ]
  },
  {
    id: "coords-paired-roles", concept: "coordinates", difficulty: "advanced", type: "single",
    prompt: "A retrieval model's documentation prescribes a query encoding method for search terms and a document encoding method for passages. The two methods use different input prefixes and are trained to work together. A refactor proposes to run both inputs through the document method to make them consistent. What should the team test first?",
    options: [
      option("same-function", "Run both through the document method because identical encoding code guarantees the best relevance.", "The prescribed query path is part of the trained scoring convention. Function identity alone is not a relevance guarantee."),
      option("interchangeable", "Treat all method combinations as equivalent as long as dimensions match.", "Same-shaped values may score poorly when generated with a different input contract."),
      option("intended", "Use the prescribed query and passage methods as the baseline, then compare the refactor on labeled search examples.", "The methods are designed for different input roles in the intended scoring space. A controlled evaluation can test any deviation."),
      option("other-model", "Replace the query method with any model trained on short input and normalize both outputs.", "Input length and normalization cannot align the coordinates of an independently trained model.")
    ],
    answer: "intended",
    explanation: [
      "Many search tasks pair short requests with longer passages. A trained pair can handle their different roles and still produce compatible embeddings.",
      "Use the documented query and document paths for a baseline. Hold candidate pool and scoring fixed to measure only the encoding change."
    ]
  },
  {
    id: "calc-compression-drift", concept: "calculation", difficulty: "advanced", type: "number",
    prompt: "A vector storage experiment compares the score for an original document vector [24, 7] with the score for its approximate reconstruction [12, 9]. For query [1, 0], how much cosine similarity did the reconstruction lose?",
    inputLabel: "Original score minus reconstructed score",
    answer: 0.16, tolerance: 0.0005,
    explanation: [
      "The query has norm 1. Its dot products with the original and reconstructed vectors are 24 and 12.",
      "The original norm is √(576 + 49) = √625 = 25. The reconstructed norm is √(144 + 81) = √225 = 15.",
      "The scores are 24/(1 × 25) = 0.96 and 12/(1 × 15) = 0.8. The reduction is 0.96 − 0.8 = 0.16. Positive scaling alone could not cause this reduction. Here the coordinate ratios changed."
    ]
  },
  {
    id: "norm-negative-raw-order", concept: "normalization", difficulty: "advanced", type: "single",
    prompt: "A diagnostic query [1, 0] sees two candidates A = [-1, 2] and B = [-2, 1]. An engineer divides B by four and leaves A unchanged. Under descending scores, what changes?",
    options: [
      option("fall", "B falls farther behind A on raw inner product and remains behind on cosine.", "B's negative raw score becomes less negative after division, so it moves up."),
      option("cos-change", "B overtakes A for the cosine scores only.", "B's positive rescaling preserves its cosine. The raw score changes."),
      option("raw-change", "B overtakes A on raw inner product and remains behind A on cosine.", "B's raw score goes from −2 to −0.5, which passes A's −1. Its angle stays the same."),
      option("neither", "Both orders stay unchanged because all values are negative.", "Two negative scores can change order when one moves toward zero.")
    ],
    answer: "raw-change",
    explanation: [
      "Raw scores start at −1 for A and −2 for B. The new B is [−0.5, 0.25], with raw score −0.5. In descending order, −0.5 ranks before −1.",
      "The original candidate norms are both √5. Their cosine scores are −1/√5 and −2/√5. When B is divided by four, its norm and dot product are both divided by four, leaving its cosine unchanged."
    ]
  },
  {
    id: "validation-tiny-vector", concept: "validation", difficulty: "advanced", type: "multiple",
    prompt: "A unit-normalization job rejects [1e-200, 0.0] with the code shown. Assume Python floats use the usual 64-bit representation. Select the two correct statements about the failure and a fix for this input.",
    code: [
      "from math import sqrt",
      "",
      "def vector_length(vector):",
      "    return sqrt(sum(value * value for value in vector))"
    ].join("\n"),
    options: [
      option("underflow", "The product 1e-200 × 1e-200 rounds down to 0.0.", "The exact product is 1e-400, which is too small to represent as a nonzero Python float in this setting."),
      option("round-before", "Python rounds the input value 1e-200 to zero before entering the function.", "The input is a nonzero representable float. The loss happens when the code squares it."),
      option("hypot", "math.hypot(*vector) can compute the nonzero magnitude for this input.", "hypot computes the norm without letting this extremely small intermediate square erase the input."),
      option("add", "Add an arbitrary constant to every expected coordinate to preserve cosine direction.", "Adding a positive constant changes coordinate ratios and may completely change the original direction.")
    ],
    answer: ["underflow", "hypot"],
    explanation: [
      "1e-200 means 10 raised to the power −200. Squaring gives 10 raised to the power −400. The exact norm would take the square root back to 1e-200.",
      "In floating-point arithmetic, the intermediate product becomes zero, a loss called underflow. Taking a square root afterwards cannot recover it.",
      "math.hypot(1e-200, 0.0) produces 1e-200 for this input. Use a finite, nonzero norm check before the final division."
    ]
  },
  {
    id: "metrics-scores-are-relative", concept: "metrics", difficulty: "advanced", type: "single",
    prompt: "A policy assistant reports a top cosine of 0.83 for one user's query and 0.74 for another's. A dashboard proposes to display these as 83% and 74% probabilities that the selected policies are correct. What change is needed before reporting probabilities?",
    options: [
      option("times-100", "Multiply by 100 and round each value to a whole number.", "A percentage display changes units. It provides no evidence about how often items with those scores are relevant."),
      option("map-range", "Map [−1, 1] linearly into [0, 1] and use the converted values.", "The conversion bounds the number. It cannot establish whether a score predicts relevance."),
      option("max", "Divide by the highest score for each query so its best match gets 100%.", "Even a query with no relevant indexed result has a top score."),
      option("calibrate", "Use labeled judgments to learn and check how similarity relates to relevance in the target deployment.", "Comparing predicted probabilities with observed relevance frequencies tests whether the probability claims hold.")
    ],
    answer: "calibrate",
    explanation: [
      "Cosine is an angle-based score in the vector space. The same value can appear for a useful result and for a misleading candidate.",
      "A probability estimate needs observed relevance labels, an estimation method, and evaluation on held-out queries. Until then the dashboard can label these values as similarities."
    ]
  },
  {
    id: "diagnosis-multiple-evidence", concept: "diagnosis", difficulty: "advanced", type: "multiple",
    prompt: "A policy assistant must retrieve both an eligibility rule and an exception before it can answer a test case. The top three chunks contain the eligibility rule twice and an unrelated explanation. The exception is indexed and eligible. Select the two evaluation changes that directly expose this defect.",
    options: [
      option("all-required", "Label the required passages and check whether the first three cover both.", "This measures whether the returned evidence is sufficient to answer the question."),
      option("best", "Count the run as fully successful if its first result contains any relevant text.", "The eligibility result passes that check despite the missing exception."),
      option("unique", "Track which distinct required passages are recovered and log duplicate source chunks.", "Repeated copies of one passage should not count as recovering additional evidence."),
      option("mean-cos", "Treat an increase in the mean of the three cosine scores as recovery.", "A higher score mean can come entirely from another near-duplicate of the eligibility rule.")
    ],
    answer: ["all-required", "unique"],
    explanation: [
      "Returning any relevant result is insufficient when answering requires two pieces of evidence. Compare the actual returned passage IDs with the full required set.",
      "With one of two required passages in the top three, the retrieval covers 1/2 of the required evidence. Logging duplicates helps diagnose what filled the remaining slots."
    ]
  },
  {
    id: "coords-preprocessing-migration", concept: "coordinates", difficulty: "professional", type: "single",
    prompt: "A support search service keeps the same embedding model and vector length but changes document preprocessing. Version 1 embeds the title and the paragraph. Version 2 embeds only the paragraph. Half the documents have been refreshed. The team wants to understand a sudden regression on title-specific queries. Which investigation isolates the preprocessing effect?",
    options: [
      option("mean-scores", "Check whether the merged index has the same mean cosine as before.", "A mixed index average can hide regressions for title-specific queries or individual records."),
      option("increase-norm", "Compare vector norms and rescale the refreshed documents to the old average length.", "Cosine removes positive changes in length. Rescaling cannot restore title terms to the embedding."),
      option("paired-corpus", "Compare labeled queries against two complete snapshots made from the same corpus, each using one document preprocessing version.", "This holds document identity and query conditions fixed so differences can be attributed to the transformation."),
      option("prompt", "Change the embedding model and preprocessing together on the title-specific queries.", "Two simultaneous changes make it difficult to attribute the differences.")
    ],
    answer: "paired-corpus",
    explanation: [
      "A document's embedding depends on the input the encoder actually receives. Removing titles changes some representations even when the model and coordinates remain compatible.",
      "Record preprocessing versions, preserve a complete versioned reference set, and compare exact rankings with the same metric and queries. Check results on title-specific queries separately."
    ]
  },
  {
    id: "calc-threshold-headroom", concept: "calculation", difficulty: "professional", type: "number",
    prompt: "A production replay tests a hard cutoff of 0.75 cosine similarity. Its query is [2, 3, 6] and the highest-ranked document is [3, 6, 2]. Compute 0.75 minus the document's cosine score. Enter a positive value for a result below the cutoff and round to three decimals.",
    inputLabel: "Cutoff minus similarity, rounded to three decimals",
    answer: 3 / 196, tolerance: 0.0005,
    explanation: [
      "The products are 2 × 3 = 6, 3 × 6 = 18 and 6 × 2 = 12. Their sum is 36.",
      "The squared magnitudes are 4 + 9 + 36 = 49 and 9 + 36 + 4 = 49, so both magnitudes are 7. The cosine is 36/(7 × 7) = 36/49.",
      "The cutoff is 3/4. Use a common denominator of 196. The difference is 147/196 − 144/196 = 3/196 ≈ 0.015306, or 0.015 to three decimals. The result fails the cutoff."
    ]
  },
  {
    id: "norm-explicit-activity", concept: "normalization", difficulty: "professional", type: "single",
    prompt: "A catalog team wants a cosine retriever to remain easy to audit. Product popularity should sometimes break semantic ties. An engineer suggests multiplying each product embedding by a positive popularity factor before sending it to a true cosine index. Which design meets the objective?",
    options: [
      option("multiply", "Multiply each candidate vector by the factor; cosine will amplify more popular products.", "The factor multiplies the candidate norm and the dot product equally, so it cancels in cosine."),
      option("both", "Multiply the query and candidate by popularity factors.", "Both positive factors cancel. Each vector keeps its direction."),
      option("rank-rule", "Keep similarity and popularity as separately logged inputs to a tie-breaking rule, then test the change on labeled queries.", "A visible second rule can distinguish tied semantic scores and allows you to review the influence of popularity."),
      option("add", "Add the same popularity value to every coordinate of each product vector.", "Adding a constant changes vector directions with no explicit meaning or calibrated relationship to popularity.")
    ],
    answer: "rank-rule",
    explanation: [
      "If a candidate vector is multiplied by a positive value p, the numerator becomes p times the old dot product and its norm becomes p times the old norm. The ratio is unchanged.",
      "An explicit tie-breaking policy makes it possible to measure when popularity mattered, test its impact and adjust it independently of the embedding model."
    ]
  },
  {
    id: "validation-overflowing-dot", concept: "validation", difficulty: "professional", type: "multiple",
    prompt: "A reranking service receives query and document vectors that both equal [1e200, 1e200]. Their coordinates and both individual norms are finite under 64-bit floats. Select two correct statements about the code and a repair for this input.",
    code: [
      "from math import hypot",
      "",
      "def score(query, document):",
      "    dot = sum(x * y for x, y in zip(query, document))",
      "    return dot / (hypot(*query) * hypot(*document))"
    ].join("\n"),
    options: [
      option("num-den", "The paired products and the product of the two norms overflow to infinity.", "The exact paired products are 1e400, and each norm is about 1.414e200. The denominator product is about 2e400."),
      option("safe", "Finite individual norms ensure the division returns 1.0.", "The products are too large to represent, so the expression computes infinity divided by infinity, giving NaN."),
      option("unit", "Divide each vector by its own finite norm before computing the dot product.", "For this input the unit coordinates are about 0.7071. Their products are small enough to represent."),
      option("clamp", "Clamp the result into [−1, 1] to recover the expected similarity.", "After an indeterminate division there is no finite value to correct by ordinary rounding or clipping.")
    ],
    answer: ["num-den", "unit"],
    explanation: [
      "The mathematical cosine is 1 because both vectors point in the same direction. The raw numerator and denominator both require arithmetic at the scale of 1e400.",
      "Normalizing first yields coordinates near 1/√2 on both sides. The dot product is approximately 0.5 + 0.5 = 1. Test for finite inputs and finite, positive computed norms before applying this repair."
    ]
  },
  {
    id: "metrics-squared-or-unsquared", concept: "metrics", difficulty: "professional", type: "number",
    prompt: "A review API switches from cosine similarity to ordinary Euclidean distance on unit vectors. The existing policy accepts cosine similarity of 0.82 or greater. What maximum Euclidean distance preserves that policy? Enter the ordinary distance.",
    inputLabel: "Maximum Euclidean distance",
    answer: 0.6, tolerance: 0.0005,
    explanation: [
      "Write D for the ordinary Euclidean distance and c for cosine similarity. With both vectors unit length, D² = 2 − 2c. The left-hand side is the square of the reported distance.",
      "At the cutoff c = 0.82, calculate 2 × 0.82 = 1.64, then subtract to get D² = 2 − 1.64 = 0.36. Taking the nonnegative square root gives D = 0.6.",
      "Qualifying similarities increase as D decreases, so keep distances up to and including 0.6. A backend that reports squared distance would use 0.36 instead."
    ]
  },
  {
    id: "diagnosis-cache-version", concept: "diagnosis", difficulty: "professional", type: "multiple",
    prompt: "A policy search tool repeatedly returns an expired procedure. An offline replay against the current index gives the right top result. In production, rerunning an old query after its cache entry expires also gives the right result. Select two actions that test or prevent the most likely failure.",
    options: [
      option("bypass", "Compare the same request with and without the cache while logging the index version and document IDs.", "This directly tests whether a stale cached result explains the production and replay disagreement."),
      option("deeper", "Increase approximate search depth for every query.", "The correct result arrives when an old cache entry expires. Greater search depth does not change cached candidates."),
      option("scope", "Invalidate affected cache entries when a policy snapshot changes, or key entries by the active snapshot.", "Version-scoped results stop entries from earlier content snapshots serving newer requests."),
      option("score", "Remove hits with lower cosine scores by raising the current threshold.", "The old cached result can still be confident and stale. Score alone does not express content freshness.")
    ],
    answer: ["bypass", "scope"],
    explanation: [
      "Capture the same request's index version and returned evidence. A stale cached policy that disappears on a cache miss points to the serving path following retrieval.",
      "Keep cache keys consistent with content version and request eligibility. Include a regression case that warms the old entry, updates the policy and verifies the next response uses the intended snapshot."
    ]
  },
].map(question => ({ ...question, scenario: true }));

const design = {
  prompt: "A company is migrating internal policy search to a new embedding model while keeping search available. The old system uses exact cosine ranking and a fixed minimum similarity threshold. The new index supports both cosine and raw inner product. Draft a rollout plan that covers representation compatibility, metric selection, validation of rank quality and score thresholds, and handling of a regression.",
  criteria: [
    "Names the model and preprocessing versions for both query and corpus, then routes each query to its compatible versioned index.",
    "Chooses a metric using the model contract and explains when inner product can substitute for cosine.",
    "Uses labeled queries and an exact reference to separate representation quality from approximate index behavior.",
    "Retunes the operating threshold against relevant and irrelevant examples instead of assuming the old numerical threshold transfers.",
    "Defines what to monitor, when to stop the rollout, and how to return search traffic to the previous known-good path."
  ],
  solution: [
    "Build the new corpus index alongside the old one. Tag embeddings with their model and preprocessing versions, validate shapes and values, and pair each index with the corresponding query encoding path. Keep both paths available during the migration.",
    "Use the new model's documented scoring contract as a starting point. An inner product index reproduces cosine scores if query and corpus vectors are both unit normalized and nonzero. Document the produced score units before using a cutoff.",
    "Start with labeled queries and exact scores for both models. Compare how often relevant IDs appear among the first k results and inspect disagreements. If the new index uses an approximate search algorithm, compare its output with an exact ranking over the same new corpus and filters.",
    "Choose a threshold from labeled validation traffic, looking at the cost of missing a policy versus returning an unrelated one. Check performance on critical query groups and protect access-control filters in the test.",
    "During a staged release, monitor retrieval quality on reviewed samples alongside latency, index coverage and invalid-vector counts. If quality drops below the agreed threshold, send traffic back to the previous query model and index together."
  ]
};

export default {
  id: "cosine-similarity",
  title: "Cosine similarity in a retrieval system",
  concepts,
  questions,
  design
};
