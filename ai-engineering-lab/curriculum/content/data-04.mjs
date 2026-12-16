export const lesson = {
  id: "data-quality",
  title: "Data Quality, Lineage and Privacy",
  prerequisites: [
    "Recall the six fields and the distinction between unknown and zero in 3.1. Revisit the replay policy and two clocks in 3.3.",
    "Use a Python dictionary to group records. For the comparison, recall how COUNT and ROW_NUMBER work in 3.2."
  ],
  objectives: [
    "Profile an export by queue, account for missing waits and explain which claims the measurements support.",
    "Separate an exact repeat from an invalid row or a conflicting event. Reconcile every input position before release.",
    "Trace an output back to the data, rules and time boundary that produced it, then test for future information.",
    "Design a limited view for a shift lead and explain how access and retention decisions affect reproducibility."
  ],
  html: `
<h2 id="quality-profile">Can the shift lead rely on this comparison?</h2>
<p>The staffing desk wants to move one person from access to billing. Its dashboard shows an average wait of zero minutes for access and nine minutes for billing. A colleague suggests training a router on last month's reports. Before treating those numbers as evidence of service quality, find out who contributed to them, what the team knew at the time and whether the report is safe to share.</p>
<p><strong>Profiling</strong> means measuring the contents of a dataset before deciding how to use it. Start by naming the population you intend to describe. Our first question concerns tickets visible at minute 10, one observation per ticket. This is a fresh synthetic shift with a common UTC origin. The feed can include tickets already open at the start. Each duration measures the whole wait for the first reply, which can include time before the shift.</p>
<table>
  <caption>One eligible snapshot per ticket at minute 10</caption>
  <thead><tr><th scope="col">Ticket</th><th scope="col">Queue</th><th scope="col">Last eligible event</th><th scope="col">Recorded wait (minutes)</th></tr></thead>
  <tbody>
    <tr><th scope="row">A</th><td>access</td><td>E1</td><td>unknown</td></tr>
    <tr><th scope="row">B</th><td>access</td><td>E2</td><td>0</td></tr>
    <tr><th scope="row">C</th><td>billing</td><td>E3</td><td>9</td></tr>
    <tr><th scope="row">D</th><td>billing</td><td>E4</td><td>unknown</td></tr>
  </tbody>
</table>
<p>Read down the duration column. A lacks a measurement. B was answered immediately. C has a nine-minute wait. D lacks a measurement. This gives four tickets, two measured and two unknown. The <strong>missing fraction</strong> is the number of unknown waits divided by the number of tickets under consideration. Here that is 2 ÷ 4 = 0.5. Multiply by 100 to express the fraction as 50%. Coverage uses the measured count in the numerator and the same total in the denominator. Coverage is also 50% here. If there are no tickets at all, the denominator is zero and both rates are undefined.</p>
<p>Repeat for each queue. Access has two tickets and one measurement. Its measured total of 0 divided by one observation gives 0 minutes. Billing has two tickets and one measurement. Its 9 divided by 1 gives 9 minutes. Across queues the measured sum is 0 + 9 = 9 minutes. Divide by the two measurements to obtain 4.5 minutes. Dividing by four would silently assign both unknowns a zero.</p>
<p>Can the difference reverse? Suppose A's eventual wait is 30 minutes and D's is 5. Then access would average (30 + 0) ÷ 2 = 15 minutes and billing would average (9 + 5) ÷ 2 = 7 minutes. This is a possible completion of the table. It illustrates why the observed gap alone gives weak evidence for reallocating staff. A production team could follow comparable groups to completion, check delays in reporting and measure the effects of staffing before acting.</p>
<p><strong>Missingness</strong> describes which values are absent and under what circumstances. A recording bug that affects one queue and a first reply still in progress can both produce an empty duration. Long waits may be especially likely to remain unobserved at the cutoff. An average of completed cases can therefore look reassuring even on a very slow shift. Compare by queue, hour and source version. An overall rate can hide a broken source. For instance, 90 fully measured access tickets and ten unmeasured billing tickets yield 90 ÷ 100 = 90% coverage overall and zero coverage for billing.</p>
<p>Write a first profile without a library. The input below is a list of validated durations from the selected tickets. Every value enters exactly one of two counts. The total should equal their sum. Such a condition, intended to hold every time the algorithm finishes, is an <strong>invariant</strong>.</p>
<pre><code>waits = [None, 0, 9, None]
known = 0
missing = 0
for wait in waits:
    if wait is None:
        missing += 1
    else:
        known += 1
print(len(waits), known, missing)   # 4 2 2</code></pre>
<p>Trace the pairs of counts from (0, 0) through (0, 1), (1, 1), (2, 1) and (2, 2). A test using <code>if wait</code> would mistake zero for an absence. Extend the profile to include the number of distinct IDs, minimum and maximum measured durations, common categories and counts beyond the expected time range. Compare with the contract and with similar earlier shifts. An extreme duration calls for investigation. It may be the exact service failure the lead needs to see.</p>

<h2 id="quality-quarantine">Account for the original eight positions</h2>
<p>The four selected tickets came from a larger file. Here are the positions in delivery order before screening. The version 2 contract from <a href="?lesson=data-contracts#contract-missing">lesson 3.1</a> allows an explicit null wait and requires every field. This audit examines a bounded export that may include exact retries as in <a href="?lesson=data-ingestion#ingest-grain">lesson 3.3</a>. A new, separately identified observation may describe the same ticket.</p>
<table>
  <caption>Submitted observations. The two clocks are minutes after the shift origin.</caption>
  <thead><tr><th scope="col">Position</th><th scope="col">Event</th><th scope="col">Ticket</th><th scope="col">Queue</th><th scope="col">Occurred</th><th scope="col">Available</th><th scope="col">Wait (min)</th></tr></thead>
  <tbody>
    <tr><th scope="row">1</th><td>E1</td><td>A</td><td>access</td><td>1</td><td>2</td><td>unknown</td></tr>
    <tr><th scope="row">2</th><td>E2</td><td>B</td><td>access</td><td>3</td><td>3</td><td>0</td></tr>
    <tr><th scope="row">3</th><td>E3</td><td>C</td><td>billing</td><td>5</td><td>6</td><td>9</td></tr>
    <tr><th scope="row">4</th><td>E4</td><td>D</td><td>billing</td><td>6</td><td>7</td><td>unknown</td></tr>
    <tr><th scope="row">5</th><td>E5</td><td>D</td><td>billing</td><td>8</td><td>12</td><td>5</td></tr>
    <tr><th scope="row">6</th><td>E3</td><td>C</td><td>billing</td><td>5</td><td>6</td><td>9</td></tr>
    <tr><th scope="row">7</th><td>E6</td><td>B</td><td>access</td><td>3</td><td>3</td><td>False</td></tr>
    <tr><th scope="row">8</th><td>E7</td><td>A</td><td>access</td><td>1</td><td>2</td><td>unknown, extra contact field</td></tr>
  </tbody>
</table>
<p>A <strong>schema check</strong> tests the structure and types of a record. Also check allowed categories, clock ordering and ranges. A <strong>quarantine</strong> holds suspect inputs apart from the approved dataset until the producer or reviewer resolves them. Our internal diagnostic keeps their original position and a reason code. A reviewer with appropriate access can look them up in the identified source version. The diagnostic deliberately avoids copying an unexpected field into an ordinary log.</p>
<figure><pre>8 positions
  ├─ 2 fail schema checks → hold positions 7 and 8
  └─ 6 valid positions
       ├─ 1 exact repeat → position 6
       └─ 5 accepted events
            ├─ 1 available later → E5
            └─ 4 visible at minute 10 → A, B, C, D</pre>
<figcaption>First reconcile delivery positions. Then select events eligible for the decision. A valid late event remains in the history.</figcaption></figure>
<p>Check position 7 carefully. A Boolean fails the exact integer rule. In Python, <code>False == 0</code> evaluates to True. Comparing the values before validating their types could let a malformed copy pass as a replay. Position 8 adds a field outside the agreement. Position 6 has the same ID and the same valid values as position 3. Keep one copy. The total reconciles to 5 accepted + 1 extra copy + 2 quarantined = 8 positions.</p>
<p>Now imagine a ninth position containing E3 with a wait of 1. Which value should survive? Arrival order offers no authority to overwrite an existing event. In this exercise all three valid E3 positions would enter quarantine for conflict, including the two matching ones. The new counts are 4 accepted + 0 repeats + 5 quarantined = 9. The producer must explain the conflict. An independently identified correction can be legitimate when its timing and meaning are documented.</p>
<p>Save <a href="./examples/phase-03/ticket_contract.py" download>ticket_contract.py</a>, <a href="./examples/phase-03/ticket_quality.py" download>ticket_quality.py</a> and <a href="./examples/phase-03/test_ticket_quality.py" download>test_ticket_quality.py</a> in the same folder. Use Python 3.11 or newer with SQLite 3.25 or newer. This exercise uses the standard library. The Parquet function in the contract module is only imported into use when called.</p>
<pre><code>python ticket_quality.py
python -m unittest -v test_ticket_quality</code></pre>
<p>Try these snippets in one Python session in that folder. The script's first line confirms your reconciliation. The following statements let you inspect the same steps directly.</p>
<pre><code>from ticket_quality import sample, screen, current, profile, sql_profile, audit, lead_view

raw = sample()
events, repeats, holds = screen(raw)
print(len(raw), len(events), repeats, holds)
# 8 5 [6] [(7, 'schema'), (8, 'schema')]</code></pre>
<p>In <code>screen</code>, <code>enumerate(rows, 1)</code> gives human-readable positions starting at one. The normaliser raises ValueError on a contract failure. The exception handler records that position. Valid rows enter a dictionary of lists keyed by event ID. A second pass compares every member of each group with the first. A conflict reclassifies the entire group in one step. Retaining all positions makes this straightforward but memory grows with file size. A large ingestion job could stage the positions in an indexed table and classify groups within a transaction before publishing a new version.</p>
<p>A <strong>release gate</strong> is a condition that must hold before a result can be used for a specified purpose. Our policy allows a restricted diagnostic on valid observations but holds the lead's view whenever quarantine contains a position or there are no visible tickets. This protects the lead from receiving a partial report as complete. Other applications may publish a clearly labelled partial view under an agreed policy. A missing duration allowed by the contract still affects interpretation even when every row passes validation.</p>

<h2 id="quality-lineage">Which version produced the numbers?</h2>
<p>The producer supplies a corrected export. Overwriting the previous filename would make it hard to explain why yesterday's report was held. Give each delivery a version that refers to fixed content. Record the relationship between the data, the transformation and the result. <strong>Lineage</strong> lets you trace an output backwards to its inputs and ask which downstream outputs a source error might affect. In the <a href="https://www.w3.org/TR/prov-dm/">W3C provenance model</a>, the delivery and report are entities, screening is an activity, and the team responsible for the run can be recorded as an agent.</p>
<pre>delivery v17 → screen → accepted events → select at 10 → queue counts
                  ↓          ↑                 ↑
              hold list   contract v2       cutoff rule
delivery v18 → new run with its own recorded input and outcome</pre>
<p>The schema version describes the decoder to use. The dataset version identifies a particular collection of rows. Two datasets can satisfy schema version 2 while containing different waits. Keep both identifiers. For a reproducible run, also record the code revision, parameters, time origin, software environment and a retrievable reference to each approved input. The example implements a subset of this record in <code>audit</code>. Lesson 3.5 adds a dataset manifest.</p>
<pre><code>first = audit(raw, 10)["lineage"]
second = audit(raw, 12)["lineage"]
print(first["delivery_sha256"] == second["delivery_sha256"])  # True
print(first["selected_sha256"] == second["selected_sha256"])  # False</code></pre>
<p>A <strong>digest</strong> is a short fixed-length fingerprint. The program uses <a href="https://docs.python.org/3/library/hashlib.html">SHA-256</a> on JSON encoded with sorted dictionary keys and consistent separators. The input is already decoded. For this exercise a change in spacing in the original JSON may leave this fingerprint unchanged. Record a separate digest of raw bytes when exact file reproduction matters. The delivery fingerprint preserves list order because positions matter for quarantine. Accepted rows are sorted by event ID before hashing so an order change alone leaves that fingerprint unchanged.</p>
<p>Follow the first difference. If delivery changes but accepted events match, inspect order, repeats and rejected rows. If accepted events match but selected rows change, compare cutoff and selection code. An unchanged summary can conceal a change of ticket membership. Digests help locate the change. Rebuilding still requires the inputs. A digest of an identifier also gives no guarantee of anonymity. Treat the lineage record as internal evidence and govern its access and lifetime.</p>

<h2 id="quality-cutoff">What could the router actually see?</h2>
<p><strong>Point-in-time correctness</strong> requires that every value for a historical decision could have been used by the serving system at that moment. <strong>Leakage</strong> occurs when information that would have been unavailable influences the prediction or evaluation. A retrospective report may legitimately use a later correction. A historical feature used to simulate a live decision must respect its original information boundary.</p>
<pre>Ticket D
minute 6    minute 7    minute 8    minute 10     minute 12
E4 occurs → E4 visible  E5 occurs   decide here   E5 visible
            unknown                 use E4        wait = 5</pre>
<p>At minute 10, E5 passes the occurrence check, since 8 ≤ 10. It fails the availability check, since 12 exceeds 10. E4 passes both. Choosing the latest occurrence first would choose E5. Dropping it afterwards would remove D entirely. Filter both clocks first. Then choose the greatest event minute, breaking ties by later availability and finally by the greatest event ID in text order. This final tie rule makes the exercise reproducible. If simultaneous facts disagree in practice, check whether the producer defines a reliable ordering or requires investigation.</p>
<pre><code>for cutoff in (10, 12):
    selected = current(events, cutoff)
    print([row["event_id"] for row in selected])
    print(profile(selected))
    print(sql_profile(events, cutoff) == profile(selected))</code></pre>
<p>At 10 the event list is E1, E2, E3, E4. At 12 the last entry changes to E5. At minute 12 billing has two measured waits and zero missing. Its recorded mean is now (9 + 5) ÷ 2 = 7 minutes. Overall one ticket out of four still lacks a wait, so missingness is 1 ÷ 4 × 100 = 25%. The decline from 50% to 25% is 25 percentage points. The team gained a measurement. The change alone supplies no evidence that anyone worked faster.</p>
<p>The reference loop visits visible rows and keeps the greatest ordering tuple per ticket. For each chosen ticket, <code>profile</code> retrieves three counters for that queue, starting at (0, 0, 0). It always increments the total and increments exactly one of measured or missing. If a new queue raises an unpacking error, check that the default tuple contains all three counters. A faulty two-value default can pass tests using only prepopulated queues.</p>
<p>For an independent check, SQLite ranks the screened history and groups the winners. The filter inside the common table expression determines the rows ranked by the window function. The outer query counts those at position one. Here is the aggregation step from <code>QUERY</code>.</p>
<pre><code>SELECT queue, COUNT(*), COUNT(wait_minutes), COUNT(*) - COUNT(wait_minutes)
FROM ranked WHERE rank_in_ticket = 1 GROUP BY queue</code></pre>
<p><code>COUNT(*)</code> includes every selected ticket and <code>COUNT(wait_minutes)</code> includes every non-null duration, including zero. Subtraction supplies the missing count. Both comparisons should print True. A disagreement stops the audit. For large histories, ranking may require sorting, while the manual loop stores one winner per ticket after filtering. The reference also materialises a list of visible rows and sorts ticket keys for stable output. Inspect the query plan and measure memory before selecting an implementation. See <a href="https://www.sqlite.org/lang_aggfunc.html">SQLite aggregate rules</a> and <a href="https://www.sqlite.org/windowfunctions.html">window functions</a>.</p>
<p>Test with a deliberately changed future record. A different wait on E5 must leave the minute 10 result unchanged. Apply the same test to related tables. A queue owner assigned today can leak into a report about last month if the join uses only today's directory. Store the historical assignment and when the system knew it. Even a perfect event filter cannot repair a value overwritten in place with no change history.</p>

<h2 id="quality-scope">Who needs the report, and for how long?</h2>
<p>The lead needs queue-level coverage at the chosen cutoff. A data steward investigating an unexpected field needs its restricted source locator. Neither job requires sending the full export to the entire team. <strong>Access scope</strong> defines the permitted people or services, actions, data, purpose and time window. <strong>Data minimisation</strong> means collecting and sharing only the fields needed for that purpose. Start with an explicit list of approved outputs so a new contact field cannot automatically appear in a report.</p>
<table>
  <caption>Illustrative decisions for this synthetic exercise</caption>
  <thead><tr><th scope="col">Use</th><th scope="col">Permitted information</th><th scope="col">End of use</th></tr></thead>
  <tbody>
    <tr><th scope="row">Lead reviews coverage</th><td>Cutoff and queue counts on a cleared delivery</td><td>View expires 30 minutes after issue</td></tr>
    <tr><th scope="row">Steward investigates</th><td>Version, position and reason, with separate permission to inspect the source</td><td>Close the case and enforce the approved retention schedule</td></tr>
    <tr><th scope="row">Learner debugs</th><td>Synthetic records with the same failing shape</td><td>Remove temporary working copies after practice</td></tr>
  </tbody>
</table>
<pre><code>replacement = sample()[:5]   # simulate a fresh, producer-approved delivery
report = audit(replacement, 10)
print(lead_view(report, role="shift_lead", issued=20, now=49))
# {'cutoff': 10, 'counts': {'access': (2, 1, 1), 'billing': (2, 1, 1)}}</code></pre>
<p>The replacement is a separate fixture. In a real investigation, establish why the missing positions were invalid or redundant and obtain the corrected version from its owner. Deleting suspect records yourself could hide a real ticket. Here the issued minute is 20. Add 30 to get 50. The lower endpoint is included and the upper endpoint excluded. Minute 49 is allowed and minute 50 is denied. The decision cutoff of 10 describes the data. The issue and expiry times govern access.</p>
<p><code>lead_view</code> demonstrates policy logic. Its role, issue time, report and current time must come from trusted systems. A real service authenticates callers, checks permissions on every read and controls the files underneath. Anyone with the original file can inspect it directly. A view containing counts can also reveal information if a queue has a single known member or if comparing successive views isolates one person. For real reports, assess the audience and combine or withhold groups when needed. The two-ticket groups here are synthetic.</p>
<p><strong>Retention</strong> governs how long information is kept. Expiring a link can stop a later read while downloaded copies still exist. Assign an owner, a starting event, a permitted duration and an action for expiry. Track derived exports, logs, quarantine records and backups, then verify what happened to each copy. If a file must be removed, record the resulting limits on reproducibility. A retained digest cannot recover deleted rows. The times above are teaching assumptions. For a broader approach to managing risks throughout data processing, see the <a href="https://www.nist.gov/privacy-framework">NIST Privacy Framework</a>.</p>

<h2 id="quality-practice">Practice and revision</h2>
<ol>
  <li>Predict the profile at minute 6. Which ticket is absent, and what is the denominator for billing coverage?</li>
  <li>In a local copy, change the missing check in <code>profile</code> to <code>if not row["wait_minutes"]</code>. Run the tests. Trace the first incorrect counter update, repair it and rerun.</li>
  <li>Change E5's wait from 5 to 8. Compare delivery, accepted, selected and counts fingerprints at minutes 10 and 12 against the original run for each minute. Explain which digest could hide a wrong wait.</li>
  <li>Propose a response to a request for every raw rejected row in a shared debugging channel. Include an alternative that reproduces the error, a responsible person and a check at expiry.</li>
</ol>
<details><summary>Compare your investigation with the worked response</summary>
<p>A, B and C are visible at 6. D first becomes visible at 7. Billing has one measured ticket out of one, giving 100% coverage among visible tickets. Access has one out of two. The faulty truth test classifies B's zero as missing, so access appears to have no measurements. Restoring <code>is None</code> repairs the disagreement with SQLite.</p>
<p>Changing E5 alters the delivery and accepted fingerprints at both cutoffs. Only the minute 12 selection changes. Both 5 and 8 are observed values, so the counts stay equal at both cutoffs. Compare selected values as well as totals. The measured billing mean at 12 changes from 7 to (9 + 8) ÷ 2 = 8.5 minutes.</p>
<p>One defensible response gives the team a fabricated row with an extra contact field, the contract version, the error category and a failing test. A designated steward investigates the real source through a restricted locator. At expiry the owner checks that access has ended and that temporary extracts were removed according to policy. Award one point each for a reproducible example, limited exposure, a named owner and an explicit expiry check.</p>
</details>
<p><strong>Revision sheet.</strong> State the population and denominator. Reconcile accepted, repeated and quarantined inputs. Preserve the approved version and transformation trail. Filter on availability before ranking. Test a future change. Limit what each reader can see and specify when each copy expires.</p>
`
};
