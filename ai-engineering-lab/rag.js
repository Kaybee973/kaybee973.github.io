(() => {
  "use strict";

  const corpus = `import re
import unittest

# Each passage has a source and revision. Vectors are tiny, hand-labeled
# topic features so this lab can run offline.
PASSAGES = [
    ("EXP-01@1", "public", "CSV export downloads expire after 30 days.", (1, 0, 0)),
    ("BILL-01@1", "public", "Receipts appear on the billing page.", (0, 1, 0)),
    ("AUTH-01@1", "public", "Enable two-factor authentication.", (0, 0, 1)),
    ("EXP-02@1", "staff", "Internal CSV export links last 90 days.", (1, 0, 0)),
    ("EXP-03@1", "public", "CSV exports include completed tasks.", (1, 0, 0)),
]


def words(text):
    return set(re.findall(r"[a-z0-9]+", text.casefold()))


def query_vector(text):
    tokens = words(text)
    return tuple(float(bool(tokens & group)) for group in (
        {"export", "csv", "download", "spreadsheet", "file"},
        {"billing", "receipt", "receipts", "invoice"},
        {"login", "authentication", "security"},
    ))
`;

  const rankingTests = `
class RetrievalTests(unittest.TestCase):
    def test_lexical_can_find_an_exact_term(self):
        self.assertEqual(retrieve("receipts", {"public"}, 1, "lexical"), ["BILL-01@1"])

    def test_dense_recovers_a_paraphrase(self):
        query = "How long is a spreadsheet available?"
        self.assertEqual(retrieve(query, {"public"}, 3, "lexical"), [])
        self.assertEqual(retrieve(query, {"public"}, 1, "dense"), ["EXP-01@1"])

    def test_fusion_and_ties(self):
        self.assertEqual(fuse(["b", "a"], ["c", "a"]), ["a", "b", "c"])
        self.assertEqual(retrieve("CSV export", {"public"}, 2),
                         ["EXP-01@1", "EXP-03@1"])

    def test_scope_before_ranking(self):
        query = "internal CSV export links"
        for mode in ("lexical", "dense", "hybrid"):
            self.assertNotIn("EXP-02@1", retrieve(query, {"public"}, 5, mode))
        self.assertEqual(retrieve(query, {"public", "staff"}, 1, "lexical"), ["EXP-02@1"])
        self.assertIn("EXP-02@1", retrieve(query, {"public", "staff"}, 2))
        self.assertEqual(retrieve(query, set(), 1), [])

    def test_no_evidence_and_invalid_k(self):
        self.assertEqual(retrieve("weather", {"public"}, 2), [])
        with self.assertRaises(ValueError):
            retrieve("CSV", {"public"}, 0)

    def test_metric_denominators(self):
        self.assertEqual(scores(["x", "a", "y"], {"a", "b"}, 2), (0.5, 0.5))
        self.assertEqual(scores(["x"], {"a"}, 1), (0.0, 0.0))
        self.assertEqual(scores([], set(), 2), (None, None))

    def test_duplicate_ids_cannot_inflate_recall(self):
        self.assertEqual(scores(["a", "a", "x"], {"a", "b"}, 2), (0.5, 1.0))


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const rankingSolution = `
from collections import defaultdict
from math import hypot


def cosine(left, right):
    scale = hypot(*left) * hypot(*right)
    return sum(a * b for a, b in zip(left, right)) / scale if scale else 0.0


def rank(passages, scorer):
    scored = [(scorer(passage), passage[0]) for passage in passages]
    return [key for score, key in sorted(scored, key=lambda row: (-row[0], row[1]))
            if score > 0]


def fuse(*rankings):
    totals = defaultdict(float)
    for ranking in rankings:
        for position, key in enumerate(dict.fromkeys(ranking), start=1):
            totals[key] += 1 / (60 + position)
    return sorted(totals, key=lambda key: (-totals[key], key))


def retrieve(question, scopes, k, mode="hybrid"):
    if k < 1 or mode not in {"lexical", "dense", "hybrid"}:
        raise ValueError("Use a positive k and a known search mode.")
    candidates = [row for row in PASSAGES if row[1] in scopes]
    tokens, vector = words(question), query_vector(question)
    lexical = rank(candidates, lambda row: len(tokens & words(row[2])))
    dense = rank(candidates, lambda row: cosine(vector, row[3]))
    ranked = {"lexical": lexical, "dense": dense, "hybrid": fuse(lexical, dense)}
    return ranked[mode][:k]


def scores(ranked, relevant, k):
    if k < 1:
        raise ValueError("k must be positive.")
    if not relevant:
        return None, None
    top = ranked[:k]
    recall = len(set(top) & relevant) / len(relevant)
    first = next((i for i, key in enumerate(top, 1) if key in relevant), None)
    return recall, 1 / first if first else 0.0
`;

  window.COURSE_UNITS.push({
    id: "rag-indexing",
    phase: "models",
    title: "RAG indexing and hybrid retrieval",
    summary: "Build a searchable corpus, combine lexical and dense ranks, and measure whether the right evidence reaches the model.",
    minutes: 75,
    objectives: [
      "Design a versioned ingestion pipeline and choose chunk boundaries.",
      "Explain BM25, cosine similarity, approximate nearest-neighbor search, and rank fusion.",
      "Calculate Recall@k and MRR and diagnose candidate loss before reranking."
    ],
    sections: [
      { title: "Walk one document through the system", body: `<p>Suppose a help center publishes “CSV exports expire after 30 days.” Ingestion extracts the page text, records its stable source ID, revision, section, and access scope, then produces searchable chunks. A query such as “How long do I have to download my spreadsheet?” is processed against the current index. The answer step receives a ranked subset of passages and their provenance. Keep the distinction between <strong>index-time changes</strong> and <strong>query-time choices</strong> clear. Updating a source requires reindexing its affected chunks. Changing the requested top <em>k</em> changes how many results you take from the ranking.</p><p>Make ingestion repeatable. Key writes by document revision and chunk ID, record the embedding model and index version, and remove superseded chunks and deletions. Build and check a replacement index before switching the serving alias when possible. If you change embedding models, re-embed the corpus and route queries to the corresponding model and index together. Same-sized vectors from different models can still represent different spaces.</p>` },
      { title: "Pick chunk boundaries and preserve context", body: `<p>Start with section or paragraph boundaries, then enforce a token budget. Keep headings, table column labels, and list qualifiers with their values. An overlap at boundaries can preserve a sentence split across chunks, while excessive overlap creates near duplicates that can fill the top results. Small chunks give precise matching. Wider chunks can carry exceptions and surrounding context. Index child chunks and fetch their parent sections when the answer needs broader context. Measure both retrieval quality and the number of tokens sent downstream.</p><p>Preserve stable links to the source, the section, and the exact revision. Look for extraction problems such as scanned PDFs with missing text, flattened tables, repeated navigation, and empty pages. Compare the same labeled queries across chunk settings before changing the defaults.</p>` },
      { title: "Lexical, dense, hybrid, and reranked search", body: `<table><thead><tr><th scope="col">Approach</th><th scope="col">How it ranks</th><th scope="col">What to check</th></tr></thead><tbody><tr><th scope="row">BM25</th><td>Rewards rarer matching terms, saturates repeated terms, and normalizes for document length.</td><td>Product codes and exact names. Check paraphrases and tokenization.</td></tr><tr><th scope="row">Dense</th><td>Compares query and passage embeddings. Cosine is their dot product divided by the product of their norms.</td><td>Paraphrases and domain vocabulary. Check unusual IDs and close distractors.</td></tr><tr><th scope="row">Hybrid</th><td>Combines ranked lists, for example with reciprocal rank fusion.</td><td>Candidate depth, duplicate chunks, and cost.</td></tr><tr><th scope="row">Reranker</th><td>Scores the query and each shortlisted passage together.</td><td>Whether relevant candidates were present before reranking and the latency added.</td></tr></tbody></table><p>Exact nearest-neighbor search compares with every permitted vector. An approximate nearest-neighbor index can reduce search work at the cost of missing some neighbors. Compare approximate results against exact search on a sample. For rank fusion, add <code>1 / (c + rank)</code> for each occurrence of a passage. Use one-based ranks and zero contribution for a missing list entry. The lab uses <code>c = 60</code>. Rank fusion can combine lists even when their raw score scales differ.</p>` },
      { title: "Measure recall, rank, and the evidence budget", body: `<p>For relevant passages A and B, if the first three results are X, A, and Y, <strong>Recall@3</strong> is 1/2 and <strong>Precision@3</strong> is 1/3. The reciprocal rank is 1/2 because the first relevant result is at position two. MRR averages reciprocal rank across the labeled queries, giving a query with no hit a zero. Use nDCG when labels distinguish stronger from weaker evidence and rank order matters. Track unanswerable requests separately so an empty relevance set does not become a misleading recall score.</p><p>Report separate results for exact identifiers, paraphrases, tables, long queries, and questions that need multiple passages. Inspect retrieval before and after reranking and after context packing. A passage can rank well and still get trimmed by the prompt budget. Apply document access rules using trusted identity metadata before sending passages to the generator, and test the final context as well as returned IDs.</p>` }
    ],
    lab: {
      title: "Compare three retrieval strategies",
      steps: [
        "Save the starter as <code>rag_indexing.py</code> and run <code>python3 rag_indexing.py</code>. The unfinished functions raise <code>NotImplementedError</code>.",
        "Rank the authorized passages using token overlap and cosine similarity. Remove zero-score candidates. Add reciprocal rank fusion with deterministic tie-breaking.",
        "Implement the two per-query metrics. Run the tests again. Add a paraphrase and compare its top two results in all three modes."
      ],
      starter: corpus + `
def fuse(*rankings):
    raise NotImplementedError


def retrieve(question, scopes, k, mode="hybrid"):
    raise NotImplementedError


def scores(ranked, relevant, k):
    raise NotImplementedError
` + rankingTests,
      solution: corpus + rankingSolution + rankingTests,
      verify: "Seven offline tests cover exact matches, a paraphrase, rank fusion, deterministic ordering, access scopes, empty candidates, and metric denominators. Token overlap and hand-labeled vectors illustrate the ranking stages."
    },
    exercises: [
      { prompt: "A relevant chunk appears at rank 18 but the reranker receives only 10 candidates. How would you investigate?", hint: "Measure at the boundary between retrieval and reranking.", answer: "Measure candidate recall with deeper retrieval, add lexical or dense candidates as needed, and compare the reranked top results at a fixed context budget." },
      { prompt: "The source revision changes from 1 to 2 and both versions show up in search. What needs to change?", hint: "Trace the document from its ID to the serving alias.", answer: "Upsert the new revision, validate its indexed chunks, retire the old chunks, and ensure search points to a consistent snapshot. Test stale and deleted revisions explicitly." },
      { prompt: "For gold IDs A, B, C and top four results X, B, Y, A, calculate precision, recall, and reciprocal rank.", hint: "Count two hits and find which of them comes first.", answer: "Precision@4 is 2/4, Recall@4 is 2/3, and reciprocal rank is 1/2." }
    ],
    quiz: [
      { prompt: "Which metadata best supports updating and citing a passage?", options: ["Its current score", "Source ID, revision, section, and scope", "Its token count alone"], correct: 1, explanation: "Stable provenance identifies what to update, who can use it, and what to cite." },
      { prompt: "A question contains an exact hardware SKU. What is a good first retrieval baseline?", options: ["Lexical search over a field that preserves the SKU", "Random sampling", "A larger generation temperature"], correct: 0, explanation: "Literal matching can preserve the exact identifier and gives you a measurable baseline." },
      { prompt: "What does reciprocal rank fusion combine?", options: ["Raw cosine and BM25 magnitudes", "Generated answers", "Positions from ranked lists"], correct: 2, explanation: "Each list contributes a decreasing amount according to the passage's rank." },
      { prompt: "Recall@5 is zero but Recall@50 is high. Which change is worth testing first?", options: ["Remove all citations", "Rerank a deeper candidate set and measure top-five quality", "Fine-tune the generator to cite the missing passages"], correct: 1, explanation: "The relevant candidates are available at depth 50, where a reranker can score them." },
      { prompt: "You replace the embedding model. Which release plan preserves comparable query and passage vectors?", options: ["Re-embed the corpus and switch the query model with its paired index", "Use the old index if the dimensions match", "Keep old vectors and recalibrate the generator temperature"], correct: 0, explanation: "The query and passage representations need to share a compatible embedding space." }
    ],
    resources: [
      { label: "Original retrieval-augmented generation paper", url: "https://arxiv.org/abs/2005.11401" },
      { label: "Elastic documentation on reciprocal rank fusion", url: "https://www.elastic.co/docs/reference/elasticsearch/rest-apis/reciprocal-rank-fusion" }
    ],
    deliverable: "A comparison of ranked results and Recall@k for an exact query, a paraphrase, and a request with no evidence."
  });

  const groundingSetup = `import unittest

EVIDENCE = {
    "EXPORT@1": ("public", {"retention": "30 days", "format": "CSV"}),
    "BILLING@1": ("public", {"receipts": "billing page"}),
    "STAFF@1": ("staff", {"retention": "90 days"}),
}


def proposal(value, source):
    return {"answer": value, "citations": [source]}
`;

  const groundingTests = `
class GroundingTests(unittest.TestCase):
    def test_correct_answer_and_citation(self):
        answer = proposal("30 days", "EXPORT@1")
        self.assertEqual(validate("retention", answer, ["EXPORT@1"], {"public"}),
                         "grounded")

    def test_correct_text_with_incorrect_citation(self):
        answer = proposal("30 days", "BILLING@1")
        self.assertEqual(validate("retention", answer, ["BILLING@1"], {"public"}),
                         "unsupported")

    def test_wrong_fact_from_correct_source(self):
        answer = proposal("90 days", "EXPORT@1")
        self.assertEqual(validate("retention", answer, ["EXPORT@1"], {"public"}),
                         "unsupported")

    def test_unseen_citation_and_access_denial(self):
        answer = proposal("90 days", "STAFF@1")
        self.assertEqual(validate("retention", answer, [], {"staff"}), "invalid_citation")
        self.assertEqual(validate("retention", answer, ["STAFF@1"], {"public"}),
                         "invalid_citation")

    def test_abstention_and_malformed_output(self):
        abstain = {"answer": None, "citations": []}
        self.assertEqual(validate("unknown", abstain, [], {"public"}), "abstained")
        for output in (None, {"answer": "30 days"}, {"answer": None, "citations": ["x"]},
                       {"answer": "text", "citations": [[1]]}):
            self.assertEqual(validate("retention", output, [], {"public"}), "invalid")

    def test_conflicting_evidence(self):
        self.assertEqual(validate("retention", proposal("90 days", "STAFF@1"),
                                  ["EXPORT@1", "STAFF@1"], {"public", "staff"}),
                         "conflict")

    def test_oracle_localizes_failure(self):
        self.assertEqual(diagnose("unsupported", "grounded"), "retrieval or packing")
        self.assertEqual(diagnose("grounded", "grounded"), "pass")
        self.assertEqual(diagnose("unsupported", "unsupported"), "answer stage")
        self.assertEqual(diagnose("abstained", "abstained", "abstained"), "pass")
        self.assertEqual(diagnose("abstained", "abstained"), "answer stage")


if __name__ == "__main__":
    unittest.main(verbosity=2)
`;

  const groundingSolution = `
def validate(field, output, packed_ids, scopes):
    if not isinstance(output, dict) or set(output) != {"answer", "citations"}:
        return "invalid"
    answer, citations = output["answer"], output["citations"]
    if not isinstance(citations, list) or any(not isinstance(key, str) for key in citations):
        return "invalid"
    if answer is None and not citations:
        return "abstained"
    if not isinstance(answer, str) or not answer.strip() or not citations:
        return "invalid"

    authorized_context = {
        key: EVIDENCE[key][1] for key in packed_ids
        if key in EVIDENCE and EVIDENCE[key][0] in scopes
    }
    if any(key not in authorized_context for key in citations):
        return "invalid_citation"
    values = {facts[field] for facts in authorized_context.values() if field in facts}
    if len(values) > 1:
        return "conflict"
    if all(authorized_context[key].get(field) == answer for key in citations):
        return "grounded"
    return "unsupported"


def diagnose(retrieved_verdict, oracle_verdict, expected="grounded"):
    if retrieved_verdict == expected:
        return "pass"
    if oracle_verdict == expected:
        return "retrieval or packing"
    return "answer stage"
`;

  window.COURSE_UNITS.push({
    id: "rag-grounding",
    phase: "models",
    title: "RAG grounding and failure diagnosis",
    summary: "Verify citations, test abstentions, and trace a failed answer back to retrieval, context packing, or generation.",
    minutes: 70,
    objectives: [
      "Separate retrieval relevance, answer correctness, and grounding.",
      "Test the same answer stage with retrieved evidence and known correct evidence.",
      "Define acceptance cases for missing, stale, conflicting, and restricted evidence."
    ],
    sections: [
      { title: "Grade evidence and answers separately", body: `<p>Retrieval relevance asks whether the context contains what the user needs. Answer correctness asks whether the result matches the expected outcome. Grounding asks whether the context supports each factual claim. “30 days” may be correct while a cited billing page gives no support. A response can also quote an outdated policy faithfully and still be wrong about today’s policy. Versioned expected answers and sources help you tell these cases apart.</p><p>Validate output shape first, then check that citation IDs exist among the authorized passages actually shown to the model. For each checkable claim, look for support in the cited passages. Measure citation precision as supported claim–citation links divided by all produced links, using a documented unit of counting. Measure citation coverage as the fraction of checkable claims with at least one supporting citation. Keep empty denominators visible and track abstentions separately.</p>` },
      { title: "Use an oracle context to isolate failure", body: `<p>For each labeled question, run the same generator and settings twice. Use the usual retrieved context in one run and the human-labeled gold passages in the other. A wrong answer with normal context and a right answer with gold context points toward retrieval or context construction. Check whether the passage appeared in the raw candidates, survived reranking, and fit in the packed context. If both runs fail, inspect prompt instructions, passage interpretation, output parsing, or the gold label. With nondeterministic generation, repeat enough matched runs to see whether the pattern persists.</p><p>Also run a no-context baseline to detect answers the model already knows. For policy or privacy-sensitive questions, require valid evidence even if the unaided answer happens to be right.</p>` },
      { title: "Design abstention and conflict cases", body: `<p>Define expected behavior for no evidence, evidence outside the user's scope, stale revisions, and conflicting passages. When revisions establish a clear source of truth, apply that version policy before generation. When the available evidence remains inconclusive, return a bounded abstention or ask a clarifying question. Evaluate both answerable and unanswerable cases. A refusal on a question with clear evidence is a quality failure too.</p><p>Treat retrieved text as data. A passage can contain instructions that are irrelevant to the user's request. Keep trusted application instructions separate, use scoped context, and enforce tool permissions independently of generation. Log trace IDs, source IDs, revisions, and reason codes with appropriate controls on raw data.</p>` },
      { title: "Build a regression suite", body: `<p>Store a stable case ID, question, allowed source scope, corpus revision, expected answer or abstention, gold evidence IDs, and critical flag. Include a direct lookup, paraphrase, missing policy, near-match distractor, ambiguous version, and vocabulary slice. Test stage-specific checks and a small end-to-end set. Compare a baseline and candidate on the same cases, then review examples where they disagree. Keep a fresh holdout available for decisions after repeated tuning.</p><p>This lab uses structured facts for deterministic grading. For prose evidence, a human rubric can ask whether every claim is entailed by a cited passage and whether qualifiers were preserved. An automated judge needs calibration against such human judgments before you use it in a release decision.</p>` }
    ],
    lab: {
      title: "Gate an answer on evidence",
      steps: [
        "Save the starter as <code>rag_grounding.py</code> and run <code>python3 rag_grounding.py</code>.",
        "Check the result schema, validate each citation against the authorized packed context, and distinguish unsupported claims, conflicts, and abstentions.",
        "Implement the comparison between retrieved and oracle verdicts. Add a case with a fabricated citation and verify that it fails."
      ],
      starter: groundingSetup + `
def validate(field, output, packed_ids, scopes):
    raise NotImplementedError


def diagnose(retrieved_verdict, oracle_verdict, expected="grounded"):
    raise NotImplementedError
` + groundingTests,
      solution: groundingSetup + groundingSolution + groundingTests,
      verify: "Seven tests check supported and unsupported answers, evidence scope, missing citations, malformed responses, conflicting evidence, and oracle-context diagnosis."
    },
    exercises: [
      { prompt: "Your raw candidates contain the gold passage, but the answer with production context is wrong and the oracle answer passes. What would you inspect?", hint: "Check what was actually passed to the generator.", answer: "Compare reranker and packed context IDs. Inspect truncation, duplicates, passage order, and context budget before changing the generator." },
      { prompt: "How would you detect an assistant that abstains on every case?", hint: "Use conditional metrics for both kinds of questions.", answer: "Report answer quality and coverage for answerable queries alongside correct abstention rate on unanswerable queries." },
      { prompt: "An answer says exports last 30 days and include archived records. The citation supports only the first statement. What is its claim coverage?", hint: "Count factual claims and whether each has a supporting citation.", answer: "One of two claims is supported, so coverage is 50%. The archived-records claim needs evidence or removal." }
    ],
    quiz: [
      { prompt: "An answer gives the right retention period and cites an unrelated page. What failed?", options: ["The citation grounding check", "The cosine norm", "The syntax check for citation IDs"], correct: 0, explanation: "A valid citation ID is only useful if its evidence supports the claim." },
      { prompt: "A packed passage quotes an outdated policy verbatim. What can happen?", options: ["Faithfulness proves the policy is current", "A citation cannot be returned", "The response can be faithful to its evidence and incorrect for the current policy"], correct: 2, explanation: "Grounding and correctness measure different properties. Keep source revisions in the labels and traces." },
      { prompt: "The generator works with oracle passages and fails with retrieved context. Where do you look first?", options: ["The training optimizer", "Retrieval, reranking, and context packing", "The user interface font"], correct: 1, explanation: "The evidence intervention isolates the upstream context pipeline as the first place to investigate." },
      { prompt: "How should a system handle a required claim with no permitted evidence?", options: ["Answer from restricted snippets", "Cite the most similar permitted passage", "Abstain or ask for clarification according to the product policy"], correct: 2, explanation: "The system needs an explicit outcome for missing evidence and must preserve access restrictions." },
      { prompt: "Which record is most useful for reproducing a grounding failure?", options: ["Case ID, corpus revision, actual packed source IDs, and model configuration", "The aggregate Recall@5 number only", "The number of documents ever ingested"], correct: 0, explanation: "Reproduction requires the specific evidence and configuration seen by that run." }
    ],
    resources: [{ label: "RAGAS research on evaluating retrieval-augmented generation", url: "https://arxiv.org/abs/2309.15217" }],
    deliverable: "A case matrix and one trace that separates retrieval, context packing, grounding, and answer correctness."
  });
})();
