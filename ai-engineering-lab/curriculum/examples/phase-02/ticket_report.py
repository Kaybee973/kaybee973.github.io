"""Publish one checked shift as report.json and waits.png in a fresh directory."""
import argparse
import asyncio
import csv
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

from ticket_api import ScriptedAPI, iter_tickets
from ticket_files import unique_fields

FIELDS = ["ticket", "queue", "wait"]
MAX_BYTES = 1_048_576
MAX_ROWS = 10_000


def demo_api():
    return ScriptedAPI({
        None: {"items": [
            {"ticket": "T1", "queue": "access", "wait": 2},
            {"ticket": "T2", "queue": "billing", "wait": 5},
        ], "next": "second"},
        "second": {"items": [
            {"ticket": "T3", "queue": "access", "wait": 8},
            {"ticket": "T4", "queue": "billing", "wait": 1},
            {"ticket": "T5", "queue": "access", "wait": 0},
        ], "next": None},
    })


def csv_records(source):
    reader = csv.reader(source, strict=True)
    if next(reader, None) != FIELDS:
        raise ValueError("expected ticket,queue,wait header in order")
    for position, cells in enumerate(reader, 1):
        if len(cells) != 3:
            raise ValueError(f"record {position} needs three fields")
        ticket, queue, raw = cells
        if not (1 <= len(raw) <= 4 and raw.isascii() and raw.isdecimal()):
            raise ValueError(f"record {position} needs 1 to 4 ASCII wait digits")
        yield {"ticket": ticket, "queue": queue, "wait": int(raw)}


def json_records(source):
    rows = json.load(source, object_pairs_hook=unique_fields)
    if not isinstance(rows, list):
        raise ValueError("expected a JSON array")
    return rows


def validate(row, position):
    if not isinstance(row, dict) or set(row) != set(FIELDS):
        raise ValueError(f"record {position} needs ticket, queue and wait")
    ticket, queue, wait = row["ticket"], row["queue"], row["wait"]
    if not (isinstance(ticket, str) and 1 <= len(ticket) <= 32
            and ticket.isascii() and ticket.isalnum()):
        raise ValueError(f"invalid ticket ID at record {position}")
    if queue not in ("access", "billing"):
        raise ValueError(f"unknown queue at record {position}")
    if type(wait) is not int or not 0 <= wait <= 9999:
        raise ValueError(f"invalid wait at record {position}")
    return ticket, queue, wait


def metrics(count, total):
    return {"tickets": count, "total_minutes": total, "mean_minutes": total / count}


class Shift:
    def __init__(self, max_rows=MAX_ROWS):
        if type(max_rows) is not int or not 1 <= max_rows <= MAX_ROWS:
            raise ValueError(f"max rows must be between 1 and {MAX_ROWS}")
        self.max_rows = max_rows
        self.seen = set()
        self.groups = {}

    def add(self, row):
        position = len(self.seen) + 1
        if position > self.max_rows:
            raise ValueError("row budget exceeded")
        ticket, queue, wait = validate(row, position)
        if ticket in self.seen:
            raise ValueError(f"duplicate ticket at record {position}")
        self.seen.add(ticket)
        count, total = self.groups.get(queue, (0, 0))
        self.groups[queue] = count + 1, total + wait

    def finish(self, expect=None):
        count = len(self.seen)
        if not count:
            raise ValueError("empty shift")
        if expect is not None and (type(expect) is not int or count != expect):
            raise ValueError(f"expected {expect} tickets, counted {count}")
        queues = {name: metrics(n, minutes) for name, (n, minutes)
                  in sorted(self.groups.items())}
        total = sum(group["total_minutes"] for group in queues.values())
        return {"overall": metrics(count, total), "queues": queues}


def aggregate(rows, max_rows=MAX_ROWS, expect=None):
    shift = Shift(max_rows)
    for row in rows:
        shift.add(row)
    return shift.finish(expect)


async def collect_api(api, max_rows=MAX_ROWS, expect=None):
    shift = Shift(max_rows)
    async for row in iter_tickets(api, timeout=2.0, max_pages=100):
        shift.add(row)
    return shift.finish(expect)


def collect_file(path, reader, max_rows=MAX_ROWS, expect=None):
    if not path.is_file() or path.stat().st_size > MAX_BYTES:
        raise ValueError(f"need a regular file of at most {MAX_BYTES} bytes")
    with path.open(encoding="utf-8", newline="") as source:
        return aggregate(reader(source), max_rows, expect)


def plot(report, path):
    groups = report["queues"]
    labels = [f"{name} (n={group['tickets']})" for name, group in groups.items()]
    means = [group["mean_minutes"] for group in groups.values()]
    figure, axis = plt.subplots(figsize=(6, 4), layout="constrained")
    try:
        axis.bar(labels, means)
        axis.set(title="Observed shift", xlabel="Queue and ticket count",
                 ylabel="Mean wait (minutes)", ylim=(0, None))
        figure.savefig(path, format="png", dpi=120)
    finally:
        plt.close(figure)


def publish(report, destination):
    """Single writer, local filesystem, existing parent and fresh output name."""
    if destination.exists() or destination.is_symlink():
        raise ValueError("choose a new output directory")
    with TemporaryDirectory(dir=destination.parent) as scratch:
        bundle = Path(scratch) / "bundle"
        bundle.mkdir()
        text = json.dumps(report, sort_keys=True, indent=2, allow_nan=False)
        (bundle / "report.json").write_text(text + "\n", encoding="utf-8")
        plot(report, bundle / "waits.png")
        bundle.rename(destination)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--csv", type=Path, help="UTF-8 CSV file")
    source.add_argument("--json", type=Path, help="UTF-8 JSON array")
    source.add_argument("--api", action="store_true", help="use two offline pages")
    parser.add_argument("--out", type=Path, required=True, help="fresh directory")
    parser.add_argument("--max-rows", type=int, default=MAX_ROWS, help="limit from 1 to 10000")
    parser.add_argument("--expect", type=int, help="independent expected ticket count")
    args = parser.parse_args(argv)
    try:
        if args.api:
            report = asyncio.run(collect_api(demo_api(), args.max_rows, args.expect))
        elif args.csv is not None:
            report = collect_file(args.csv, csv_records, args.max_rows, args.expect)
        else:
            report = collect_file(args.json, json_records, args.max_rows, args.expect)
        publish(report, args.out)
    except (ValueError, csv.Error, OSError, RuntimeError) as error:
        parser.error(str(error))
    print(f"Published {report['overall']['tickets']} tickets in {args.out}")


if __name__ == "__main__":
    main()
