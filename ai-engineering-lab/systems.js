window.COURSE_UNITS ||= [];

{
  const fixture = String.raw`import json

TASKS = {"T-101": {"id": "T-101", "status": "in_progress"}}


class MockProvider:
    def __init__(self, scripted_responses):
        self.responses = iter(scripted_responses)

    def propose(self, goal, observations):
        response = next(self.responses, {"type": "finish"})
        return json.dumps(response)


LOOKUP = {
    "type": "tool_call", "id": "call-1", "name": "lookup_task",
    "arguments": {"task_id": "T-101"},
}
FINISH = {"type": "finish"}


def check(run):
    def trial(*responses, max_steps=3):
        return run("What is the status of T-101?", MockProvider(responses), max_steps)

    correct = trial(LOOKUP, FINISH)
    assert correct == {"status": "ok", "task": TASKS["T-101"]}
    assert trial(FINISH)["status"] == "no_observation"
    assert trial(LOOKUP, max_steps=1)["status"] == "step_limit"
    assert trial({**LOOKUP, "name": "unknown_tool"})["status"] == "invalid_call"
    assert trial({**LOOKUP, "arguments": {"task_id": 101}})["status"] == "invalid_call"
    assert trial({**LOOKUP, "arguments": {"task_id": "T-999"}})["status"] == "not_found"
    assert trial(LOOKUP, LOOKUP, FINISH)["status"] == "invalid_call"
    print("All 7 tool-loop checks passed.")


`;

  window.COURSE_UNITS.push({
    id: "tool-agents",
    phase: "systems",
    title: "Build a bounded tool agent",
    summary: "Connect a model-shaped provider to a read-only tool. Validate each proposal and put a firm limit on the loop.",
    minutes: 95,
    objectives: [
      "Explain which component proposes, validates, executes, and reports a tool call.",
      "Define the contract for a read-only tool and validate incoming arguments.",
      "Stop on completion, an invalid call, a failed lookup, or a fixed step limit.",
      "Use a deterministic provider to test the handler without a model account.",
    ],
    sections: [
      {
        title: "A model proposes an action",
        body: `<p>A tool is a function your application makes available to a model. A calendar lookup, a database search, and a task update can all be tools. <strong>Tool calling</strong> gives the model a way to propose a function name and arguments in a structured format. Your application receives the proposal, validates it, and decides whether to execute it. It can send a record of the outcome back to the provider as an <strong>observation</strong>.</p>
<p>An agent ties proposals and observations together in a loop. Suppose a user asks for the status of task T-101. A model proposes a lookup. The application executes the lookup against its task store, then tells the model what the store returned. The next proposal asks to finish. In this lab the application returns the observed task itself, so the reported status always comes from the store.</p>
<ol><li>Send the user's goal and prior observations to the provider.</li><li>Read the provider's structured proposal.</li><li>Validate the proposal and run a known tool if allowed.</li><li>Record the result, or return a terminal status and stop.</li></ol>`,
      },
      {
        title: "Give every tool a narrow contract",
        body: `<p>A contract describes a tool's name, argument types, and result. For <code>lookup_task</code>, the caller provides one short text identifier called <code>task_id</code>. A valid call returns a small record including the ID and status. A missing task has its own outcome. That difference lets you tell apart an unknown task and an invalid input.</p>
<pre><code>{
  "type": "tool_call",
  "id": "call-1",
  "name": "lookup_task",
  "arguments": {"task_id": "T-101"}
}</code></pre>
<p>This protocol is specific to the lab. A hosted provider may use different field names or a separate call identifier. Keep that translation at the provider boundary so the core loop can work with a fake provider or a real one. JSON Schema can describe required fields, types, and whether extra properties are accepted. Your application still needs domain rules, including which tools are enabled, which resources the caller can access, and how to handle missing data.</p>
<p>Validate the shape before accessing nested fields. Check the exact allowed tool name and allowed argument keys. Use an explicit mapping when you add more tools. A tool name supplied by a model is data. Dispatch it through the mapping, and attach the application-validated result to its original call ID.</p>`,
      },
      {
        title: "Decide how a run stops",
        body: `<p>Every run should have a small budget and a terminal state. Here a step means a call to the provider. At three steps, the program returns <code>step_limit</code> even if the provider would happily continue. The lookup tool is read-only, so these limits protect availability and make failures easy to reproduce. In a networked application, also set a deadline for the entire request and timeouts for provider and tool calls.</p>
<p>A stop decision can carry a clear reason. <code>invalid_call</code> means the tool request failed validation. <code>not_found</code> means a valid lookup found no matching task. <code>no_observation</code> means the model asked to finish before the application had evidence. These are useful program states because you can test them and choose clear user messages for each one.</p>
<p>Walk through T-101 by hand. On step one, the tool reads an existing task and records its status. On step two, the finish request returns that record. If you cut the budget to one step, the lookup still happens, and there is no budget for the finish request. The run ends with <code>step_limit</code>.</p>`,
      },
      {
        title: "Build confidence before adding a model",
        body: `<p>A deterministic mock provider returns a sequence of proposals you chose. It lets you reproduce normal calls, bad data, and unexpected stopping conditions in milliseconds. Use it to verify the application logic. When you connect a hosted model later, keep these tests and add a separate evaluation of how often the real provider produces desirable behavior.</p>
<p>The pattern transfers to backend APIs. A Go API might decode proposals into a typed request, pass a request <code>context.Context</code> into database reads, and publish the same outcomes. Use the database or underlying service for task state, and give tools only the credentials their scope requires.</p>`,
      },
    ],
    lab: {
      title: "Route a scripted proposal to the task API",
      steps: [
        "Create <code>tool_agent.py</code> in your course folder. Copy the starter into that file. Run it with <code>python tool_agent.py</code>, or use <code>python3</code> or <code>py -3</code> if that is the interpreter command on your system. The starter stops at the first unfinished function.",
        "Implement <code>parse_tool_call</code>. Reject unexpected tools, argument keys, types, blank or overly long IDs, and repeated call IDs. Return the call ID and task ID for a valid proposal.",
        "Implement <code>run</code>. Loop over the step budget, decode the provider response, and pass valid calls to the read-only task lookup. Carry prior observations to the next turn. Return a result when the run reaches a terminal state.",
        "Run all checks. Trace the first check with a debugger or two temporary print statements so you can identify the turn when the observation is added and the turn when the run stops.",
      ],
      starter: fixture + String.raw`def parse_tool_call(proposal, seen):
    # TODO: Validate the call and return (call_id, task_id) or None.
    raise NotImplementedError("Validate the proposed tool call")


def run(goal, provider, max_steps=3):
    # TODO: Ask for proposals, validate and execute lookups, and stop on budget.
    raise NotImplementedError("Implement the tool loop")


if __name__ == "__main__":
    check(run)
`,
      solution: fixture + String.raw`def parse_tool_call(proposal, seen):
    if type(proposal) is not dict or set(proposal) != {"type", "id", "name", "arguments"}:
        return None
    if proposal["type"] != "tool_call" or proposal["name"] != "lookup_task":
        return None
    call_id = proposal["id"]
    args = proposal["arguments"]
    if type(call_id) is not str or not 1 <= len(call_id) <= 64 or call_id in seen:
        return None
    if type(args) is not dict or set(args) != {"task_id"}:
        return None
    task_id = args["task_id"]
    if type(task_id) is not str or not 1 <= len(task_id) <= 24 or not task_id.strip():
        return None
    return call_id, task_id


def run(goal, provider, max_steps=3):
    observations = []
    seen = set()
    for _ in range(max_steps):
        try:
            proposal = json.loads(provider.propose(goal, observations))
        except (json.JSONDecodeError, TypeError):
            return {"status": "invalid_call"}
        if proposal == {"type": "finish"}:
            if not observations:
                return {"status": "no_observation"}
            return {"status": "ok", "task": observations[-1]["result"]}

        parsed = parse_tool_call(proposal, seen)
        if parsed is None:
            return {"status": "invalid_call"}
        call_id, task_id = parsed
        seen.add(call_id)
        record = TASKS.get(task_id)
        if record is None:
            return {"status": "not_found"}
        observations.append({"call_id": call_id, "result": dict(record)})

    return {"status": "step_limit"}


if __name__ == "__main__":
    check(run)
`,
      verify: "Run python tool_agent.py. It should print All 7 tool-loop checks passed. Add a check for a tool call with an extra field and confirm it gets invalid_call.",
    },
    exercises: [
      {
        prompt: "Draw the message sequence for a successful lookup. Label which component chooses the tool and which component actually reads the store.",
        hint: "Start with the goal, then draw a proposal, a lookup, an observation, and a finish decision.",
        answer: "The provider proposes lookup_task. The application verifies the proposal and reads the store. It attaches the store result to the call ID and sends the observation to the provider. The provider requests finish and the application returns the observed record.",
      },
      {
        prompt: "Why does the application reject an extra argument such as include_private_notes?",
        hint: "Compare the advertised tool contract with the call the application received.",
        answer: "The tool contract accepts exactly task_id. Rejecting an unexpected field keeps behavior predictable and prevents a changed proposal from silently expanding the lookup. The application's normal access rules still govern which task fields may be returned.",
      },
      {
        prompt: "Add a test for a provider that never finishes and keeps returning otherwise-valid calls with distinct IDs.",
        hint: "Use three proposals with the same valid task ID and different call IDs. Set max_steps to three.",
        answer: "Call the runner with lookup proposals named call-1, call-2, and call-3, and assert that the returned status is step_limit. Distinct call IDs ensure the duplicate guard is not the reason the run stopped.",
      },
    ],
    quiz: [
      {prompt: "Who actually invokes lookup_task?", options: ["The model provider automatically", "The application after validation", "The JSON schema itself", "The user interface always"], correct: 1, explanation: "The provider returns a proposal. The application checks it and executes a known tool."},
      {prompt: "Which result should a runner return when a valid lookup targets a missing task?", options: ["invalid_call", "ok with a guessed status", "not_found", "step_limit"], correct: 2, explanation: "The call matched the schema and tool contract. The resource lookup is the part that failed."},
      {prompt: "What does the step budget constrain in this lab?", options: ["The total number of provider calls in a run", "The number of rows in the database", "Only the number of successful finishes", "The user’s ability to open a new run"], correct: 0, explanation: "Every loop iteration consumes one provider call, whether the proposal is a lookup or a finish."},
      {prompt: "What can a scripted provider test most directly?", options: ["How well any real model follows instructions", "A model’s full benchmark accuracy", "Future token prices", "Whether the dispatcher validates proposals and terminates as specified"], correct: 3, explanation: "The recorded proposals exercise application behavior deterministically. Model quality needs a separate evaluation."},
    ],
    resources: [
      {label: "Tool-calling lifecycle in the OpenAI API documentation", url: "https://developers.openai.com/api/docs/guides/function-calling"},
      {label: "JSON Schema object properties", url: "https://json-schema.org/understanding-json-schema/reference/object"},
      {label: "Go standard library context and deadlines", url: "https://pkg.go.dev/context"},
    ],
    deliverable: "A running tool_agent.py, its seven passing checks, and a message-sequence trace for the successful lookup.",
  });
}

{
  const fixture = String.raw`from dataclasses import dataclass, field, replace
from itertools import count
from types import MappingProxyType


@dataclass(frozen=True)
class Approval:
    owner: str
    invoice: str
    agent: str
    recipient: str
    amount_minor: int
    expires_at: int


@dataclass
class Ledger:
    spent: dict = field(default_factory=dict)
    used_invoices: set = field(default_factory=set)
    receipts: dict = field(default_factory=dict)
    sequence: count = field(default_factory=lambda: count(1))


NOW = 1_800_000_000
APPROVAL = Approval("owner-a", "demo-1", "agent-readypay", "supplier-a", 1250, NOW + 60)
APPROVALS = MappingProxyType({(APPROVAL.owner, APPROVAL.invoice): APPROVAL})
REQUEST = {
    "request_id": "req-1", "invoice": "demo-1", "recipient": "supplier-a",
    "amount_minor": 1250, "asset": "TRAINING",
}


def check(decide):
    ledger = Ledger()

    def attempt(proposal=REQUEST, **overrides):
        options = dict(owner="owner-a", agent="agent-readypay", approvals=APPROVALS,
                       ledger=ledger, now=NOW, daily_limit=1500)
        options.update(overrides)
        return decide(proposal, **options)

    assert attempt(agent="agent-other")["status"] == "forbidden"
    assert attempt(owner="owner-b")["status"] == "forbidden"
    assert attempt({**REQUEST, "amount_minor": True})["status"] == "invalid"
    assert attempt({**REQUEST, "recipient": "different-supplier"})["status"] == "mismatch"
    assert attempt(now=APPROVAL.expires_at)["status"] == "expired"
    assert attempt(daily_limit=1249)["status"] == "budget_exceeded"
    assert not ledger.spent and not ledger.receipts and not ledger.used_invoices
    receipt = attempt()
    assert receipt == {"status": "applied", "receipt_id": "receipt-1"}
    assert attempt(now=APPROVAL.expires_at) == receipt
    assert attempt({**REQUEST, "amount_minor": 1260})["status"] == "request_conflict"
    assert attempt({**REQUEST, "request_id": "req-2"})["status"] == "already_applied"
    second = replace(APPROVAL, invoice="demo-2")
    both = {**APPROVALS, (second.owner, second.invoice): second}
    next_invoice = {**REQUEST, "invoice": "demo-2", "request_id": "req-3"}
    assert attempt(next_invoice, approvals=both)["status"] == "budget_exceeded"
    assert ledger.spent == {("owner-a", NOW // 86400): 1250}
    assert len(ledger.receipts) == 1
    print("Authorization, replay, and budget checks passed.")


`;

  window.COURSE_UNITS.push({
    id: "agent-authorization",
    phase: "systems",
    title: "Enforce agent permissions",
    summary: "Build a policy gate for a simulated invoice. Bind execution to an owner’s approval and keep retries from applying twice.",
    minutes: 110,
    objectives: [
      "Distinguish authenticated identity, authorization, and input validation.",
      "Use an immutable owner approval with an exact recipient, amount, expiry, and permitted agent.",
      "Enforce a same-day budget and make identical retries return one recorded receipt.",
      "Explain how database transactions preserve the same rules with concurrent requests.",
    ],
    sections: [
      {
        title: "Put authority in a trusted place",
        body: `<p>Authentication answers who is making a request. Authorization answers whether that actor may perform this specific action. Input validation checks whether the request has the expected shape. A well-formed request from a known agent can still be unauthorized.</p>
<p>In this lab the owner and agent identities are arguments supplied by trusted application code. In a real service, derive them from a verified session or service credential. The model proposes an invoice reference, a recipient, an amount, and a request ID. The policy gate looks up the owner’s approval in its own storage and compares it to the proposal.</p>
<p>For example, the owner authorizes <code>agent-readypay</code> to apply invoice <code>demo-1</code> to <code>supplier-a</code> for 1,250 simulated minor units. The authorization also has an expiry. The model can present a proposal for the existing approval. Only the owner’s trusted approval record supplies the values that the ledger may actually apply.</p>
<p>The lab uses a frozen Python record and an immutable mapping to show the separation. A production data store needs an authenticated write path for approvals, storage constraints, change auditing, and distinct credentials for agents and administrators.</p>`,
      },
      {
        title: "Check exact values and a cumulative budget",
        body: `<p>Store monetary-style values as integer minor units when the asset has fixed precision. For a two-decimal training asset, <code>1250</code> means 12.50. An amount of <code>1250.0</code>, the string <code>"1250"</code>, and the Boolean <code>true</code> are rejected by a strict integer contract. Python’s <code>bool</code> is a subclass of <code>int</code>, so the lab checks <code>type(value) is int</code>.</p>
<p>Compare the amount, recipient, and asset to the trusted policy before updating state. The gate receives a trusted integer clock value and interprets the expiry as an exclusive deadline. At a timestamp equal to the expiry, the approval has expired. The lab calculates a UTC day number from Unix seconds and applies a cap to the owner’s total for that day. With a cap of 1,500 and 1,250 units already recorded, a second request for 300 would put the total at 1,550 and must be rejected.</p>
<p>When reading user-entered decimal text in a real application, parse with a decimal type or a strictly validated fixed-scale parser, then convert to minor units. Define scale conversion and maximum values explicitly. In a fixed-width language like Rust, a checked sum can signal overflow before a budget comparison.</p>`,
      },
      {
        title: "Design for the missing response",
        body: `<p>Imagine the ledger records a valid operation and the response is lost. The caller cannot tell whether the operation happened. Retrying with the same owner-scoped request ID and identical proposal should retrieve the original receipt. This is an example of <strong>idempotency</strong> at the application layer. Saving and comparing a fingerprint of the request also lets the server reject the same ID with altered fields.</p>
<p>A second request ID is a different request. It still must respect the business rule that each simulated invoice is applied at most once. The lab records invoice use separately from request receipts. The policy authorizes access before exposing a prior receipt and returns an identical stored receipt even if the approval expires after the original operation.</p>
<p>The lab runs serially in memory. With several workers, a check followed by a write in separate transactions can accept two requests that both saw the same starting balance. A PostgreSQL implementation can use unique keys for request and invoice records, an atomic budget update or a locked budget row, and a transaction that commits the budget, invoice, and receipt together. If you choose serializable transactions, be prepared to retry the transaction when the database reports a serialization failure. Use the original request ID.</p>`,
      },
      {
        title: "Test the decision before integrating anything",
        body: `<p>Build a table of input, expected result, and expected state change. Include an exact match, a different recipient, an expired approval, a budget boundary, and two identical requests. Check both the returned status and the ledger totals. A denial that returns the right label while still incrementing the budget is a failure.</p>
<p>This is a simulation of an application permission check. <code>TRAINING</code> is a fake asset and every record lives in process. A real integration would also require explicit approval revocation, verified identities, durable records, external reconciliation, and separate tests for network failure and concurrency.</p>`,
      },
    ],
    lab: {
      title: "Build the simulated invoice gate",
      steps: [
        "Save the starter as <code>invoice_gate.py</code>. Run it with <code>python invoice_gate.py</code>. The file has an example owner approval and tests for both the decision and the resulting state.",
        "Parse the proposal using an exact set of fields. Validate the identifiers, training asset, and positive integer amount. Look up the trusted owner’s approval and check that the authenticated agent has the scope to use it.",
        "Check the owner-scoped request ID. Return the original receipt if the fingerprint is identical, and return a conflict for a changed proposal. For new requests, check the approval values, expiry, invoice history, and budget.",
        "Update the simulated budget and invoice history only after all checks pass. Run the tests and write down the state before and after an identical replay.",
      ],
      starter: fixture + String.raw`def decide(proposal, *, owner, agent, approvals, ledger, now, daily_limit):
    # TODO: Validate shape and look up the trusted approval.
    # TODO: Resolve replay using (owner, request_id), then check policy.
    # TODO: Apply to the local ledger only after all checks succeed.
    raise NotImplementedError("Implement the simulated permission gate")


if __name__ == "__main__":
    check(decide)
`,
      solution: fixture + String.raw`def decide(proposal, *, owner, agent, approvals, ledger, now, daily_limit):
    required = {"request_id", "invoice", "recipient", "amount_minor", "asset"}
    if type(proposal) is not dict or set(proposal) != required:
        return {"status": "invalid"}
    if any(type(proposal[key]) is not str or not 1 <= len(proposal[key]) <= 64
           or not proposal[key].strip() for key in ("request_id", "invoice", "recipient")):
        return {"status": "invalid"}
    amount = proposal["amount_minor"]
    if type(amount) is not int or amount < 1 or proposal["asset"] != "TRAINING":
        return {"status": "invalid"}

    invoice_key = (owner, proposal["invoice"])
    approved = approvals.get(invoice_key)
    if approved is None or agent != approved.agent:
        return {"status": "forbidden"}

    request_key = (owner, proposal["request_id"])
    fingerprint = (proposal["invoice"], proposal["recipient"], amount, proposal["asset"], agent)
    prior = ledger.receipts.get(request_key)
    if prior is not None:
        original_fingerprint, original_receipt = prior
        if original_fingerprint != fingerprint:
            return {"status": "request_conflict"}
        return dict(original_receipt)

    if proposal["recipient"] != approved.recipient or amount != approved.amount_minor:
        return {"status": "mismatch"}
    if now >= approved.expires_at:
        return {"status": "expired"}
    if invoice_key in ledger.used_invoices:
        return {"status": "already_applied"}

    budget_key = (owner, now // 86400)
    new_total = ledger.spent.get(budget_key, 0) + approved.amount_minor
    if new_total > daily_limit:
        return {"status": "budget_exceeded"}

    receipt = {"status": "applied", "receipt_id": f"receipt-{next(ledger.sequence)}"}
    ledger.spent[budget_key] = new_total
    ledger.used_invoices.add(invoice_key)
    ledger.receipts[request_key] = (fingerprint, receipt)
    return dict(receipt)


if __name__ == "__main__":
    check(decide)
`,
      verify: "Run python invoice_gate.py. It should print Authorization, replay, and budget checks passed. Confirm that only one receipt exists and the owner’s recorded total remains 1,250 after replay.",
    },
    exercises: [
      {
        prompt: "The caller submits exactly 1,500 approved units against a daily cap of 1,500 and a balance of zero. Predict the outcome. Then change the comparison to >= and test the boundary.",
        hint: "Ask whether the cap means up to 1,500 or strictly below 1,500.",
        answer: "The original policy allows exactly 1,500 because the new total must be no greater than the cap. Using >= rejects the boundary case. Test the implemented comparison against the written requirements.",
      },
      {
        prompt: "Explain why an invoice ID and a request ID both appear in the simulated ledger.",
        hint: "Compare an identical retry and a brand-new request that mentions an already-used invoice.",
        answer: "The request ID identifies a retry of the same request and can return the prior receipt. The invoice ID enforces the business rule across different requests and keeps a single approved invoice from being applied a second time.",
      },
      {
        prompt: "Write a transaction plan for two workers that may both try to use the last 1,250 units of budget.",
        hint: "Think about the moment a worker reads the current balance and which changes must commit together.",
        answer: "Start a transaction, enforce request and invoice uniqueness, update the owner and UTC day budget under a row lock or with a guarded atomic update, and insert the receipt before committing. A losing worker re-reads the committed result or records a denial. Operations that fail roll back together.",
      },
    ],
    quiz: [
      {prompt: "Where should the execution policy get an approved recipient?", options: ["From the agent’s final message", "From the latest observed tool argument", "From the owner’s trusted approval record", "From the request ID"], correct: 2, explanation: "The approved recipient is authority data. The agent's proposed recipient is compared against it."},
      {prompt: "What should happen when a matching request ID is replayed with identical fields after the first receipt was stored?", options: ["Apply the invoice again", "Return the existing receipt without changing the budget", "Increase the day limit", "Generate a fresh approval"], correct: 1, explanation: "An identical retry retrieves the previous result. The recorded operation applies at most once."},
      {prompt: "When the trusted current timestamp equals expires_at, what does this lab decide for a new request?", options: ["The approval is expired", "The approval stays valid that second", "The request ID extends the expiry", "The recipient decides"], correct: 0, explanation: "The lab defines the deadline as exclusive. Only requests strictly before expires_at can apply."},
      {prompt: "Which change is needed to preserve the policy under several workers?", options: ["Let each worker keep its own budget dictionary", "Use a float for the amount", "Ask the model to remember past requests", "Persist the budget, invoice use, and receipt in a transaction with appropriate constraints"], correct: 3, explanation: "Concurrent workers need consistent shared state and atomic writes. Independent memory maps cannot enforce a shared budget."},
    ],
    resources: [
      {label: "PostgreSQL transaction isolation", url: "https://www.postgresql.org/docs/current/transaction-iso.html"},
      {label: "Python decimal arithmetic", url: "https://docs.python.org/3/library/decimal.html"},
      {label: "Rust checked integer addition", url: "https://doc.rust-lang.org/std/primitive.u64.html#method.checked_add"},
    ],
    deliverable: "A working invoice_gate.py and a short table showing the status, receipt count, and budget delta for an allowed request, an identical replay, and a denied request.",
  });
}

{
  const fixture = String.raw`import json
from dataclasses import dataclass, field


class TemporaryError(Exception):
    pass


class PermanentError(Exception):
    pass


@dataclass
class SimulatedClock:
    ms: int = 0


@dataclass
class ScriptedClient:
    clock: SimulatedClock
    steps: list
    calls: int = 0

    def fetch(self, timeout_ms):
        delay, outcome = self.steps[self.calls]
        self.calls += 1
        self.clock.ms += min(delay, timeout_ms)
        if delay > timeout_ms:
            raise TimeoutError("Simulated dependency timeout")
        if outcome == "temporary":
            raise TemporaryError("Upstream detail: fake_secret=TRAINING_ONLY")
        if outcome == "permanent":
            raise PermanentError("Simulated request rejected")
        return {"task_id": "T-101", "status": "done"}


@dataclass
class Telemetry:
    events: list = field(default_factory=list)
    counters: dict = field(default_factory=dict)

    def record(self, request_id, stage, outcome, elapsed_ms):
        # These fields come from the application, not the provider response.
        self.events.append({
            "request_id": request_id, "stage": stage,
            "outcome": outcome, "elapsed_ms": elapsed_ms,
        })
        key = (stage, outcome)
        self.counters[key] = self.counters.get(key, 0) + 1


def check(read):
    def trial(steps, **options):
        clock = SimulatedClock()
        client = ScriptedClient(clock, steps)
        telemetry = Telemetry()
        outcome = read(client, clock, telemetry, request_id="lab-1", **options)
        return outcome, clock, client, telemetry

    ok, _, client, events = trial([(5, "temporary"), (8, "ok")])
    assert ok["status"] == "ok" and client.calls == 2
    assert events.counters[("attempt", "temporary")] == 1
    assert events.counters[("request", "ok")] == 1
    assert "fake_secret" not in json.dumps(events.events)

    denied, _, client, _ = trial([(5, "permanent"), (8, "ok")])
    assert denied["status"] == "permanent" and client.calls == 1

    late, clock, client, events = trial([(70, "ok"), (70, "ok")], total_ms=52)
    assert late["status"] == "deadline" and clock.ms == 52 and client.calls == 2
    assert events.counters[("attempt", "timeout")] == 2

    capped, _, client, _ = trial([(2, "temporary"), (2, "temporary")], max_attempts=2)
    assert capped["status"] == "exhausted" and client.calls == 2
    print("Retry, timeout, deadline, and log-safety checks passed.")


`;

  window.COURSE_UNITS.push({
    id: "shipping",
    phase: "systems",
    title: "Ship and operate an AI service",
    summary: "Make failures observable, bound retries, and rehearse a release locally before you expose a service.",
    minutes: 100,
    objectives: [
      "Separate a per-attempt timeout from an end-to-end deadline.",
      "Use bounded retries for temporary failures on a read-only dependency.",
      "Design safe structured logs, low-cardinality metrics, and a request trace.",
      "Apply a release checklist and diagnose a failure from its test and events.",
    ],
    sections: [
      {
        title: "Budget the entire request",
        body: `<p>Your application may make several calls to complete one user request. A <strong>timeout</strong> limits a particular wait. A <strong>deadline</strong> limits the entire request across the waits, any delays between retries, and the rest of the work. A user-facing budget of 52 ms does not reset just because you open another connection.</p>
<p>Use the earlier of the per-attempt timeout and the remaining request budget. In the lab, an initial attempt uses its 40 ms allowance, and a 5 ms retry delay leaves the second attempt with 7 ms. A long second call can use only those 7 ms. The fake clock reaches exactly 52 ms and the operation returns a deadline failure.</p>
<p>In production code, measure elapsed time with a monotonic clock. Pass the remaining budget through the network client and to downstream services that support it. In Go, the request can carry a <code>context.Context</code> with a deadline. Cancellation needs cooperation from called code. If a network request times out locally, its remote effect may still have happened.</p>`,
      },
      {
        title: "Retry according to the failure type",
        body: `<p>A temporary dependency error can recover. A permanent error such as a failed permission check needs a change in the request or configuration. Classify the outcome before choosing whether to try again.</p>
<p>A retried read is often appropriate because reading the same item again leaves the application's intended state unchanged. A write may have succeeded before the caller saw the response, so use an operation with an idempotency contract and reuse the same caller request ID where it applies. This lab only performs a read.</p>
<p>Bound the attempt count and the deadline. Use a small increasing delay between temporary failures so retries do not immediately amplify pressure. At deployment scale, add jitter where appropriate so many clients do not resume at the same instant. Avoid retrying beyond the original budget or independently retrying at every layer.</p>`,
      },
      {
        title: "Make a failure visible without exposing inputs",
        body: `<p>Three useful signals are logs, metrics, and traces. A structured log is one event stored with named fields. A metric summarizes events or timings over a population. A trace shows the operations inside one request as timed segments called spans. A request ID helps you correlate individual events. Distributed tracing uses trace context across services to connect spans.</p>
<pre><code>{"request_id":"lab-1","stage":"attempt","outcome":"timeout","elapsed_ms":40}</code></pre>
<p>The lab deliberately emits only four known fields. It records a stable outcome code and avoids printing raw prompts, credentials, full provider responses, or raw exception messages. In real services, generate request IDs in trusted code and choose an explicit retention policy. Group metrics by bounded labels such as outcome or tool name. Grouping metrics by request ID creates a potentially new time series for every request, so use logs or traces for that identifier instead.</p>
<p>Start with request count, success and failure count, and a latency distribution. Inspect the distribution and the operation mix instead of interpreting one average in isolation. An error rate needs an explicit denominator. For example, if two of 20 completed requests failed in a window, the rate is 10% for that window and traffic sample.</p>`,
      },
      {
        title: "Practice a release on your own machine",
        body: `<ol><li>Run the deterministic tests from a clean checkout and confirm the command and required dependencies in your README.</li><li>Start your API on loopback with your development fixture data. Use a health endpoint to check that the process is reachable, and a normal request to check the full path.</li><li>Exercise a denied tool call, a dependency timeout, and a repeated approved request. Inspect the user response and the recorded events.</li><li>Record the release artifact or commit and a known-good revision. Write down exactly how to revert and how to check that the resulting version works. If a database schema changed, account for compatibility with the earlier code.</li><li>Keep configuration and any credentials outside version-controlled source. Record the limits of your lab and the checks you actually ran.</li></ol>
<p>A health probe answers a specific question about a service. A liveness check asks if it runs. A readiness check asks if it can accept traffic. A deeper smoke test may also verify that a model or database call succeeds. Write down the distinction so a single green probe does not hide a broken feature.</p>`,
      },
    ],
    lab: {
      title: "Rehearse a timeout and read the trace",
      steps: [
        "Save the starter as <code>reliable_read.py</code>. The fake dependency and clock simulate delayed and rejected requests locally. Run it with <code>python reliable_read.py</code>.",
        "Implement <code>read</code>. Take an initial time, then calculate an absolute deadline. Before each call, use the smaller of the 40 ms per-attempt cap and the remaining deadline.",
        "Classify timeouts and temporary failures as retriable. Stop immediately on a permanent failure, and stop when the remaining time cannot cover the next delay and any attempt. Record each attempt and the terminal request in telemetry.",
        "Run the release checks. Print the list of structured events for the late call and trace where each millisecond went. The simulated provider exception contains dummy secret-looking text, which stays out of the recorded fields.",
      ],
      starter: fixture + String.raw`def read(client, clock, telemetry, *, request_id, total_ms=100, max_attempts=3):
    # TODO: Limit each wait by the overall deadline.
    # TODO: Retry temporary outcomes within the attempt and time budgets.
    # TODO: Emit safe events at the attempt and request levels.
    raise NotImplementedError("Implement the bounded read")


if __name__ == "__main__":
    check(read)
`,
      solution: fixture + String.raw`def read(client, clock, telemetry, *, request_id, total_ms=100, max_attempts=3):
    start = clock.ms
    deadline = start + total_ms

    def finish(status, value=None):
        telemetry.record(request_id, "request", status, clock.ms - start)
        return {"status": status, "data": value}

    if total_ms < 1 or max_attempts < 1:
        return finish("invalid_budget")

    for attempt in range(max_attempts):
        remaining = deadline - clock.ms
        if remaining <= 0:
            return finish("deadline")

        began = clock.ms
        value = None
        try:
            value = client.fetch(timeout_ms=min(40, remaining))
            outcome = "ok"
        except TimeoutError:
            outcome = "timeout"
        except TemporaryError:
            outcome = "temporary"
        except PermanentError:
            outcome = "permanent"

        telemetry.record(request_id, "attempt", outcome, clock.ms - began)
        if outcome in {"ok", "permanent"}:
            return finish(outcome, value)
        if clock.ms >= deadline:
            return finish("deadline")
        if attempt + 1 == max_attempts:
            return finish("exhausted")
        delay = min(5 * (2 ** min(attempt, 3)), 40)
        if clock.ms + delay >= deadline:
            return finish("deadline")
        clock.ms += delay


if __name__ == "__main__":
    check(read)
`,
      verify: "Run python reliable_read.py. It should print Retry, timeout, deadline, and log-safety checks passed. Print events.events during the late-call check to see attempt times of 40 and 7 ms and a total request time of 52 ms.",
    },
    exercises: [
      {
        prompt: "An operation has 75 ms remaining and each attempt is capped at 40 ms. The first call times out and the delay before the next attempt is 5 ms. What timeout should the second call receive?",
        hint: "Subtract both the first wait and the delay from the original remaining budget.",
        answer: "The second call receives 30 ms. The first wait and delay used 45 ms, leaving 30 ms, which is below the per-attempt cap.",
      },
      {
        prompt: "A production dashboard has one metric label for request_id. What problem can it cause, and where should the ID go instead?",
        hint: "Think about the number of unique values as traffic increases.",
        answer: "Every new request ID can create another time series, making the metric expensive and hard to aggregate. Keep the ID in structured logs or trace context, and use bounded labels such as outcome for metrics.",
      },
      {
        prompt: "A write times out after your service sent it. What should the first recovery check be before trying the operation again?",
        hint: "Did the remote side necessarily stop when the caller stopped waiting?",
        answer: "Check current state or the result associated with the original request ID. If the service supports an idempotency contract and the original request is eligible for a retry, reuse that ID and payload. When the state remains uncertain, surface or reconcile the uncertainty before repeating the effect.",
      },
    ],
    quiz: [
      {prompt: "How much time should you give an attempt if its cap is 40 ms and only 14 ms remain?", options: ["54 ms", "40 ms", "14 ms", "5 ms"], correct: 2, explanation: "The smaller of the per-attempt cap and remaining end-to-end budget is 14 ms."},
      {prompt: "Which lab outcome stops immediately without a retry?", options: ["A temporary dependency error", "A permanent rejection", "An eligible timeout with enough remaining budget", "A retryable failure on the first attempt"], correct: 1, explanation: "Repeating the same permanently invalid request will not recover it. Return a terminal error and fix the input or configuration."},
      {prompt: "Which event field is appropriate to log from the lab?", options: ["A raw upstream exception message", "A token used to authenticate a caller", "The full requesting user's text", "A stable internal outcome code"], correct: 3, explanation: "An internal outcome code supports diagnostics without copying potentially sensitive data from the request or provider."},
      {prompt: "What result provides the clearest local release evidence?", options: ["Passing tests plus a successful normal request and observed failure paths", "A web page that loads once", "An empty error log during startup", "A single successful liveness probe"], correct: 0, explanation: "Run both the normal and failure paths and check their results. Startup and liveness alone cannot establish that the feature works."},
    ],
    resources: [
      {label: "OpenTelemetry signals and context", url: "https://opentelemetry.io/docs/concepts/signals/"},
      {label: "HTTP semantics and idempotent methods", url: "https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2"},
      {label: "Go request deadlines and cancellation", url: "https://pkg.go.dev/context"},
      {label: "Python monotonic time", url: "https://docs.python.org/3/library/time.html#time.monotonic"},
    ],
    deliverable: "A tested reliable_read.py, the three-event trace for the deadline case, and a five-step local release checklist for your capstone.",
  });
}
