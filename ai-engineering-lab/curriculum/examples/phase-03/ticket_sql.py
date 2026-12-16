"""Compare a manual shift report with SQLite. Python 3.11+, SQLite 3.37+."""
from contextlib import closing
import sqlite3


QUEUES = (("access", "Ada"), ("billing", "Ben"))
MAX_MINUTE = 9_223_372_036_854_775_807  # Largest SQLite signed integer.
# event_id, ticket_id, queue, event_minute, available_minute, wait_minutes
OBSERVATIONS = (
    ("E1", "T1", "access", 2, 2, 2),
    ("E2", "T2", "access", 4, 4, 0),
    ("E3", "T1", "access", 6, 7, 6),
    ("E4", "T3", "billing", 7, 7, None),
    ("E5", "T1", "access", 6, 12, 12),
)


def manual_report(rows, cutoff):
    """Reference calculation for validated observations from these two queues."""
    latest = {}
    for row in rows:
        event, ticket, queue, happened, available, wait = row
        if available > cutoff:
            continue
        order = (happened, available, event)
        if ticket not in latest or order > latest[ticket][0]:
            latest[ticket] = (order, queue, wait)

    result = []
    for name, owner in QUEUES:
        waits = [wait for _, queue, wait in latest.values() if queue == name]
        known = [wait for wait in waits if wait is not None]
        average = sum(known) / len(known) if known else None
        result.append((name, owner, len(waits), len(known), average))
    return result


SCHEMA = """
CREATE TABLE directory (
    queue TEXT PRIMARY KEY CHECK (queue IN ('access', 'billing')),
    owner TEXT NOT NULL
) STRICT;
CREATE TABLE observations (
    event_id TEXT PRIMARY KEY CHECK (length(event_id) > 0),
    ticket_id TEXT NOT NULL CHECK (length(ticket_id) > 0),
    queue TEXT NOT NULL REFERENCES directory(queue),
    event_minute INTEGER NOT NULL CHECK (event_minute >= 0),
    available_minute INTEGER NOT NULL CHECK (available_minute >= event_minute),
    wait_minutes INTEGER CHECK (wait_minutes >= 0)
) STRICT;
"""


def initialise(db):
    """Use a fresh connection with isolation_level=None and no active transaction."""
    db.execute("PRAGMA foreign_keys = ON")
    if db.execute("PRAGMA foreign_keys").fetchone() != (1,):
        raise RuntimeError("foreign key enforcement unavailable")
    db.executescript(SCHEMA)
    db.executemany("INSERT INTO directory VALUES (?, ?)", QUEUES)


def checked_rows(rows):
    for row in rows:
        if type(row) not in (tuple, list) or len(row) != 6:
            raise ValueError("expected six fields")
        event, ticket, queue, happened, available, wait = row
        if any(type(text) is not str or not text.strip() for text in (event, ticket, queue)):
            raise ValueError("expected nonblank text keys")
        for value in (happened, available, wait):
            if value is not None and (type(value) is not int or not 0 <= value <= MAX_MINUTE):
                raise ValueError("expected nonnegative integer minutes in range")
        yield row


def load_batch(db, rows):
    """Own a single transaction. Call outside any other transaction."""
    db.execute("BEGIN")
    try:
        db.executemany(
            "INSERT INTO observations VALUES (?, ?, ?, ?, ?, ?)", checked_rows(rows)
        )
        db.execute("COMMIT")
    except BaseException:
        if db.in_transaction:
            db.execute("ROLLBACK")
        raise


HISTORY = """
SELECT d.queue, d.owner, COUNT(o.event_id), COUNT(o.wait_minutes), AVG(o.wait_minutes)
FROM directory AS d
LEFT JOIN observations AS o
  ON o.queue = d.queue AND o.available_minute <= ?
GROUP BY d.queue, d.owner
ORDER BY d.queue
"""

LATEST = """
WITH ranked AS (
    SELECT event_id, ticket_id, queue, wait_minutes,
           ROW_NUMBER() OVER (
               PARTITION BY ticket_id
               ORDER BY event_minute DESC, available_minute DESC, event_id DESC
           ) AS position
    FROM observations
    WHERE available_minute <= ?
)
SELECT d.queue, d.owner, COUNT(r.event_id), COUNT(r.wait_minutes), AVG(r.wait_minutes)
FROM directory AS d
LEFT JOIN ranked AS r
  ON r.queue = d.queue AND r.position = 1
GROUP BY d.queue, d.owner
ORDER BY d.queue
"""


def report(db, cutoff, *, history=False):
    if type(cutoff) is not int or not 0 <= cutoff <= MAX_MINUTE:
        raise ValueError("expected a nonnegative cutoff in range")
    return db.execute(HISTORY if history else LATEST, (cutoff,)).fetchall()


LOOKUP = """
SELECT event_id FROM observations
WHERE queue = ? AND available_minute <= ?
ORDER BY available_minute, event_id
"""
INDEX = "CREATE INDEX by_queue_time ON observations(queue, available_minute, event_id)"


def lookup_plan(db, queue, cutoff):
    plan = db.execute("EXPLAIN QUERY PLAN " + LOOKUP, (queue, cutoff))
    return [row[3] for row in plan]


def main():
    with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
        initialise(db)
        load_batch(db, OBSERVATIONS)
        for cutoff in (5, 10, 12):
            current = report(db, cutoff)
            if current != manual_report(OBSERVATIONS, cutoff):
                raise RuntimeError("latest report differs from hand calculation")
            print("Minute", cutoff)
            print("History", report(db, cutoff, history=True))
            print("Latest ", current)
        print("Before", lookup_plan(db, "access", 10))
        db.execute(INDEX)
        print("After ", lookup_plan(db, "access", 10))
        print("IDs", db.execute(LOOKUP, ("access", 10)).fetchall())


if __name__ == "__main__":
    main()
