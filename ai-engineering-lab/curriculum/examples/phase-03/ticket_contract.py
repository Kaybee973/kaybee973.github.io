"""One observation per event, in whole minutes from a shared UTC origin."""
import csv
import hashlib
import io
import json
from pathlib import Path
from tempfile import TemporaryDirectory

FIELDS = ("event_id", "ticket_id", "queue", "event_minute", "available_minute", "wait_minutes")
MAX_MINUTE = 2**63 - 1
EXAMPLE = """event_id,ticket_id,queue,event_minute,available_minute,wait_minutes
E1,007,access,2,3,
E2,7,billing,4,4,0
E3,007,access,8,11,6
"""


def whole(value):
    if type(value) is not int or not 0 <= value <= MAX_MINUTE:
        raise ValueError("expected a nonnegative signed 64-bit integer")
    return value


def normalise(row, version):
    """Read either of two declared input shapes. Always return a fresh v2 record."""
    if type(version) is not int or version not in (1, 2):
        raise ValueError("unknown schema")
    duration = "wait_seconds" if version == 1 else "wait_minutes"
    if type(row) is not dict or set(row) != {*FIELDS[:-1], duration}:
        raise ValueError("wrong fields")
    for name in ("ticket_id", "event_id"):
        value = row[name]
        if type(value) is not str or not value.isascii() or not value.isalnum():
            raise ValueError("expected an ASCII alphanumeric ID")
    if row["queue"] not in ("access", "billing"):
        raise ValueError("unknown queue")
    if whole(row["available_minute"]) < whole(row["event_minute"]):
        raise ValueError("availability precedes occurrence")
    wait = row[duration]
    if wait is not None:
        whole(wait)
        if version == 1:
            wait, remainder = divmod(wait, 60)
            if remainder:
                raise ValueError("conversion would lose seconds")
    return {**{key: row[key] for key in FIELDS[:-1]}, "wait_minutes": wait}


def unique(pairs):
    row = {}
    for key, value in pairs:
        if key in row:
            raise ValueError("repeated JSON field")
        row[key] = value
    return row


def from_json(text, version):
    rows = json.loads(text, object_pairs_hook=unique)
    if not isinstance(rows, list):
        raise ValueError("expected one array of observations")
    return batch(rows, version)


def batch(rows, version):
    result = []
    seen = set()
    for raw in rows:
        row = normalise(raw, version)
        if row["event_id"] in seen:
            raise ValueError("duplicate event")
        seen.add(row["event_id"])
        result.append(row)
    if not result:
        raise ValueError("empty delivery")
    return result


def from_csv(text):
    records = csv.reader(io.StringIO(text, newline=""), strict=True)
    if next(records, None) != list(FIELDS):
        raise ValueError("expected version 2 header in order")

    def typed_rows():
        for cells in records:
            row = dict(zip(FIELDS, cells, strict=True))
            for name in FIELDS[3:]:
                value = row[name]
                if name == "wait_minutes" and value == "":
                    row[name] = None
                elif value.isascii() and value.isdecimal():
                    row[name] = int(value)
                else:
                    raise ValueError(f"invalid digits at line {records.line_num}")
            yield row

    return batch(typed_rows(), 2)


def visible(rows, cutoff):
    whole(cutoff)
    return [row for row in rows
            if row["event_minute"] <= cutoff and row["available_minute"] <= cutoff]


def snapshot(raw, source, version):
    return {"source": source, "version": version, "sha256": hashlib.sha256(raw).hexdigest()}


def parquet_check(rows, path):
    """Use a fresh path in a private scratch folder. Return only the wait column."""
    import pyarrow as pa
    import pyarrow.parquet as pq

    schema = pa.schema([
        pa.field(name, pa.string() if name in FIELDS[:3] else pa.int64(),
                 nullable=name == "wait_minutes")
        for name in FIELDS
    ])
    clean = batch(rows, 2)
    table = pa.Table.from_pylist(clean, schema=schema)
    pq.write_table(table, path, row_group_size=2)
    restored = pq.read_table(path)
    if not restored.schema.equals(schema) or restored.to_pylist() != clean:
        raise ValueError("round trip changed schema or data")
    return pq.read_table(path, columns=["wait_minutes"]).column(0).to_pylist()


if __name__ == "__main__":
    events = from_csv(EXAMPLE)
    for cutoff in (8, 11):
        print(cutoff, [row["event_id"] for row in visible(events, cutoff)])
    print(snapshot(EXAMPLE.encode("utf-8"), "shift.csv", 2))
    with TemporaryDirectory() as folder:
        print(parquet_check(events, Path(folder) / "shift.parquet"))
