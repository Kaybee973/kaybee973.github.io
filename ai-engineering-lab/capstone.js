window.COURSE_UNITS ||= [];
window.COURSE_UNITS.push({
  "id": "capstone",
  "phase": "systems",
  "title": "Capstone · Build a verified task agent",
  "summary": "Bring software, evaluation, and agent authorization together in a local task system you can demonstrate and explain.",
  "minutes": 180,
  "objectives": [
    "Connect a deterministic tool proposal to an application-controlled executor and SQLite store.",
    "Model an owner’s authorization as data and enforce exact scope, expiry, and one-time use.",
    "Verify behavior with success, rejection, retry, and rollback tests.",
    "Produce a short technical write-up and practice explaining your design choices."
  ],
  "sections": [
    {
      "title": "Decide what the application does",
      "body": "<p>Build a task agent for a fictional team. The agent proposes <code>create_task</code> with a project, a title, a reference to an approval, and a request key. The application can create the task only if an owner already approved that exact action. The person who approves a task and the process that proposes it have different roles. Decide which role controls each input before writing code.</p><p>Use a deterministic function that returns a tool proposal in the lab. This is a substitute for the model interface. You can reproduce the same inputs and failures without depending on a model’s randomness. The application, database, and tests still execute for real on your machine.</p>"
    },
    {
      "title": "Draw the data flow and trust boundary",
      "body": "<p>A proposal is an input to evaluate. Treat the data supplied by a model as untrusted even if the formatting matches the schema. The caller identity and clock come from outside that proposal in the lab. The owner’s approval is already in the database. Your code validates the shape and checks the stored approval before it writes anything.</p><ol><li>Check the action name, required fields, and value types.</li><li>Use the caller and request key to look for a previous result. Return the existing result only when the payload matches.</li><li>Read the approval and compare its actor, resource, exact title, expiry, and used state to the request.</li><li>Within one transaction, write the task and receipt and consume the approval.</li></ol><p>A repeated key with changed content is a conflict. A fresh key cannot extend or reuse an approval. These are different cases and deserve separate tests.</p>"
    },
    {
      "title": "Start with a small repeatable evaluation",
      "body": "<p>Write the success case first. Check the returned status and count the stored tasks. For a denial, check both the status and zero writes. On a retry, assert that the task ID is the same and the task count stays at one. If a receipt write fails after the task was inserted, the transaction should roll back so the task disappears and the approval remains usable.</p><p>Use table-driven cases when several checks have the same shape. Keep test inputs separate from expected results. Each case needs a one-sentence reason, such as <em>Reject a changed project even when the approval ID exists</em>. To measure a change, compare the same cases before and after the change.</p>"
    },
    {
      "title": "Connect the core to an API",
      "body": "<p>The lab is a local Python executable. The next step is to add an HTTP adapter using the patterns from the API lesson. Use a server-side identity source for the caller, an injected UTC clock, and a separate setup path for owner approvals. Keep a database connection scoped to one request. The API should translate policy decisions into an appropriate status and a stable reason code.</p><p>For a portfolio demonstration, show a valid request, a denied request, and a retry. Explain that the mock model makes the demonstration repeatable. Show a test rerun from your own editor. Describe one boundary the lab does not cover, such as real authentication, shared storage in production, or recovery from a network timeout.</p>"
    },
    {
      "title": "Build an evidence package",
      "body": "<p>Keep the working code, instructions to run it from an empty directory, and terminal test output. Add a one-page note explaining the trust boundary, the transaction, and what a retry should do. If you add model integration later, report model-output evaluation separately from authorization tests so the evidence answers clear questions.</p><p>In an interview, start with the problem and your specific contribution. Explain one failure path using the observed state before and after. Close by describing how you would use Go’s HTTP tooling or PostgreSQL transactions to evolve the prototype.</p>"
    }
  ],
  "lab": {
    "title": "Implement and test a one-use task approval",
    "steps": [
      "Create a folder such as <code>task-agent-capstone</code>. Save the starter as <code>capstone.py</code>. Run <code>python capstone.py</code> or <code>python3 capstone.py</code>; the starter prints <code>not_implemented</code>.",
      "Sketch the approvals, tasks, and receipts tables. Put a unique constraint on the caller and request key so the store can identify retries.",
      "Build and test a pure validation function first. Then write the policy checks and the transaction that creates the task.",
      "Write the success, changed-project, replay, and expiry cases. Compare your approach with the reference solution, then save the complete solution in a copy if debugging becomes difficult.",
      "Run <code>python capstone.py</code>. Read each test name and predict what it checks. Try one additional denied case as your own contribution."
    ],
    "starter": "# capstone.py\n# Purpose: enforce a one-use approval before creating a simulated task.\nimport sqlite3\n\nFIELDS = {\"request_key\", \"approval_id\", \"tool\", \"project\", \"title\"}\n\ndef open_store():\n    db = sqlite3.connect(\":memory:\")\n    db.row_factory = sqlite3.Row\n    # TODO: Add approvals, tasks, and receipts tables.\n    return db\n\ndef execute(db, actor, proposal, now):\n    # TODO: Validate exact shape and tool name.\n    # TODO: Compare the actor, project, title, expiry, and used state\n    #       with the approval stored by the owner.\n    # TODO: Atomically write the task, consume the approval, and record a receipt.\n    return \"not_implemented\"\n\nif __name__ == \"__main__\":\n    db = open_store()\n    proposal = {\n        \"request_key\": \"request-1\",\n        \"approval_id\": \"approval-1\",\n        \"tool\": \"create_task\",\n        \"project\": \"team-a\",\n        \"title\": \"Draft weekly report\",\n    }\n    print(execute(db, \"agent-7\", proposal, now=30))\n",
    "solution": "# capstone.py\n# Local demonstration. The actor and time are trusted test inputs.\nimport hashlib\nimport json\nimport sqlite3\nimport unittest\n\nFIELDS = {\"request_key\", \"approval_id\", \"tool\", \"project\", \"title\"}\nSCHEMA = \"\"\"\nCREATE TABLE approvals (\n    id TEXT PRIMARY KEY, actor TEXT NOT NULL, project TEXT NOT NULL,\n    title TEXT NOT NULL, expires_at INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0\n);\nCREATE TABLE tasks (\n    id INTEGER PRIMARY KEY, project TEXT NOT NULL, title TEXT NOT NULL\n);\nCREATE TABLE receipts (\n    actor TEXT NOT NULL, key TEXT NOT NULL, fingerprint TEXT NOT NULL,\n    task_id INTEGER NOT NULL, PRIMARY KEY (actor, key)\n);\n\"\"\"\n\ndef open_store():\n    db = sqlite3.connect(\":memory:\")\n    db.row_factory = sqlite3.Row\n    db.executescript(SCHEMA)\n    return db\n\ndef owner_approve(db, approval_id, actor, project, title, expires_at):\n    with db:\n        db.execute(\n            \"INSERT INTO approvals (id, actor, project, title, expires_at)\"\n            \" VALUES (?, ?, ?, ?, ?)\",\n            (approval_id, actor, project, title, expires_at),\n        )\n\ndef validate(proposal):\n    return (\n        type(proposal) is dict and set(proposal) == FIELDS\n        and all(type(value) is str and 0 < len(value.strip()) <= 120\n                for value in proposal.values())\n        and proposal[\"tool\"] == \"create_task\"\n    )\n\ndef execute(db, actor, proposal, now):\n    if not validate(proposal):\n        return \"invalid\", None\n    raw = json.dumps(proposal, sort_keys=True, separators=(\",\", \":\")).encode()\n    digest = hashlib.sha256(raw).hexdigest()\n    # Start a write transaction before reading the approval. If any write\n    # fails, the connection context rolls back the whole transaction.\n    with db:\n        db.execute(\"BEGIN IMMEDIATE\")\n        receipt = db.execute(\n            \"SELECT fingerprint, task_id FROM receipts WHERE actor = ? AND key = ?\",\n            (actor, proposal[\"request_key\"]),\n        ).fetchone()\n        if receipt:\n            if receipt[\"fingerprint\"] == digest:\n                return \"duplicate\", receipt[\"task_id\"]\n            return \"key_conflict\", None\n        approval = db.execute(\n            \"SELECT * FROM approvals WHERE id = ?\", (proposal[\"approval_id\"],)\n        ).fetchone()\n        if approval is None or approval[\"actor\"] != actor:\n            return \"denied\", None\n        if (\n            approval[\"used\"] or now >= approval[\"expires_at\"]\n            or approval[\"project\"] != proposal[\"project\"]\n            or approval[\"title\"] != proposal[\"title\"]\n        ):\n            return \"denied\", None\n        cursor = db.execute(\n            \"INSERT INTO tasks (project, title) VALUES (?, ?)\",\n            (approval[\"project\"], approval[\"title\"]),\n        )\n        task_id = cursor.lastrowid\n        db.execute(\"UPDATE approvals SET used = 1 WHERE id = ?\", (approval[\"id\"],))\n        db.execute(\n            \"INSERT INTO receipts (actor, key, fingerprint, task_id) VALUES (?, ?, ?, ?)\",\n            (actor, proposal[\"request_key\"], digest, task_id),\n        )\n        return \"created\", task_id\n\ndef model_fixture():\n    # Represents a proposed tool call from any model adapter.\n    return {\"request_key\": \"request-1\", \"approval_id\": \"approval-1\",\n            \"tool\": \"create_task\", \"project\": \"team-a\", \"title\": \"Draft weekly report\"}\n\nclass CapstoneTests(unittest.TestCase):\n    def setUp(self):\n        self.db = open_store()\n        self.addCleanup(self.db.close)\n        owner_approve(self.db, \"approval-1\", \"agent-7\", \"team-a\", \"Draft weekly report\", 60)\n        self.proposal = model_fixture()\n\n    def size(self):\n        return self.db.execute(\"SELECT count(*) FROM tasks\").fetchone()[0]\n\n    def test_created(self):\n        result, task_id = execute(self.db, \"agent-7\", self.proposal, 30)\n        self.assertEqual(result, \"created\")\n        self.assertEqual(self.size(), 1)\n        self.assertEqual(self.db.execute(\"SELECT title FROM tasks WHERE id = ?\", (task_id,)).fetchone()[0],\n                         \"Draft weekly report\")\n\n    def test_wrong_actor(self):\n        self.assertEqual(execute(self.db, \"agent-8\", self.proposal, 30), (\"denied\", None))\n        self.assertEqual(self.size(), 0)\n\n    def test_changed_project_or_title(self):\n        for field, value in ((\"project\", \"team-b\"), (\"title\", \"Remove reports\")):\n            changed = {**self.proposal, field: value}\n            self.assertEqual(execute(self.db, \"agent-7\", changed, 30), (\"denied\", None))\n        self.assertEqual(self.size(), 0)\n\n    def test_expiry_boundary(self):\n        self.assertEqual(execute(self.db, \"agent-7\", self.proposal, 60), (\"denied\", None))\n        self.assertEqual(self.size(), 0)\n\n    def test_invalid_shape_and_tool(self):\n        for proposal in ({**self.proposal, \"admin\": True}, {**self.proposal, \"tool\": \"delete_task\"}):\n            self.assertEqual(execute(self.db, \"agent-7\", proposal, 30), (\"invalid\", None))\n        self.assertEqual(self.size(), 0)\n\n    def test_same_request_and_conflicting_key(self):\n        _, task = execute(self.db, \"agent-7\", self.proposal, 30)\n        self.assertEqual(execute(self.db, \"agent-7\", self.proposal, 31), (\"duplicate\", task))\n        self.assertEqual(execute(self.db, \"agent-7\", {**self.proposal, \"title\": \"Different title\"}, 32),\n                         (\"key_conflict\", None))\n        self.assertEqual(self.size(), 1)\n\n    def test_one_use_even_with_new_key(self):\n        execute(self.db, \"agent-7\", self.proposal, 30)\n        new_key = {**self.proposal, \"request_key\": \"request-2\"}\n        self.assertEqual(execute(self.db, \"agent-7\", new_key, 31), (\"denied\", None))\n        self.assertEqual(self.size(), 1)\n\n    def test_rollback_after_failed_receipt(self):\n        self.db.executescript(\"\"\"\n        CREATE TRIGGER fail_receipt BEFORE INSERT ON receipts\n        BEGIN SELECT RAISE(ABORT, 'simulated failing write'); END;\n        \"\"\")\n        with self.assertRaises(sqlite3.IntegrityError):\n            execute(self.db, \"agent-7\", self.proposal, 30)\n        self.assertEqual(self.size(), 0)\n        self.assertEqual(self.db.execute(\"SELECT used FROM approvals\").fetchone()[0], 0)\n\nif __name__ == \"__main__\":\n    unittest.main(verbosity=2)\n",
    "verify": "The reference solution runs eight unittest cases and ends with OK. The rollback test confirms that a failed receipt write leaves both the task count and approval used flag at zero."
  },
  "exercises": [
    {
      "prompt": "Draw a sequence of actions for an approved request and a repeated identical request. Which steps can be skipped on the repeat?",
      "hint": "Look at the scope of the receipt key and the stored fingerprint.",
      "answer": "The first request validates, checks the approval, and writes a task and receipt. The identical repeat validates and returns the existing task ID from the receipt. It performs no task write and does not consume a second approval."
    },
    {
      "prompt": "Add a test for an unknown approval ID. Verify both the response and the database state.",
      "hint": "Copy the baseline proposal, change approval_id, then call your executor with the authorized actor.",
      "answer": "Build the changed proposal with approval_id='missing'. Expect ('denied', None) and assert that the task count is zero. The original known approval should still have used=0."
    },
    {
      "prompt": "How would you report the results if you plugged a live model into this agent?",
      "hint": "A correct policy denial and a wrong model proposal are not the same kind of outcome.",
      "answer": "Report model behavior (proposal agreement, schema failures, latency, and abstention) separately from the executor’s authorization results. Reuse frozen proposals for policy tests and record real model outputs against a labeled set to study proposal quality."
    }
  ],
  "quiz": [
    {
      "prompt": "Where should the executor get the actor identity?",
      "options": [
        "From an authenticated server context or a trusted test fixture.",
        "From a field the model includes in the tool proposal.",
        "From the proposed task title.",
        "From whichever approval was created most recently."
      ],
      "correct": 0,
      "explanation": "The caller is established outside the proposal. A model-supplied actor name cannot grant permission."
    },
    {
      "prompt": "The same request key arrives with different arguments. What should the executor do?",
      "options": [
        "Create a new task if the title is shorter.",
        "Ignore the change and return success as if it matched.",
        "Return a conflict without creating a task.",
        "Overwrite the stored receipt."
      ],
      "correct": 2,
      "explanation": "Idempotency applies to the same operation. Reusing a key for a different payload is a conflict."
    },
    {
      "prompt": "Why put the task, consumed approval, and receipt in a single transaction?",
      "options": [
        "To make an external model generate faster.",
        "To make the writes succeed or roll back together.",
        "To avoid validating incoming tool arguments.",
        "To guarantee that network requests never time out."
      ],
      "correct": 1,
      "explanation": "A transaction prevents partial state, such as a task being created without a retry receipt."
    },
    {
      "prompt": "Which demo provides the strongest authorization evidence?",
      "options": [
        "A screenshot of the README.",
        "One successful task creation.",
        "An edited transcript of a model explaining that the app is safe.",
        "Repeatable cases for approved work, mismatches, expiry, retries, and failed writes that check resulting state."
      ],
      "correct": 3,
      "explanation": "Authorization tests should cover permitted behavior as well as nearby denials, and verify stored effects."
    }
  ],
  "resources": [
    {
      "label": "Python sqlite3 documentation",
      "url": "https://docs.python.org/3/library/sqlite3.html"
    },
    {
      "label": "Python unittest documentation",
      "url": "https://docs.python.org/3/library/unittest.html"
    },
    {
      "label": "SQLite isolation and transactions",
      "url": "https://www.sqlite.org/isolation.html"
    },
    {
      "label": "TaskFlow project",
      "url": "https://github.com/Kaybee973/Task-Flow"
    },
    {
      "label": "IntentGuard project",
      "url": "https://github.com/Code-Kaybee/Intent-Guard"
    }
  ],
  "deliverable": "Keep capstone.py, a terminal log of the test suite, a simple data-flow diagram, and a short README that explains the authorization and retry guarantees."
});
