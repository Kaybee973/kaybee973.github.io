"""Rebuild a small feature dataset from synthetic support snapshots. Python 3.11+."""
import argparse
from collections import Counter
from contextlib import closing
from hashlib import sha256
import json
from pathlib import Path
import platform
import sqlite3
from tempfile import TemporaryDirectory

import pandas as pd


EVENT_FIELDS = ("event_id", "ticket_id", "queue", "event_minute", "available_minute", "wait_minutes")
EVENTS = [dict(zip(EVENT_FIELDS, values, strict=True)) for values in [
    ("e01", "A", "access",  3,  4, None),
    ("e02", "A", "access",  8, 10, 5),
    ("e03", "A", "billing", 9, 12, 6),
    ("e04", "B", "billing", 13, 13, 0),
    ("e05", "C", "access", 17, 18, 4),
    ("e06", "C", "billing", 17, 19, None),
    ("e07", "C", "access", 16, 20, 3),
    ("e08", "D", "billing", 27, 30, 8),
    ("e09", "D", "access", 31, 31, 9),
]]
DECISIONS = [
    {"ticket_id": "A", "cutoff_minute": 10},
    {"ticket_id": "B", "cutoff_minute": 19},
    {"ticket_id": "C", "cutoff_minute": 20},
    {"ticket_id": "D", "cutoff_minute": 30},
]
ORDER = ("event_minute", "available_minute", "event_id")
SPLITS = ("train", "validation", "test")


def check_minute(value):
    if type(value) is not int or not 0 <= value < 2 ** 63:
        raise ValueError("expected a nonnegative signed 64-bit minute value")


def validate(events, decisions):
    for rows, fields, key in [(events, EVENT_FIELDS, "event_id"),
                              (decisions, ("ticket_id", "cutoff_minute"), "ticket_id")]:
        if not isinstance(rows, list) or not rows:
            raise ValueError("expected a nonempty list")
        seen = set()
        for row in rows:
            if not isinstance(row, dict) or set(row) != set(fields):
                raise ValueError("unexpected fields")
            for field in {"ticket_id", key}:
                value = row[field]
                if not isinstance(value, str) or not value.isascii() or not value.isalnum():
                    raise ValueError("expected an ASCII alphanumeric identifier")
            if row[key] in seen:
                raise ValueError(f"duplicate {key}")
            seen.add(row[key])
    for event in events:
        if event["queue"] not in ("access", "billing"):
            raise ValueError("unknown queue")
        check_minute(event["event_minute"])
        check_minute(event["available_minute"])
        if event["event_minute"] > event["available_minute"]:
            raise ValueError("snapshot available before observation")
        if event["wait_minutes"] is not None:
            check_minute(event["wait_minutes"])
    for decision in decisions:
        check_minute(decision["cutoff_minute"])


def checked_output(rows, decisions):
    expected = sorted((d["cutoff_minute"], d["ticket_id"]) for d in decisions)
    if [(r["cutoff_minute"], r["ticket_id"]) for r in rows] != expected:
        raise ValueError("expected one ordered row per decision with visible history")
    return rows


def manual_features(events, decisions):
    """Reference loop. Deliberately scan the small fixture for each decision."""
    validate(events, decisions)
    rows = []
    for decision in sorted(decisions, key=lambda d: (d["cutoff_minute"], d["ticket_id"])):
        cutoff = decision["cutoff_minute"]
        visible = [
            e for e in events if e["ticket_id"] == decision["ticket_id"]
            and e["event_minute"] <= cutoff and e["available_minute"] <= cutoff
        ]
        if not visible:
            raise ValueError("decision has no visible history")
        latest = max(visible, key=lambda e: (e["event_minute"], e["available_minute"], e["event_id"]))
        rows.append({
            **decision, "event_id": latest["event_id"], "queue": latest["queue"],
            "wait_minutes": latest["wait_minutes"], "visible_count": len(visible),
            "age_minutes": cutoff - latest["event_minute"],
        })
    return checked_output(rows, decisions)


QUERY = """
WITH ranked AS (
    SELECT ticket_id, cutoff_minute, event_id, queue, wait_minutes,
           COUNT(*) OVER (PARTITION BY ticket_id) AS visible_count,
           cutoff_minute - event_minute AS age_minutes,
           ROW_NUMBER() OVER (
               PARTITION BY ticket_id
               ORDER BY event_minute DESC, available_minute DESC, event_id DESC
           ) AS position
    FROM events JOIN decisions USING (ticket_id)
    WHERE event_minute <= cutoff_minute AND available_minute <= cutoff_minute
)
SELECT ticket_id, cutoff_minute, event_id, queue, wait_minutes, visible_count, age_minutes
FROM ranked WHERE position = 1
ORDER BY cutoff_minute, ticket_id
"""


def sql_features(events, decisions):
    validate(events, decisions)
    with closing(sqlite3.connect(":memory:")) as db:
        db.row_factory = sqlite3.Row
        db.execute("""CREATE TABLE events (
            event_id TEXT PRIMARY KEY, ticket_id TEXT, queue TEXT,
            event_minute INTEGER, available_minute INTEGER, wait_minutes INTEGER)""")
        db.execute("CREATE TABLE decisions (ticket_id TEXT PRIMARY KEY, cutoff_minute INTEGER)")
        db.executemany("""INSERT INTO events VALUES
            (:event_id, :ticket_id, :queue, :event_minute, :available_minute, :wait_minutes)""", events)
        db.executemany("INSERT INTO decisions VALUES (:ticket_id, :cutoff_minute)", decisions)
        return checked_output([dict(row) for row in db.execute(QUERY)], decisions)


def pandas_features(events, decisions):
    validate(events, decisions)
    columns = {name: [e[name] for e in events] for name in EVENT_FIELDS}
    # Construct nullable integers before frame inference can round a large value to float.
    columns["wait_minutes"] = pd.array(columns["wait_minutes"], dtype="Int64")
    frame = pd.DataFrame(columns).merge(pd.DataFrame(decisions), on="ticket_id", validate="many_to_one")
    visible = frame.loc[(frame.event_minute <= frame.cutoff_minute)
                        & (frame.available_minute <= frame.cutoff_minute)].copy()
    visible["visible_count"] = visible.groupby("ticket_id")["event_id"].transform("size")
    visible["age_minutes"] = visible.cutoff_minute - visible.event_minute
    latest = visible.sort_values(list(ORDER)).drop_duplicates("ticket_id", keep="last")
    latest = latest.sort_values(["cutoff_minute", "ticket_id"])
    rows = latest.drop(columns=["event_minute", "available_minute"]).to_dict("records")
    return checked_output(rows, decisions)


def encode(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False).encode("utf-8")


def digest(value):
    return sha256(encode(value)).hexdigest()


def build(events, decisions, validation_start=20, test_start=30):
    check_minute(validation_start)
    check_minute(test_start)
    if validation_start >= test_start:
        raise ValueError("split boundaries must increase")
    rows = manual_features(events, decisions)
    for implementation in (sql_features, pandas_features):
        if encode(rows) != encode(implementation(events, decisions)):
            raise ValueError(f"feature mismatch in {implementation.__name__}")
    for row in rows:
        cutoff = row["cutoff_minute"]
        if cutoff < validation_start:
            row["split"] = "train"
        elif cutoff < test_start:
            row["split"] = "validation"
        else:
            row["split"] = "test"
    counts = Counter(row["split"] for row in rows)
    if set(counts) != set(SPLITS):
        raise ValueError("empty split")
    manifest = {
        "contract": "support-snapshots-v2",
        "source_sha256": sha256(Path(__file__).read_bytes()).hexdigest(),
        "runtime": {"python": platform.python_version(), "sqlite": sqlite3.sqlite_version,
                    "pandas": pd.__version__},
        "events_sha256": digest(sorted(events, key=lambda e: e["event_id"])),
        "decisions_sha256": digest(sorted(decisions, key=lambda d: d["ticket_id"])),
        "rows_sha256": digest(rows),
        "validation_start": validation_start, "test_start": test_start,
        "events": len(events), "decisions": len(decisions), "split_counts": dict(counts),
        "missing_waits": sum(row["wait_minutes"] is None for row in rows),
    }
    return {"rows": rows, "manifest": manifest}


def publish(destination, events, decisions, **settings):
    """One local writer. Replace the entire JSON bundle only after validation."""
    bundle = build(events, decisions, **settings)
    payload = encode(bundle) + b"\n"
    with TemporaryDirectory(dir=destination.parent) as folder:
        temporary = Path(folder) / "bundle.json"
        temporary.write_bytes(payload)
        temporary.replace(destination)
    return bundle["manifest"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="local JSON bundle to create or replace")
    args = parser.parse_args()
    if args.output.suffix != ".json":
        parser.error("choose a .json output path")
    print(json.dumps(publish(args.output, EVENTS, DECISIONS), indent=2, sort_keys=True))
