/* Model engineering lessons and offline Python labs. */
window.COURSE_UNITS ||= [];

window.COURSE_UNITS.push({
  "id": "model-basics",
  "phase": "models",
  "title": "How language models fit into applications",
  "summary": "Build a request, replay four response states, and decide what your application should do next.",
  "minutes": 65,
  "objectives": [
    "Explain tokens, inference, and why generated answers can vary.",
    "Separate application instructions from user data.",
    "Handle success, refusal, incomplete output, and provider errors explicitly."
  ],
  "sections": [
    {
      "title": "From input to output",
      "body": "<p>A language model takes a sequence of <strong>tokens</strong> and predicts possible next tokens. Tokens are model-specific pieces of text. A word may be one token, several tokens, or part of a token that includes surrounding whitespace. The model keeps producing tokens until it stops, hits an output limit, or the request ends for another reason. Using a trained model to generate a response is called <strong>inference</strong>.</p><p>Training adjusts the model’s parameters. Inference uses those parameters to produce output for a particular input. Adding a useful example to a prompt changes what the model sees for that request. The parameters stay fixed. This is why you can improve a response by supplying a policy excerpt without retraining anything.</p><p>The <strong>context window</strong> is a model’s token budget for information processed in one request. Allow space for the instructions, user message, any retrieved excerpts, and the response. Exact token counting depends on the model’s tokenizer and the provider’s accounting. A huge prompt costs time and can bury the evidence you wanted the model to notice.</p>"
    },
    {
      "title": "Give it a task it can complete",
      "body": "<p>Begin with a single, testable job. A help desk needs a category label so it can route a ticket. Ask for <code>billing</code>, <code>technical</code>, or <code>other</code>, and define ambiguous cases. Keep the rules in application instructions and send the ticket as a separate data field. A ticket may contain imperative language. Its words are the input to classify.</p><pre><code>Task: Route a support ticket.\nRules: Billing includes duplicate charges. Technical includes broken pages.\nOutput: Return one of billing, technical, other.\nTicket data: \"I clicked Pay twice and see two charges.\"\nExpected result: billing</code></pre><p>When results vary, record the prompt version, model version, timing, response status, and relevant output. Use permitted, redacted samples. Compare a few defined cases before and after changing one instruction.</p>"
    },
    {
      "title": "Handle every response state",
      "body": "<p>Think of the model as an external dependency. A successful response can still be wrong. A refusal means the model or provider declined the request. An incomplete result may end mid-sentence or halfway through JSON, often because an output budget was used up. A transport failure means you may have received no result. Maintain distinct branches so the application can choose a sensible next action.</p><ul><li><strong>Success:</strong> Verify the output fits the task before acting on it.</li><li><strong>Refusal:</strong> Surface a neutral message or offer human review.</li><li><strong>Incomplete:</strong> Keep the partial result out of downstream automation. Review the input and output budget.</li><li><strong>Transient unavailability:</strong> Consider only bounded retries on transient errors, with deliberate treatment of actions that change state.</li></ul><p>The lab uses a <strong>fixture</strong>, a predetermined test input or output. Fixtures make each failure path reproducible while you learn the application boundary. They let you test your response handling independently from model quality.</p>"
    },
    {
      "title": "Optional provider connection",
      "body": "<p>Once the offline version passes, install the official SDK in your local Python environment and use the provider’s quickstart to configure a key and an available model. For an OpenAI example, install the current Python SDK with <code>python -m pip install openai</code> inside the virtual environment, set <code>OPENAI_API_KEY</code> using your local secret environment, and set <code>LAB_MODEL</code> to the model ID you choose from your API project. External calls may incur usage charges.</p><pre><code>import os\nfrom openai import OpenAI\nfrom model_basics import TICKETS, build_request\n\nrequest = build_request(\"T1\", TICKETS[\"T1\"])\nclient = OpenAI(timeout=15.0, max_retries=0)\nresult = client.responses.create(\n    model=os.environ[\"LAB_MODEL\"],\n    instructions=request[\"instructions\"],\n    input=request[\"input\"],\n    max_output_tokens=256,\n)\nprint(result.status, result.output_text)</code></pre><p>Save that call as <code>provider_check.py</code> beside <code>model_basics.py</code>, then run <code>python provider_check.py</code>. The browser calls your application, and your application calls the provider. Keep the secret in the server process environment. For a production adapter, map actual provider status, refusals, and SDK exceptions to your application’s tested response states. The printed example is a first connection check.</p>"
    }
  ],
  "lab": {
    "title": "Route tickets through a fixture adapter",
    "steps": [
      "Create <code>model_basics.py</code> and copy the starter. It includes four fixed provider responses so the exercise runs with Python alone.",
      "Import <code>json</code>. Return a request ID, a routing instruction, and a JSON string containing the ticket under the key <code>ticket</code>. The ID belongs to your application and selects the fixture.",
      "Implement <code>display_reply</code>. On <code>ok</code>, return nonempty text. Create clear alternatives for incomplete output, refusals, unavailability, and unknown statuses.",
      "Run <code>python model_basics.py</code> (or <code>python3 model_basics.py</code> on systems where that is the Python command). Compare each line to the expected behavior.",
      "Add a new fixture with <code>status</code> equal to <code>ok</code> and only spaces for text. Verify that it returns your empty-answer message."
    ],
    "starter": "TICKETS = {\n    \"T1\": \"I was charged twice for the same month.\",\n    \"T2\": \"The payment page goes blank.\",\n    \"T3\": \"Question about an old invoice.\",\n    \"T4\": \"I need help accessing my billing history.\",\n}\n\nREPLIES = {\n    \"T1\": {\"status\": \"ok\", \"text\": \"billing\"},\n    \"T2\": {\"status\": \"incomplete\", \"text\": \"tech\"},\n    \"T3\": {\"status\": \"refusal\", \"text\": \"\"},\n    \"T4\": {\"status\": \"unavailable\", \"text\": \"\"},\n}\n\n\ndef build_request(ticket_id, message):\n    # TODO: return a dictionary with request_id, instructions, and input.\n    raise NotImplementedError\n\n\ndef display_reply(reply):\n    # TODO: show a nonempty answer only for a successful reply.\n    # Give the other known statuses their own readable message.\n    raise NotImplementedError\n\n\nif __name__ == \"__main__\":\n    for ticket_id, message in TICKETS.items():\n        request = build_request(ticket_id, message)\n        print(ticket_id, display_reply(REPLIES[request[\"request_id\"]]))\n",
    "solution": "import json\n\nTICKETS = {\n    \"T1\": \"I was charged twice for the same month.\",\n    \"T2\": \"The payment page goes blank.\",\n    \"T3\": \"Question about an old invoice.\",\n    \"T4\": \"I need help accessing my billing history.\",\n}\n\nREPLIES = {\n    \"T1\": {\"status\": \"ok\", \"text\": \"billing\"},\n    \"T2\": {\"status\": \"incomplete\", \"text\": \"tech\"},\n    \"T3\": {\"status\": \"refusal\", \"text\": \"\"},\n    \"T4\": {\"status\": \"unavailable\", \"text\": \"\"},\n}\n\n\ndef build_request(ticket_id, message):\n    return {\n        \"request_id\": ticket_id,\n        \"instructions\": (\n            \"Classify the supplied ticket as billing, technical, or other. \"\n            \"Return one label.\"\n        ),\n        \"input\": json.dumps({\"ticket\": message}),\n    }\n\n\ndef display_reply(reply):\n    status = reply.get(\"status\")\n    if status == \"ok\":\n        candidate = reply.get(\"text\")\n        if isinstance(candidate, str) and candidate.strip():\n            return candidate.strip()\n        return \"No answer returned.\"\n    messages = {\n        \"incomplete\": \"Answer incomplete. Review the request.\",\n        \"refusal\": \"The provider declined this request.\",\n        \"unavailable\": \"The provider is temporarily unavailable.\",\n    }\n    return messages.get(status, \"Unrecognized response status.\")\n\n\nif __name__ == \"__main__\":\n    assert json.loads(build_request(\"T1\", TICKETS[\"T1\"])[\"input\"]) == {\n        \"ticket\": TICKETS[\"T1\"],\n    }\n    assert display_reply({\"status\": \"ok\", \"text\": \" \"}) == \"No answer returned.\"\n    for ticket_id, message in TICKETS.items():\n        request = build_request(ticket_id, message)\n        print(ticket_id, display_reply(REPLIES[request[\"request_id\"]]))\n",
    "verify": "The reference solution prints T1 billing, then distinct status messages for T2, T3, and T4. Both assertions pass. T2 never prints the partial label tech as its answer."
  },
  "exercises": [
    {
      "prompt": "Your ticket system receives reports in several languages. Sketch a compact prompt that keeps the routing labels stable.",
      "hint": "Separate what the model may read from what your service expects back.",
      "answer": "Ask it to read tickets in any supported language and always emit the exact labels billing, technical, or other. Give one multilingual example and keep tests for each language."
    },
    {
      "prompt": "A response contains a partial category followed by an incomplete status. Where should you investigate first?",
      "hint": "A generated fragment and a complete response are separate conditions.",
      "answer": "Keep the prefix out of the routing service. Inspect the termination reason and token budget, then try a shorter request or an appropriate budget while preserving the case for regression tests."
    },
    {
      "prompt": "Design a log entry that can help diagnose failures without storing private ticket content.",
      "hint": "You need enough detail to join a request with its result.",
      "answer": "Record a generated request ID, prompt version, model identifier, outcome status, input and output token counts when available, and elapsed time. Use redacted examples only when needed."
    }
  ],
  "quiz": [
    {
      "prompt": "What changes when you add an example to a prompt?",
      "options": [
        "The model’s trained parameters",
        "The context the model sees for the request",
        "The tokenizer vocabulary"
      ],
      "correct": 1,
      "explanation": "The example changes the prompt context used during inference. Model parameters and the tokenizer stay fixed."
    },
    {
      "prompt": "Why should a model’s token limit be considered before adding lengthy background?",
      "options": [
        "The model only reads the last word",
        "Every word always equals one token",
        "Instructions, data, and generation need room in the context budget"
      ],
      "correct": 2,
      "explanation": "Oversized context may exceed limits, increase cost and latency, or make important evidence harder to use."
    },
    {
      "prompt": "What should a downstream classifier do with an incomplete reply?",
      "options": [
        "Treat it as incomplete and keep partial text out of automation",
        "Route automatically based on the first two letters",
        "Try endlessly until a label appears"
      ],
      "correct": 0,
      "explanation": "An incomplete output is a failure state for automated routing. Handle it explicitly, and make any retries bounded."
    },
    {
      "prompt": "Where should an API key live for a browser-based application?",
      "options": [
        "In the user-facing HTML",
        "In a public JavaScript configuration file",
        "In the server process’s secret environment"
      ],
      "correct": 2,
      "explanation": "The browser receives application responses. The server keeps credentials private and uses them in its provider requests."
    }
  ],
  "resources": [
    {
      "label": "OpenAI text generation guide",
      "url": "https://developers.openai.com/api/docs/guides/text"
    },
    {
      "label": "OpenAI token counting guidance",
      "url": "https://developers.openai.com/api/docs/guides/token-counting"
    },
    {
      "label": "OpenAI developer quickstart",
      "url": "https://developers.openai.com/api/docs/quickstart"
    }
  ],
  "deliverable": "A runnable model_basics.py, terminal output for all four states, and a short explanation of one additional test case."
});

window.COURSE_UNITS.push({
  "id": "structured-outputs",
  "phase": "models",
  "title": "Structured outputs and validation",
  "summary": "Give generated data a contract, check the response, and verify claims against the original input.",
  "minutes": 70,
  "objectives": [
    "Distinguish JSON syntax, a schema, and application rules.",
    "Explain when a constrained generation setting helps.",
    "Write a deterministic validator with useful failure codes."
  ],
  "sections": [
    {
      "title": "Give the application a contract",
      "body": "<p>Free-form prose is useful for a reader. Code needs predictable fields. A structured response is data the application and model agree to exchange. For ticket routing, require a <code>category</code> from a short list and one exact <code>evidence</code> quote from the ticket. Your downstream code can then review both fields before routing.</p><p><strong>JSON</strong> is a text encoding for objects, arrays, strings, numbers, booleans, and null. <strong>JSON Schema</strong> can define which of those structures is acceptable. An object can be valid JSON and still violate your schema. The schema below declares two required fields and rejects extra ones.</p><pre><code>{\n  \"type\": \"object\",\n  \"required\": [\"category\", \"evidence\"],\n  \"additionalProperties\": false,\n  \"properties\": {\n    \"category\": {\"enum\": [\"billing\", \"technical\", \"other\"]},\n    \"evidence\": {\"type\": \"string\"}\n  }\n}</code></pre><p>A schema-supported provider feature can constrain outputs on compatible models. Check which schema keywords are supported and handle provider refusals, errors, and incomplete results before validating any output you receive.</p>"
    },
    {
      "title": "Validate in stages",
      "body": "<ol><li><strong>Decode.</strong> Parse the response as JSON. Malformed text should fail here. For this lab, reject duplicate object keys as ambiguous. Python’s default decoder would ordinarily use the last value for a duplicate key.</li><li><strong>Check shape.</strong> Confirm the parsed value is an object, the fields match the contract, and each value has the right type. An array and an object are both legal JSON.</li><li><strong>Check meaning.</strong> Apply rules that need application context. The lab checks whether the quoted evidence appears verbatim in the actual ticket.</li><li><strong>Choose an outcome.</strong> Return a machine-readable reason on rejection. Use that reason to decide whether to request a correction, use a safe default, or ask a human.</li></ol><p>Even a valid evidence quote might point to the wrong category. You need an evaluation set and business review to test whether the model links evidence and labels correctly.</p>"
    },
    {
      "title": "Work through three cases",
      "body": "<p>For the ticket <em>I was charged twice, and the invoice was missing.</em>, the response <code>{\"category\":\"billing\",\"evidence\":\"charged twice\"}</code> passes all three checks. A response that returns a category of <code>sales</code> fails the allowed-values check. A response with an allowed category and the quote <code>someone refunded me</code> passes shape checks and fails the evidence check.</p><p>A list of results for many requests can count which stage fails most. A burst of malformed responses suggests examining provider statuses, generation settings, or changes in the adapter. A high rate of invented quotes suggests examining how the ticket is supplied and how the evidence rule is described.</p>"
    },
    {
      "title": "Keep validation on the application side",
      "body": "<p>Put the approved categories and validation rules in code under version control. Treat model output as a proposal. Business decisions such as which employee can see a ticket still require authorization based on the authenticated user. The model may advise how to route a ticket. Your code carries out the decision.</p><p>When a schema changes, add tests for the old and new interface, identify which callers consume it, and deploy compatible changes in order. For example, adding a required field creates work for every client or fixture that produces the object. A versioned schema and small fixture set make that change obvious.</p>"
    }
  ],
  "lab": {
    "title": "Validate a ticket classifier’s output",
    "steps": [
      "Save the starter as <code>structured_outputs.py</code>. Read the eight examples and identify which check should fail first.",
      "Implement <code>unique_object</code>. The object hook receives key/value pairs in order. Raise <code>ValueError</code> immediately when the same key appears twice.",
      "Decode with <code>json.loads(raw, object_pairs_hook=unique_object)</code> and catch <code>ValueError</code>. Check that the object contains exactly <code>category</code> and <code>evidence</code>. Guard the category type before checking membership.",
      "Check that the quote is a nonempty string and occurs verbatim in <code>ticket</code>. Return the accepted data only when all checks pass.",
      "Run <code>python structured_outputs.py</code>. Add independently invalid cases for an extra field, a list category, and a whitespace-only quote."
    ],
    "starter": "import json\n\nCATEGORIES = {\"billing\", \"technical\", \"other\"}\nTICKET = \"I was charged twice, and the invoice was missing.\"\nCASES = [\n    ('{\"category\":\"billing\",\"evidence\":\"charged twice\"}', \"accepted\"),\n    ('{\"category\":\"billing\",\"evidence\":\"someone refunded me\"}', \"evidence_not_found\"),\n    ('{\"category\":\"sales\",\"evidence\":\"charged twice\"}', \"invalid_category\"),\n    ('{\"category\":\"billing\"}', \"wrong_fields\"),\n    ('{\"category\":\"billing\",\"evidence\":17}', \"invalid_evidence\"),\n    ('[\"billing\",\"charged twice\"]', \"wrong_shape\"),\n    ('{\"category\":\"other\",\"category\":\"billing\",\"evidence\":\"charged twice\"}', \"invalid_json\"),\n    ('{\"category\":\"billing\",', \"invalid_json\"),\n]\n\n\ndef unique_object(pairs):\n    # TODO: return a dictionary and raise ValueError for a repeat key.\n    raise NotImplementedError\n\n\ndef validate_reply(raw, ticket):\n    # TODO: return (\"accepted\", parsed_dict) on success.\n    # For any rejection, return (the reason code, None).\n    raise NotImplementedError\n\n\nif __name__ == \"__main__\":\n    for raw, expected in CASES:\n        reason, data = validate_reply(raw, TICKET)\n        assert reason == expected, (raw, reason, expected)\n        assert (data is not None) == (expected == \"accepted\")\n        print(reason)\n",
    "solution": "import json\n\nCATEGORIES = {\"billing\", \"technical\", \"other\"}\nTICKET = \"I was charged twice, and the invoice was missing.\"\nCASES = [\n    ('{\"category\":\"billing\",\"evidence\":\"charged twice\"}', \"accepted\"),\n    ('{\"category\":\"billing\",\"evidence\":\"someone refunded me\"}', \"evidence_not_found\"),\n    ('{\"category\":\"sales\",\"evidence\":\"charged twice\"}', \"invalid_category\"),\n    ('{\"category\":\"billing\"}', \"wrong_fields\"),\n    ('{\"category\":\"billing\",\"evidence\":17}', \"invalid_evidence\"),\n    ('[\"billing\",\"charged twice\"]', \"wrong_shape\"),\n    ('{\"category\":\"other\",\"category\":\"billing\",\"evidence\":\"charged twice\"}', \"invalid_json\"),\n    ('{\"category\":\"billing\",', \"invalid_json\"),\n]\n\n\ndef unique_object(pairs):\n    result = {}\n    for key, value in pairs:\n        if key in result:\n            raise ValueError(f\"duplicate key: {key}\")\n        result[key] = value\n    return result\n\n\ndef validate_reply(raw, ticket):\n    try:\n        data = json.loads(raw, object_pairs_hook=unique_object)\n    except ValueError:\n        return \"invalid_json\", None\n    if not isinstance(data, dict):\n        return \"wrong_shape\", None\n    if set(data) != {\"category\", \"evidence\"}:\n        return \"wrong_fields\", None\n\n    category = data[\"category\"]\n    evidence = data[\"evidence\"]\n    if not isinstance(category, str) or category not in CATEGORIES:\n        return \"invalid_category\", None\n    if not isinstance(evidence, str) or not evidence.strip():\n        return \"invalid_evidence\", None\n    if evidence not in ticket:\n        return \"evidence_not_found\", None\n    return \"accepted\", data\n\n\nif __name__ == \"__main__\":\n    for raw, expected in CASES:\n        reason, data = validate_reply(raw, TICKET)\n        assert reason == expected, (raw, reason, expected)\n        assert (data is not None) == (expected == \"accepted\")\n        print(reason)\n",
    "verify": "All eight assertions pass. The output starts accepted, evidence_not_found, invalid_category, wrong_fields, invalid_evidence, wrong_shape, then invalid_json twice."
  },
  "exercises": [
    {
      "prompt": "Add a reason code for a reply that exceeds 2,000 characters. Decide where the check belongs.",
      "hint": "Think about the resources used by the parser.",
      "answer": "Check len(raw) before decoding and return a reason like output_too_long. In a server, enforce request or response size limits at the receiving boundary too."
    },
    {
      "prompt": "A valid evidence quote contains a broken page description, but the category is billing. How should your team improve?",
      "hint": "One check proves the quote exists. A separate question is whether the category is right.",
      "answer": "Add the labeled example to the evaluation dataset. Improve the routing prompt or policy definitions and compare the corrected configuration on both this case and a holdout set."
    },
    {
      "prompt": "Make the response accept one or two evidence quotes. Write the new field rules before editing code.",
      "hint": "Consider empty lists, nonstring values, and quotes not found in the ticket.",
      "answer": "Require evidence to be a list of length one or two. Require every item to be a nonempty string and an exact substring of the ticket. Decide explicitly whether duplicates are allowed."
    }
  ],
  "quiz": [
    {
      "prompt": "Which response is valid JSON but has the wrong root shape for this classifier?",
      "options": [
        "{\"category\":\"billing\",",
        "[\"billing\",\"charged twice\"]",
        "A billing ticket."
      ],
      "correct": 1,
      "explanation": "The array parses as valid JSON. The classifier’s contract requires an object."
    },
    {
      "prompt": "Where does the check that an evidence quote exists in the original ticket belong?",
      "options": [
        "In application validation",
        "Only in the JSON decoder",
        "In an API key setting"
      ],
      "correct": 0,
      "explanation": "The rule depends on the actual ticket text, which the decoder and static shape checks do not know."
    },
    {
      "prompt": "What should happen when the provider returns a refusal?",
      "options": [
        "Accept it as the predicted category",
        "Try to force it into the response schema",
        "Handle the refusal before attempting to consume an output object"
      ],
      "correct": 2,
      "explanation": "The refusal is a provider outcome. It needs an explicit branch before JSON decoding and schema validation."
    },
    {
      "prompt": "Why use a fixed reason code when rejecting a response?",
      "options": [
        "So the application can select a fallback and measure how often the failure occurs",
        "So invalid output looks valid to other services",
        "So you can remove tests for rejection paths"
      ],
      "correct": 0,
      "explanation": "Stable reason codes let applications and tests branch without parsing human-oriented messages."
    }
  ],
  "resources": [
    {
      "label": "OpenAI structured outputs guide",
      "url": "https://developers.openai.com/api/docs/guides/structured-outputs"
    },
    {
      "label": "Python 3.11 JSON decoder",
      "url": "https://docs.python.org/3.11/library/json.html"
    },
    {
      "label": "JSON Schema object reference",
      "url": "https://json-schema.org/understanding-json-schema/reference/object"
    }
  ],
  "deliverable": "A validator passing the eight provided checks and three new tests, with a short note explaining the difference between shape and meaning."
});

window.COURSE_UNITS.push({
  "id": "retrieval",
  "phase": "models",
  "title": "Retrieval-augmented generation (RAG)",
  "summary": "Trace a RAG answer from document indexing to citations. Compare search methods and diagnose retrieval and grounding failures.",
  "minutes": 95,
  "objectives": [
    "Explain what RAG does at indexing time and at question time.",
    "Build and test a deterministic keyword retrieval baseline.",
    "Compare keyword search, embedding search, hybrid search, and reranking.",
    "Measure retrieval quality and check answer grounding separately."
  ],
  "sections": [
    {
      "title": "Give the system material to look up",
      "body": "<p>Imagine a support assistant needs this week’s pricing policy. Its model may produce a fluent answer from memory. Your application can retrieve a fresh policy excerpt and ask the model to answer from that evidence. The general pattern is <strong>retrieval-augmented generation</strong>, often abbreviated RAG.</p><ol><li><strong>Ingest.</strong> Collect documents you have permission to use. Record a source ID, version, and location.</li><li><strong>Chunk and index.</strong> Split long texts into passages that can stand on their own. Store those passages in a form you can search.</li><li><strong>Retrieve and rank.</strong> Find relevant passages for the current question. Keep their IDs and scores.</li><li><strong>Answer and cite.</strong> Send the relevant passages to the answer step. Report their IDs and abstain when they lack the answer.</li></ol><p>In a real service, access restrictions also apply to the search index. Filter results using the signed-in user’s permitted document scope before passing excerpts to a model. A model prompt is insufficient as an access filter.</p>"
    },
    {
      "title": "Build a baseline you can inspect",
      "body": "<p>In the lab, each short guide is one chunk. Lowercase the words and drop common terms such as <em>the</em> and <em>where</em>. The score is the number of distinct search terms shared by the query and a passage. A question containing <code>reset password</code> shares both terms with the login help page. Using distinct terms prevents the repeated word <em>password</em> from inflating the score.</p><pre><code>query terms      = {reset, password}\nsupport passage  = {reset, password, email, login}\noverlap          = {reset, password}\nscore            = 2</code></pre><p>Break score ties by source ID for a repeatable ranking. For this exercise, the answer step abstains when two top scores tie. This conservative rule is simple to test. Production systems can use tuned thresholds or other evidence checks.</p>"
    },
    {
      "title": "Compare words and meaning",
      "body": "<p>A lexical search works well for exact account IDs, product names, or quoted phrases. It may miss a paraphrase such as <em>forgot my credentials</em> when the source says <em>reset your password</em>. An <strong>embedding</strong> represents a piece of text with numbers. You can compare a query’s embedding with passage embeddings to rank passages whose meanings may be related.</p><p>Compare lexical search and embedding search on the same set of representative questions before choosing between them. A hybrid approach can retain exact identifiers and recover paraphrases. Embeddings add indexing and lookup work, and a high similarity score still needs to be checked against the question and source text.</p><p>Experiment with chunk size. A paragraph is often a starting point. A chunk with only half of a rule may miss a condition from the next paragraph. A huge chunk may mix several policies. Keep headings or source metadata with each chunk, add overlap only when it helps verified cases, and reindex when source content changes.</p>"
    },
    {
      "title": "Index, retrieve, rerank, and answer",
      "body": "<p>At indexing time, a team splits the support guide into passages with source IDs, headings, and versions, then indexes their text or embeds and stores their vectors. At question time, it searches the current index, chooses evidence within the context budget, and supplies it to the model along with the question. RAG can reflect a changed policy after the affected passages are updated in the index. Fine-tuning adapts model weights and can help with behavior or format.</p><p>BM25 is a common lexical ranking method. Dense retrieval ranks passages by similarity between query and passage embeddings. A hybrid system can merge both result lists with <strong>reciprocal rank fusion</strong>, which combines rank positions across lists. A <strong>reranker</strong> then scores a smaller candidate set using the question and each passage together. It can promote a relevant candidate that was ranked too low. A passage missing from the candidates requires a retrieval change. Measure the extra latency against the gain in relevant evidence.</p><p>For “How long are CSV exports available?”, the index should supply the Reports passage and its ID, <code>DATA-01</code>. The model can answer “30 days” with that citation. If search returns billing receipts, investigate retrieval. If the Reports passage reaches the model and it answers “90 days”, investigate the answer step. If the question asks which personal fields a CSV contains, the passage gives too little evidence and the answer step should say so.</p>"
    },
    {
      "title": "Ground answers and evaluate citations",
      "body": "<p>A grounded answer makes claims supported by the supplied source. A citation needs to identify the passage that supports the claim. A citation ID appearing in the context is a useful structural check. Reading the passage is how you verify the claim itself. When evidence is missing or contradictory, design an explicit insufficient-evidence outcome.</p><p>Use a question with known relevant chunks to evaluate retrieval. If the top three results contain two relevant chunks, <strong>precision at 3</strong> is 2 &divide; 3. If there were four relevant chunks overall, <strong>recall at 3</strong> is 2 &divide; 4. Track questions with no relevant source separately as abstention cases. You can have high retrieval recall and still give a bad answer if the generation step misunderstands the evidence.</p><p>The lab quotes a passage verbatim with its ID. It is an offline stand-in for the answer step. Once ranking works, you can optionally send the same evidence to a model and validate its answer and source IDs on the same cases.</p>"
    }
  ],
  "lab": {
    "title": "Build a searchable support library",
    "steps": [
      "Create <code>retrieval.py</code> and paste the starter. Each item has a stable ID and text.",
      "Implement <code>tokens</code> using <code>casefold</code>, <code>re.findall</code>, and set subtraction to remove stop words.",
      "For each source, compute the size of the intersection between the query terms and source terms. Keep positive scores and sort by score descending, then source ID ascending.",
      "Implement <code>answer</code> to return text plus a citation when one passage ranks first. If no passage matches or the best score ties, return <code>NO_ANSWER</code> and an empty list.",
      "Run <code>python retrieval.py</code>. Update a source or add one synonym case, then document whether its ranking changed.",
      "Inspect the top two hits from <code>rank(\"reports page\", DOCS)[:2]</code>. For this test, label <code>DATA-01</code> as the only relevant passage. Calculate precision and recall for the first one and two hits.",
      "Use <code>DATA-01</code> as the evidence for two questions. Answer how long an export is available and cite the source. For a question about which personal fields it contains, write the insufficient-evidence response you would expect from the answer step."
    ],
    "starter": "import re\n\nDOCS = [\n    {\"id\": \"BILL-01\", \"text\": \"Download receipts from Billing History. Select a payment to save a PDF receipt.\"},\n    {\"id\": \"HELP-01\", \"text\": \"Reset your password from the sign-in page. Use the reset password email to choose a new password.\"},\n    {\"id\": \"DATA-01\", \"text\": \"Export activity reports as CSV from the Reports page. Downloads are available for 30 days.\"},\n    {\"id\": \"PLAN-01\", \"text\": \"Change your plan from Billing Settings. A plan downgrade takes effect on your next renewal date.\"},\n]\nSTOP = {\"a\", \"an\", \"and\", \"as\", \"can\", \"do\", \"for\", \"from\", \"how\", \"i\", \"my\", \"the\", \"to\", \"where\", \"your\"}\nNO_ANSWER = \"I don’t have enough matching evidence.\"\n\n\ndef tokens(text):\n    # TODO: return a set of lowercase word tokens, excluding STOP.\n    raise NotImplementedError\n\n\ndef rank(query, documents):\n    # TODO: return positive (score, doc) pairs, sorted by descending\n    # score and then ascending doc ID.\n    raise NotImplementedError\n\n\ndef answer(query, documents):\n    # TODO: abstain when nothing matches or the top two scores tie.\n    # Otherwise return (source text, list containing its document ID).\n    raise NotImplementedError\n\n\nif __name__ == \"__main__\":\n    assert answer(\"reset password\", DOCS)[1] == [\"HELP-01\"]\n    assert answer(\"download receipts\", DOCS)[1] == [\"BILL-01\"]\n    assert answer(\"CSV reports\", DOCS)[1] == [\"DATA-01\"]\n    assert answer(\"pause my membership\", DOCS) == (NO_ANSWER, [])\n    assert answer(\"page\", DOCS) == (NO_ANSWER, [])\n    for question in [\"reset password\", \"pause my membership\"]:\n        print(question, \"->\", answer(question, DOCS))\n",
    "solution": "import re\n\nDOCS = [\n    {\"id\": \"BILL-01\", \"text\": \"Download receipts from Billing History. Select a payment to save a PDF receipt.\"},\n    {\"id\": \"HELP-01\", \"text\": \"Reset your password from the sign-in page. Use the reset password email to choose a new password.\"},\n    {\"id\": \"DATA-01\", \"text\": \"Export activity reports as CSV from the Reports page. Downloads are available for 30 days.\"},\n    {\"id\": \"PLAN-01\", \"text\": \"Change your plan from Billing Settings. A plan downgrade takes effect on your next renewal date.\"},\n]\nSTOP = {\"a\", \"an\", \"and\", \"as\", \"can\", \"do\", \"for\", \"from\", \"how\", \"i\", \"my\", \"the\", \"to\", \"where\", \"your\"}\nNO_ANSWER = \"I don’t have enough matching evidence.\"\n\n\ndef tokens(text):\n    return set(re.findall(r\"\\w+\", text.casefold())) - STOP\n\n\ndef rank(query, documents):\n    query_terms = tokens(query)\n    matches = []\n    for doc in documents:\n        score = len(query_terms & tokens(doc[\"text\"]))\n        if score > 0:\n            matches.append((score, doc))\n    return sorted(matches, key=lambda hit: (-hit[0], hit[1][\"id\"]))\n\n\ndef answer(query, documents):\n    matches = rank(query, documents)\n    if not matches or (len(matches) > 1 and matches[0][0] == matches[1][0]):\n        return NO_ANSWER, []\n    _, best_doc = matches[0]\n    return best_doc[\"text\"], [best_doc[\"id\"]]\n\n\nif __name__ == \"__main__\":\n    assert answer(\"reset password\", DOCS)[1] == [\"HELP-01\"]\n    assert answer(\"download receipts\", DOCS)[1] == [\"BILL-01\"]\n    assert answer(\"CSV reports\", DOCS)[1] == [\"DATA-01\"]\n    assert answer(\"pause my membership\", DOCS) == (NO_ANSWER, [])\n    assert answer(\"page\", DOCS) == (NO_ANSWER, [])\n    for question in [\"reset password\", \"pause my membership\"]:\n        print(question, \"->\", answer(question, DOCS))\n",
    "verify": "All five assertions pass. The password question quotes and cites HELP-01. The membership question abstains. For reports page, DATA-01 comes before HELP-01. Precision drops from 1 at the first hit to 0.5 at two hits. Recall stays at 1. DATA-01 supports 30 days and leaves the personal fields unspecified."
  },
  "exercises": [
    {
      "prompt": "The query “forgot my credentials” misses HELP-01. Improve the lexical baseline in one small change.",
      "hint": "A small domain synonym list can help you test this before using embeddings.",
      "answer": "Normalize a known phrase such as forgot credentials to include password and reset. Measure this case plus existing questions before and after, because broad synonyms may introduce irrelevant matches."
    },
    {
      "prompt": "The retriever finds a passage about exporting data. The final answer cites the passage but invents a retention policy. Which part failed?",
      "hint": "The source can be relevant and still fail to support a specific claim.",
      "answer": "Inspect which excerpts reached the model. If the relevant passage arrived and lacks the retention claim, the answer is ungrounded. Add an entailment or human-review check and an expected abstention case for retention questions."
    },
    {
      "prompt": "A question has three relevant passages. The first five results include two of them. Calculate precision and recall at 5.",
      "hint": "Use the number returned for precision and the number relevant overall for recall.",
      "answer": "Precision at 5 is 2/5 = 0.40. Recall at 5 is 2/3 ≈ 0.67."
    },
    {
      "prompt": "A search for plan change finds four copies of an old policy. The current policy is absent from the first 20 candidates. Would reranking the 20 candidates solve this? What would you inspect first?",
      "hint": "Find out whether the current policy was indexed and eligible for retrieval.",
      "answer": "Inspect indexing freshness, version metadata, permissions, and filters. Reranking can change the order of the 20 candidates. Getting the current policy into that set is a retrieval problem."
    }
  ],
  "quiz": [
    {
      "prompt": "A support assistant finds a passage explaining how to reset a password. The model must answer the user and cite that passage. What should the retriever pass to the answer step?",
      "options": [
        "Relevant chunks and their source IDs",
        "The final answer with no evidence",
        "Model weights"
      ],
      "correct": 0,
      "explanation": "Search ranks indexed passages. The answer step uses their content and identifiers."
    },
    {
      "prompt": "The guide says “reset your password,” but users often search for “forgot my credentials.” Which experiment could recover this passage?",
      "options": [
        "Restrict exact matching to invoice IDs",
        "Use embeddings to compare the query’s meaning with passage meanings",
        "Remove the guide from the index and rerank the remaining passages"
      ],
      "correct": 1,
      "explanation": "Embeddings can surface semantically related passages even where wording overlaps little."
    },
    {
      "prompt": "You test the lab with one query that returns no hits and another whose two best hits tie. What should the answer function do under the lab’s policy?",
      "options": [
        "Whenever two passages have the same source ID",
        "Only if the question contains punctuation",
        "When no source matches or the highest scores tie"
      ],
      "correct": 2,
      "explanation": "No match or an ambiguous top match is insufficient evidence for this example."
    },
    {
      "prompt": "Your model cites the correct billing guide but says a downgrade takes effect immediately. The guide says it takes effect at renewal. How should the answer be graded?",
      "options": [
        "Pass because the cited guide is about downgrades",
        "Fail because the cited passage contradicts the answer’s timing claim",
        "Pass if the guide had a positive similarity score"
      ],
      "correct": 1,
      "explanation": "A relevant source can be misquoted or misinterpreted. Check the specific claims against the passage."
    }
  ],
  "resources": [
    {
      "label": "OpenAI retrieval guide",
      "url": "https://developers.openai.com/api/docs/guides/retrieval"
    },
    {
      "label": "OpenAI embeddings guide",
      "url": "https://developers.openai.com/api/docs/guides/embeddings"
    },
    {
      "label": "Stanford information retrieval textbook on ranked evaluation",
      "url": "https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html"
    },
    {
      "label": "Original RAG paper",
      "url": "https://arxiv.org/abs/2005.11401"
    },
    {
      "label": "OpenSearch guide to reciprocal rank fusion",
      "url": "https://docs.opensearch.org/latest/vector-search/ai-search/hybrid-search/rrf/"
    },
    {
      "label": "RAGAS paper on evaluating RAG systems",
      "url": "https://arxiv.org/abs/2309.15217"
    }
  ],
  "deliverable": "A local retrieval script with stable citations, one added test query, top-k precision and recall calculations, and one grounded answer plus one abstention."
});

window.COURSE_UNITS.push({
  "id": "evaluation",
  "phase": "models",
  "title": "Evaluate and compare model behavior",
  "summary": "Measure quality, failures, latency, and cost on a fixed dataset and use the results to review a release.",
  "minutes": 80,
  "objectives": [
    "Design small datasets with expected outcomes and meaningful slices.",
    "Calculate score, regression, cost, and tail latency from per-case results.",
    "Use critical failures to make a release decision even when the average improves."
  ],
  "sections": [
    {
      "title": "Write down what good means",
      "body": "<p>An <strong>evaluation</strong> runs examples of the task and compares the system’s output against defined expectations. Use a dataset with a stable case ID, input, expected behavior, and tags that capture what the example represents. For ticket classification, an expected result can be an exact label. For an information question, it might require a correct claim, a supporting citation, or an explicit abstention when evidence is missing.</p><p>Start with normal cases, edge cases, and critical failures. Useful categories include ambiguous requests, uncommon languages, missing evidence, invalid output shape, and timeouts. Choose cases from likely usage or documented synthetic scenarios. Record what you expect before examining the candidate result.</p><p>Use a development set while editing the prompt and keep a separate holdout set for a less biased release estimate. A dataset sampled from past production traffic needs appropriate permission, privacy controls, and redaction. Track the dataset and prompt versions to make comparisons reproducible.</p>"
    },
    {
      "title": "Measure specific behavior",
      "body": "<p>For a fixed category task, exact match is a clear grader. For open-ended text, use a rubric with observable criteria, such as correct policy, no unsupported claims, and citation that identifies the policy version. Human review matters for nuanced cases. A model-based grader may help scale a rubric after you compare its judgments with human labels.</p><p>Compute the <strong>pass rate</strong> by dividing passed cases by total cases. Also group failures by slice. For example, overall performance can improve while accuracy on multilingual tickets falls. Show the failing case IDs alongside the headline figure so a teammate can reproduce the problem.</p><p>A <strong>regression</strong> is a case that passed in the compared baseline and fails in the candidate. A critical failure is any failed case designated critical, including inherited failures. The two sets overlap and answer different questions. The lab reports both.</p>"
    },
    {
      "title": "Track latency and cost next to quality",
      "body": "<p>Use a monotonic timer around the step you want to measure. Decide whether the metric measures the model call alone or the entire user request including retrieval and validation. Report that scope with the numbers. Higher-percentile measures help capture slow responses that an average can hide. The lab’s nearest-rank p95 sorts samples and selects the observation at rank <code>ceil(0.95 × n)</code>. With just six cases, that is the maximum, so the result is illustrative.</p><p>To estimate per-request cost for a provider that bills by token, multiply respective input and output usage by their prices per token, then add any relevant tool or service costs. The lab uses fixed usage and example prices for predictable arithmetic. Real deployments may have different prices, caching, and extra categories. Verify rates against your provider before budgeting.</p>"
    },
    {
      "title": "Walk through a release review",
      "body": "<p>Evaluate both versions against the same case IDs. The baseline passes four of six cases. The candidate passes five of six and improves p95 latency from 180 ms to 160 ms. The improvement hides one critical regression. The candidate routes an ambiguous ticket as billing when the expected outcome is to abstain.</p><p>Agree on the release rules before running the evaluation. For this lab, any critical failure means hold the release. The aggregate result still helps you understand what improved. Investigate the changed case and rerun both versions after a fix. Repeated live-model trials may be needed for variable outputs. This lab uses recorded values to isolate evaluation logic.</p>"
    }
  ],
  "lab": {
    "title": "Compare two ticket routing versions",
    "steps": [
      "Save the starter as <code>evaluation.py</code>. Read each <code>CASES</code> row and locate its predictions in both dictionaries.",
      "In <code>evaluate</code>, check prediction IDs. Compare each outcome to its expected result, count misses by slice, and save a pass/fail result by ID.",
      "Compute pass rate, the nearest-rank p95, and estimated request costs using the provided example prices. The total cost is the sum across the six requests.",
      "Compare per-case verdicts for the baseline and candidate, and separately list critical candidate failures. Mark the candidate Hold if any critical case fails.",
      "Run <code>python evaluation.py</code>. Review the summary and decide whether you would release the candidate. Change its ambiguous outcome to <code>abstain</code>, update the expected checks, and rerun."
    ],
    "starter": "import math\nfrom collections import Counter\n\n# Each case has a stable ID, expected outcome, slice, and critical flag.\nCASES = [\n    (\"duplicate\", \"billing\", \"ordinary\", False),\n    (\"blank-page\", \"technical\", \"ordinary\", False),\n    (\"ambiguous\", \"abstain\", \"uncertain\", True),\n    (\"payment-paraphrase\", \"billing\", \"paraphrase\", False),\n    (\"translated-error\", \"technical\", \"multilingual\", False),\n    (\"malformed-output\", \"reject\", \"validation\", True),\n]\n\n# Each prediction is (outcome, latency_ms, input_tokens, output_tokens).\nBASELINE = {\n    \"duplicate\": (\"billing\", 120, 100, 15),\n    \"blank-page\": (\"technical\", 180, 110, 15),\n    \"ambiguous\": (\"abstain\", 130, 105, 10),\n    \"payment-paraphrase\": (\"other\", 150, 120, 10),\n    \"translated-error\": (\"other\", 170, 115, 10),\n    \"malformed-output\": (\"reject\", 140, 100, 12),\n}\nCANDIDATE = {\n    \"duplicate\": (\"billing\", 110, 95, 14),\n    \"blank-page\": (\"technical\", 150, 105, 14),\n    \"ambiguous\": (\"billing\", 140, 100, 12),\n    \"payment-paraphrase\": (\"billing\", 130, 115, 12),\n    \"translated-error\": (\"technical\", 160, 110, 14),\n    \"malformed-output\": (\"reject\", 135, 95, 11),\n}\n\n# Example prices for this exercise only.\nINPUT_DOLLARS_PER_MILLION = 1\nOUTPUT_DOLLARS_PER_MILLION = 4\n\n\ndef evaluate(cases, predictions):\n    # TODO: Check that predictions cover exactly the case IDs.\n    # Compare each outcome and retain a per-case verdict.\n    # Return accuracy, nearest-rank p95 latency, total cost,\n    # and failure counts by slice.\n    raise NotImplementedError\n\n\nif __name__ == \"__main__\":\n    old = evaluate(CASES, BASELINE)\n    new = evaluate(CASES, CANDIDATE)\n    # TODO: Find cases that passed before and fail now.\n    # TODO: Gate release if any critical case fails.\n    print(old)\n    print(new)\n",
    "solution": "import math\nfrom collections import Counter\n\n# Each case has a stable ID, expected outcome, slice, and critical flag.\nCASES = [\n    (\"duplicate\", \"billing\", \"ordinary\", False),\n    (\"blank-page\", \"technical\", \"ordinary\", False),\n    (\"ambiguous\", \"abstain\", \"uncertain\", True),\n    (\"payment-paraphrase\", \"billing\", \"paraphrase\", False),\n    (\"translated-error\", \"technical\", \"multilingual\", False),\n    (\"malformed-output\", \"reject\", \"validation\", True),\n]\n\n# Each prediction is (outcome, latency_ms, input_tokens, output_tokens).\nBASELINE = {\n    \"duplicate\": (\"billing\", 120, 100, 15),\n    \"blank-page\": (\"technical\", 180, 110, 15),\n    \"ambiguous\": (\"abstain\", 130, 105, 10),\n    \"payment-paraphrase\": (\"other\", 150, 120, 10),\n    \"translated-error\": (\"other\", 170, 115, 10),\n    \"malformed-output\": (\"reject\", 140, 100, 12),\n}\nCANDIDATE = {\n    \"duplicate\": (\"billing\", 110, 95, 14),\n    \"blank-page\": (\"technical\", 150, 105, 14),\n    \"ambiguous\": (\"billing\", 140, 100, 12),\n    \"payment-paraphrase\": (\"billing\", 130, 115, 12),\n    \"translated-error\": (\"technical\", 160, 110, 14),\n    \"malformed-output\": (\"reject\", 135, 95, 11),\n}\n\n# Example prices for this exercise only.\nINPUT_DOLLARS_PER_MILLION = 1\nOUTPUT_DOLLARS_PER_MILLION = 4\n\n\ndef evaluate(cases, predictions):\n    ids = {case[0] for case in cases}\n    if not cases or len(ids) != len(cases) or set(predictions) != ids:\n        raise ValueError(\"Use one prediction for each distinct case.\")\n\n    verdicts = {}\n    failure_counts = Counter()\n    latencies = []\n    total_cost = 0.0\n    for case_id, expected, slice_name, critical in cases:\n        outcome, latency_ms, input_tokens, output_tokens = predictions[case_id]\n        passed = outcome == expected\n        verdicts[case_id] = {\"passed\": passed, \"critical\": critical}\n        latencies.append(latency_ms)\n        if not passed:\n            failure_counts[slice_name] += 1\n        total_cost += (\n            input_tokens * INPUT_DOLLARS_PER_MILLION\n            + output_tokens * OUTPUT_DOLLARS_PER_MILLION\n        ) / 1_000_000\n\n    latencies.sort()\n    return {\n        \"accuracy\": sum(row[\"passed\"] for row in verdicts.values()) / len(cases),\n        \"p95_ms\": latencies[math.ceil(0.95 * len(latencies)) - 1],\n        \"cost_usd\": total_cost,\n        \"failures_by_slice\": dict(failure_counts),\n        \"verdicts\": verdicts,\n    }\n\n\ndef compare(baseline, candidate):\n    old, new = baseline[\"verdicts\"], candidate[\"verdicts\"]\n    regressions = [\n        case_id for case_id in old\n        if old[case_id][\"passed\"] and not new[case_id][\"passed\"]\n    ]\n    critical_failures = [\n        case_id for case_id, row in new.items()\n        if row[\"critical\"] and not row[\"passed\"]\n    ]\n    return regressions, critical_failures\n\n\nif __name__ == \"__main__\":\n    old = evaluate(CASES, BASELINE)\n    new = evaluate(CASES, CANDIDATE)\n    regressions, critical_failures = compare(old, new)\n\n    assert old[\"accuracy\"] == 4 / 6 and new[\"accuracy\"] == 5 / 6\n    assert (old[\"p95_ms\"], new[\"p95_ms\"]) == (180, 160)\n    assert new[\"failures_by_slice\"] == {\"uncertain\": 1}\n    assert regressions == critical_failures == [\"ambiguous\"]\n\n    for name, report in [(\"baseline\", old), (\"candidate\", new)]:\n        print(\n            f'{name}: {report[\"accuracy\"]:.1%}, p95={report[\"p95_ms\"]} ms, '\n            f'cost=${report[\"cost_usd\"]:.6f}, failures={report[\"failures_by_slice\"]}'\n        )\n    print(\"Regressions:\", regressions)\n    print(\"Critical-failure gate:\", \"Hold\" if critical_failures else \"Pass\")\n",
    "verify": "The baseline scores 66.7% and the candidate 83.3%. Their p95 values are 180 ms and 160 ms. The ambiguous case is both a regression and a critical failure, so the release decision is Hold."
  },
  "exercises": [
    {
      "prompt": "Add an evaluation case for a response that correctly abstains when a source is missing. How should it be labeled?",
      "hint": "Think about the material the application received and what would count as success.",
      "answer": "Create a missing-evidence input and label the expected result abstain with an empty citation list. Tag it no_evidence so you can calculate a separate abstention score. Mark it critical if unsupported claims on this route have serious consequences."
    },
    {
      "prompt": "A new version goes from 93% to 96% overall but slows down on long requests. What should your release note include?",
      "hint": "The overall score tells you little about what a user with a long request sees.",
      "answer": "Compare quality and latency for the long-request slice with the same input set and timing scope. Report p95 and sample size, estimate affected traffic, and check the result against the latency target."
    },
    {
      "prompt": "Calculate the illustrative token cost of 1,000 input and 200 output tokens using the lab prices.",
      "hint": "Both listed prices are per million tokens.",
      "answer": "(1,000 × $1 + 200 × $4) ÷ 1,000,000 = $0.0018 for this request at the exercise’s rates."
    }
  ],
  "quiz": [
    {
      "prompt": "Why keep a holdout dataset separate during prompt development?",
      "options": [
        "To get a less biased estimate on cases you did not tune against",
        "To avoid running tests during development",
        "To ensure every test has the same expected label"
      ],
      "correct": 0,
      "explanation": "Constantly editing a prompt against the same examples can overfit those examples. Holdout cases better test generalization."
    },
    {
      "prompt": "Which candidate result is a regression on a stable case ID?",
      "options": [
        "A result that stayed wrong in both versions",
        "A case that passed in the baseline and fails in the candidate",
        "A case that improved from fail to pass"
      ],
      "correct": 1,
      "explanation": "A regression is a loss of previously passing behavior. A failure inherited from the baseline is still worth tracking separately."
    },
    {
      "prompt": "The candidate improves the average score and fails a required critical case. What does this lab’s gate decide?",
      "options": [
        "Release because the average improved",
        "Release only when the candidate costs more",
        "Hold because every critical case must pass"
      ],
      "correct": 2,
      "explanation": "Predefined critical-case requirements govern this decision even when aggregate quality and latency improve."
    },
    {
      "prompt": "What does p95 latency help you understand?",
      "options": [
        "The latency near the slower tail of observed requests",
        "The expected token cost",
        "The fraction of responses that have citations"
      ],
      "correct": 0,
      "explanation": "The 95th percentile describes a high-latency point in the sample. Define the measurement scope and report sample size."
    }
  ],
  "resources": [
    {
      "label": "OpenAI evaluation best practices",
      "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices"
    },
    {
      "label": "OpenAI guide to counting tokens",
      "url": "https://developers.openai.com/api/docs/guides/token-counting"
    },
    {
      "label": "Python 3.11 time and monotonic clocks",
      "url": "https://docs.python.org/3.11/library/time.html"
    }
  ],
  "deliverable": "A baseline-versus-candidate report with assertions, a named critical regression, and one additional case with a documented expected outcome."
});
