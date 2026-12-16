"""Ingest one append-only ticket feed. Python 3.11+, SQLite 3.24+."""
from contextlib import closing, contextmanager
import sqlite3


FIELDS = ("event_id", "ticket_id", "queue", "event_minute", "available_minute", "wait_minutes")
ALLOWANCE = 5  # Minutes behind the largest event time observed so far.
MAX_INTEGER = 2**63 - 1  # Largest integer storable in a signed SQLite INTEGER.


def validate(row):
    """Prefer explicit rejection to silent coercion of the source values."""
    if type(row) is not dict or set(row) != set(FIELDS):
        raise ValueError("expected the six event fields")
    for field in ("event_id", "ticket_id"):
        value = row[field]
        if type(value) is not str or not value.isascii() or not value.isalnum():
            raise ValueError("expected an ASCII alphanumeric identifier")
    if row["queue"] not in ("access", "billing"):
        raise ValueError("unexpected queue")
    for field in ("event_minute", "available_minute", "wait_minutes"):
        value = row[field]
        if field == "wait_minutes" and value is None:
            continue
        if type(value) is not int or not 0 <= value <= MAX_INTEGER:
            raise ValueError(f"invalid {field}")
    if row["available_minute"] < row["event_minute"]:
        raise ValueError("availability precedes observation")
    return tuple(row[field] for field in FIELDS)


def stage(committed, page):
    """Manual model for one page of dictionaries. Copy before changing state."""
    candidate = committed.copy()
    for row in page:
        values = validate(row)
        key = values[0]
        if key in candidate and candidate[key] != values:
            raise ValueError("conflicting event")
        candidate[key] = values
    return candidate


class ScriptedSource:
    """Positions start at 1. A read after zero starts at the first record."""

    def __init__(self, records, page_size=2, timeouts=None):
        if type(page_size) is not int or page_size < 1:
            raise ValueError("page_size must be a positive integer")
        self.page_size = page_size
        self._records = []
        for row in records:
            self.append(row)
        self.timeouts = dict(timeouts or {})
        self.calls = []

    def append(self, row):
        self._records.append(row.copy() if isinstance(row, dict) else row)

    def end_position(self):
        return len(self._records)

    def fetch(self, after, through):
        self.calls.append((after, through))
        if self.timeouts.get(after, 0) > 0:
            self.timeouts[after] -= 1
            raise TimeoutError("scripted read timed out")
        stop = min(after + self.page_size, through)
        return list(enumerate(self._records[after:stop], start=after + 1))


@contextmanager
def transaction(conn):
    """One top-level SQLite transaction on a dedicated idle connection."""
    if conn.in_transaction:
        raise ValueError("use a dedicated connection with no open transaction")
    conn.execute("BEGIN IMMEDIATE")
    try:
        yield
        conn.execute("COMMIT")
    except BaseException:
        if conn.in_transaction:
            conn.execute("ROLLBACK")
        raise


def setup(conn):
    with transaction(conn):
        conn.execute("""
            CREATE TABLE IF NOT EXISTS ingested_events (
                event_id TEXT PRIMARY KEY NOT NULL,
                ticket_id TEXT NOT NULL,
                queue TEXT NOT NULL,
                event_minute INTEGER NOT NULL,
                available_minute INTEGER NOT NULL,
                wait_minutes INTEGER,
                first_position INTEGER NOT NULL UNIQUE,
                late INTEGER NOT NULL CHECK (late IN (0, 1))
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS feed_state (
                feed INTEGER PRIMARY KEY CHECK (feed = 1),
                consumed INTEGER NOT NULL,
                peak INTEGER
            )
        """)
        conn.execute("""
            INSERT INTO feed_state VALUES (1, 0, NULL)
            ON CONFLICT(feed) DO NOTHING
        """)


def checkpoint(conn):
    return conn.execute("SELECT consumed FROM feed_state WHERE feed=1").fetchone()[0]


def watermark(conn):
    peak = conn.execute("SELECT peak FROM feed_state WHERE feed=1").fetchone()[0]
    return None if peak is None else peak - ALLOWANCE


def read_events(conn):
    rows = conn.execute("""
        SELECT event_id, ticket_id, queue, event_minute, available_minute, wait_minutes
        FROM ingested_events ORDER BY first_position
    """)
    return [dict(zip(FIELDS, row)) for row in rows]


def late_event_ids(conn):
    return [row[0] for row in conn.execute("""
        SELECT event_id FROM ingested_events WHERE late=1 ORDER BY first_position
    """)]


def save_page(conn, after, page):
    """Validate and commit the page and its new position together."""
    with transaction(conn):
        consumed, peak = conn.execute(
            "SELECT consumed, peak FROM feed_state WHERE feed=1"
        ).fetchone()
        if consumed != after:
            raise ValueError("stale checkpoint")
        added = 0
        for position, row in page:
            if type(position) is not int or position != consumed + 1:
                raise ValueError("nonconsecutive position")
            values = validate(row)
            minute = row["event_minute"]
            late = peak is not None and minute < peak - ALLOWANCE
            result = conn.execute("""
                INSERT INTO ingested_events
                (event_id, ticket_id, queue, event_minute, available_minute,
                 wait_minutes, first_position, late)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(event_id) DO NOTHING
            """, (*values, position, int(late)))
            if result.rowcount == 0:
                old = conn.execute("""
                    SELECT event_id, ticket_id, queue, event_minute,
                           available_minute, wait_minutes
                    FROM ingested_events WHERE event_id=?
                """, (row["event_id"],)).fetchone()
                if tuple(old) != values:
                    raise ValueError("conflicting event")
            else:
                added += 1
                peak = minute if peak is None else max(peak, minute)
            consumed = position
        conn.execute("UPDATE feed_state SET consumed=?, peak=? WHERE feed=1",
                     (consumed, peak))
    return added


def ingest(conn, source, *, max_attempts=3):
    """Return new event count. A failed page leaves earlier pages committed."""
    if type(max_attempts) is not int or max_attempts < 1:
        raise ValueError("max_attempts must be a positive integer")
    after = checkpoint(conn)
    through = source.end_position()
    if type(through) is not int or through < after:
        raise ValueError("invalid source boundary")
    added = 0
    while after < through:
        for attempt in range(max_attempts):
            try:
                page = source.fetch(after, through)
                break
            except TimeoutError:
                if attempt + 1 == max_attempts:
                    raise
        if not page or len(page) > through - after:
            raise ValueError("page does not fit the remaining range")
        added += save_page(conn, after, page)
        after += len(page)
    return added


def sample():
    first = dict(event_id="E1", ticket_id="T1", queue="access",
                 event_minute=10, available_minute=11, wait_minutes=None)
    second = dict(event_id="E2", ticket_id="T2", queue="billing",
                  event_minute=22, available_minute=23, wait_minutes=0)
    late = dict(event_id="E3", ticket_id="T3", queue="access",
                event_minute=14, available_minute=25, wait_minutes=6)
    update = dict(first, event_id="E4", event_minute=26,
                  available_minute=27, wait_minutes=16)
    return [first, second, second.copy(), late, update]


if __name__ == "__main__":
    source = ScriptedSource(sample(), timeouts={2: 1})
    with closing(sqlite3.connect(":memory:")) as db:
        setup(db)
        print("Added", ingest(db, source))
        print("Requests", source.calls)
        print("Checkpoint", checkpoint(db), "watermark", watermark(db))
        print("Late", late_event_ids(db))
        print("Stored", [row["event_id"] for row in read_events(db)])
        print("Repeat run added", ingest(db, source))
