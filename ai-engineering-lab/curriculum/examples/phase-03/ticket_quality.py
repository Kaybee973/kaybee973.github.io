"""Audit one small, synthetic v2 delivery. Requires ticket_contract.py and SQLite 3.25+."""
from collections import defaultdict
from contextlib import closing
from hashlib import sha256
import json
from pathlib import Path
import sqlite3

import ticket_contract as contract


def sample():
    rows = [dict(zip(contract.FIELDS, values, strict=True)) for values in [
        ("E1", "A", "access",  1,  2, None),
        ("E2", "B", "access",  3,  3, 0),
        ("E3", "C", "billing", 5,  6, 9),
        ("E4", "D", "billing", 6,  7, None),
        ("E5", "D", "billing", 8, 12, 5),
    ]]
    return rows + [
        rows[2].copy(),
        dict(rows[1], event_id="E6", wait_minutes=False),
        dict(rows[0], event_id="E7", contact="synthetic@example.invalid"),
    ]


def screen(rows):
    """Classify every input position exactly once. Positions start at one."""
    if not isinstance(rows, list) or not rows:
        raise ValueError("expected a nonempty list of decoded rows")
    groups = defaultdict(list)
    quarantine = []
    for position, raw in enumerate(rows, 1):
        try:
            row = contract.normalise(raw, 2)
        except ValueError:
            quarantine.append((position, "schema"))
        else:
            groups[row["event_id"]].append((position, row))

    accepted = []
    repeats = []
    for group in groups.values():
        first = group[0][1]
        if any(row != first for _, row in group):
            quarantine.extend((position, "conflict") for position, _ in group)
        else:
            accepted.append(first)
            repeats.extend(position for position, _ in group[1:])
    if len(accepted) + len(repeats) + len(quarantine) != len(rows):
        raise RuntimeError("unreconciled positions")
    return accepted, sorted(repeats), sorted(quarantine)


def current(rows, cutoff):
    """Choose the latest visible snapshot per ticket from screened rows."""
    latest = {}
    for row in contract.visible(rows, cutoff):
        ticket = row["ticket_id"]
        order = row["event_minute"], row["available_minute"], row["event_id"]
        if ticket not in latest or order > latest[ticket][0]:
            latest[ticket] = order, row
    return [latest[key][1] for key in sorted(latest)]


def profile(rows):
    """Return queue -> (tickets, measured waits, missing waits) for selected tickets."""
    counts = {}
    for row in rows:
        queue = row["queue"]
        total, known, missing = counts.get(queue, (0, 0, 0))
        if row["wait_minutes"] is None:
            missing += 1
        else:
            known += 1
        counts[queue] = total + 1, known, missing
    return counts


QUERY = """
WITH ranked AS (
    SELECT queue, wait_minutes,
           ROW_NUMBER() OVER (
               PARTITION BY ticket_id
               ORDER BY event_minute DESC, available_minute DESC, event_id DESC
           ) AS rank_in_ticket
    FROM observations
    WHERE event_minute <= :cutoff AND available_minute <= :cutoff
)
SELECT queue, COUNT(*), COUNT(wait_minutes), COUNT(*) - COUNT(wait_minutes)
FROM ranked WHERE rank_in_ticket = 1 GROUP BY queue
"""


def sql_profile(rows, cutoff):
    """Compute the same profile independently from the screened history."""
    contract.whole(cutoff)
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("""CREATE TABLE observations (
            event_id TEXT PRIMARY KEY, ticket_id TEXT, queue TEXT,
            event_minute INTEGER, available_minute INTEGER, wait_minutes INTEGER)""")
        db.executemany("""INSERT INTO observations VALUES
            (:event_id, :ticket_id, :queue, :event_minute, :available_minute, :wait_minutes)""", rows)
        return {queue: (total, known, missing) for queue, total, known, missing
                in db.execute(QUERY, {"cutoff": cutoff})}


def fingerprint(value):
    text = json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False)
    return sha256(text.encode("utf-8")).hexdigest()


def audit(rows, cutoff):
    """Return an internal diagnostic for a list of standard JSON values."""
    accepted, repeats, quarantine = screen(rows)
    selected = current(accepted, cutoff)
    counts = profile(selected)
    if counts != sql_profile(accepted, cutoff):
        raise RuntimeError("profile disagreement")
    return {
        "lineage": {
            "contract_version": 2, "cutoff": cutoff,
            "delivery_sha256": fingerprint(rows),
            "contract_sha256": sha256(Path(contract.__file__).read_bytes()).hexdigest(),
            "job_sha256": sha256(Path(__file__).read_bytes()).hexdigest(),
            "accepted_sha256": fingerprint(sorted(accepted, key=lambda r: r["event_id"])),
            "selected_sha256": fingerprint(selected),
            "counts_sha256": fingerprint(counts),
        },
        "received": len(rows), "accepted": len(accepted),
        "repeats": repeats, "quarantine": quarantine, "counts": counts,
    }


def lead_view(report, *, role, issued, now):
    """Illustrate a 30-minute access window. The caller supplies trusted context."""
    contract.whole(issued)
    contract.whole(now)
    if role != "shift_lead" or not issued <= now < issued + 30:
        raise PermissionError("outside approved scope")
    if report["quarantine"] or not report["counts"]:
        raise ValueError("delivery on hold")
    return {"cutoff": report["lineage"]["cutoff"], "counts": report["counts"].copy()}


if __name__ == "__main__":
    delivery = sample()
    check = audit(delivery, 10)
    print(check["received"], check["accepted"], check["repeats"], check["quarantine"])
    print("Internal profile", check["counts"])
    # A separately supplied clean fixture. The bad delivery stays on hold.
    replacement = sample()[:5]
    for minute in (10, 12):
        result = audit(replacement, minute)
        print(lead_view(result, role="shift_lead", issued=20, now=25))
