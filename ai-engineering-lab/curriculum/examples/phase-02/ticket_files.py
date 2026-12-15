"""Build one checked snapshot from a UTF-8 .jsonl or .csv export."""

import argparse
from contextlib import closing
import csv
import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory


FIELDS = ["key", "status", "minutes"]
STATUSES = ("queued", "done")


def unique_fields(pairs):
    row = {}
    for name, value in pairs:
        if name in row:
            raise ValueError("repeated field")
        row[name] = value
    return row


def validate(row):
    if not isinstance(row, dict) or set(row) != set(FIELDS):
        raise ValueError("expected key, status and minutes")
    key = row["key"]
    if not isinstance(key, str) or not key or key != key.strip():
        raise ValueError("expected a nonempty trimmed key")
    if row["status"] not in STATUSES:
        raise ValueError("unknown status")
    if type(row["minutes"]) is not int or not 0 <= row["minutes"] <= 10080:
        raise ValueError("minutes must be an integer from 0 to 10080")
    return row


def json_rows(source):
    for position, line in enumerate(source, start=1):
        try:
            row = validate(json.loads(line, object_pairs_hook=unique_fields))
        except ValueError as error:
            raise ValueError(f"invalid JSON record {position}") from error
        yield row


def csv_rows(source):
    reader = csv.reader(source, strict=True)
    try:
        if next(reader, None) != FIELDS:
            raise ValueError("expected header key,status,minutes")
        for position, fields in enumerate(reader, start=1):
            if len(fields) != len(FIELDS):
                raise ValueError(f"wrong field count in CSV record {position}")
            key, status, raw = fields
            if not raw.isascii() or not raw.isdecimal() or len(raw) > 5:
                raise ValueError(f"expected 1 to 5 ASCII digits in CSV record {position}")
            try:
                row = validate({"key": key, "status": status, "minutes": int(raw)})
            except ValueError as error:
                raise ValueError(f"invalid CSV record {position}") from error
            yield row
    except csv.Error as error:
        raise ValueError(f"CSV syntax problem near line {reader.line_num}") from error


def read_rows(path):
    readers = {".csv": csv_rows, ".jsonl": json_rows}
    if path.suffix not in readers:
        raise ValueError("use .csv or .jsonl")
    with path.open("r", encoding="utf-8", newline="") as source:
        yield from readers[path.suffix](source)


def aggregate(rows):
    seen = set()
    counts = {status: 0 for status in STATUSES}
    total = 0
    for position, row in enumerate(rows, start=1):
        if row["key"] in seen:
            raise ValueError(f"duplicate ticket at record {position}")
        seen.add(row["key"])
        counts[row["status"]] += 1
        total += row["minutes"]
    return {"counts": counts, "tickets": len(seen), "total_minutes": total}


def publish(report, destination):
    temporary = None
    try:
        with NamedTemporaryFile(
            mode="w", dir=destination.parent, encoding="utf-8", delete=False
        ) as target:
            temporary = Path(target.name)
            json.dump(report, target, sort_keys=True, allow_nan=False)
            target.write("\n")
        os.replace(temporary, destination)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def build(path, destination):
    if path.resolve() == destination.resolve():
        raise ValueError("use a separate report path")
    with closing(read_rows(path)) as rows:
        report = aggregate(rows)
    publish(report, destination)
    return report


SAMPLE = 'key,status,minutes\n"A,1",queued,7\nB,done,0\nCé,queued,12\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", type=Path)
    parser.add_argument("destination", nargs="?", type=Path)
    args = parser.parse_args()
    if args.source is None:
        with TemporaryDirectory() as directory:
            source = Path(directory) / "shift.csv"
            source.write_text(SAMPLE, encoding="utf-8")
            destination = Path(directory) / "report.json"
            build(source, destination)
            print(destination.read_text(encoding="utf-8").strip())
    elif args.destination is None:
        parser.error("provide a separate destination")
    else:
        build(args.source, args.destination)


if __name__ == "__main__":
    main()
