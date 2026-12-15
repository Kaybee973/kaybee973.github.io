"""Replay the repository's Python questions. Run with the Phase 2 requirements and Node."""
import ast
import asyncio
from contextlib import redirect_stdout
import csv
import heapq
from itertools import accumulate
from io import StringIO
import json
from pathlib import Path
import re
from statistics import mean
import subprocess
import sys
from textwrap import indent
from tempfile import TemporaryDirectory

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1] / "curriculum"
EXAMPLES = ROOT / "examples" / "phase-02"
sys.path.insert(0, str(EXAMPLES))
from review_desk import Slots
from ticket_api import ScriptedAPI, iter_tickets


# Derive results from the scenarios independently of the JS authoring functions.
EXPECTED = {
    "ticket-values-mean": mean([0, 9, 3]),
    "ticket-frequency-observed": ["web", "mail", "web", "mail"].count("mail"),
    "rule-closures-pending": sum(v is not None for v in [None, 0, 3, None, 7, 0]),
    "rule-package-substitute": len([0, 4, 6]) * 2,
    "desk-record-bool": sum(type(v) is int and v >= 0 for v in [0, False, 1.0, -1, 4]),
    "desk-contract-boundary": sum(v >= 15 for v in [0, 14, 15, 15, 20]),
    "desk-contract-capacity": Slots(12).remaining,
    "desk-inheritance-calls": sum(v not in "AB" for v in "AZBCD"),
    "desk-composition-script": max(0, sum([1, 0, 1, 1, 1]) - 3),
    "desk-composition-demand": 100 * 6 / 8,
    "debug-handle-average": mean(int(v) for v in ["12", "-4", "0", "late", "18"] if v.isdecimal()),
    "debug-ownership-calls": 3 + 2,
    "debug-evidence-count": sum(not v.isdecimal() for v in ["0", "1.2", "-1", "10", ""]),
    "debug-evidence-levels": 4 + 1,
    "files-text-size": len("AééB".encode()),
    "files-json-array": "queued done queued queued".split().count("queued"),
    "files-csv-width": len(next(csv.reader(['"north,urgent,1",queued,8']))),
    "files-csv-digits": sum(bool(re.fullmatch("[0-9]{1,5}", s)) and int(s) <= 10080
                            for s in ["004", "-1", "2.0", "10080", "10081", "000000"]),
    "files-validate-minute": sum(type(v) is int and 0 <= v <= 10080
                                for v in [0, True, 2.5, 10080, 10081, "9"]),
    "files-validate-storage": len(set(range(800))),
    "files-validate-units": 3 * 24 * 60,
    "files-publish-independent": 10 - 3 - 2,
    "env-pins-count": 12 - 2 - 3,
    "array-layout-elements": np.empty((7, 3)).size,
    "array-sharing-stride": np.empty((2, 5), dtype=np.int64).strides[0],
    "array-broadcast-outer": (np.zeros((4, 1)) + np.zeros(3)).size,
    "array-broadcast-scalar": (np.zeros((4, 3)) + 2).sum(),
    "array-reduction-averages": 3 - mean([9, 3]),
    "array-cost-payload": np.empty((25, 3), dtype=np.int64).nbytes,
    "array-cost-per-call": 45 / 15,
    "array-cost-growth": 1200 * (2 + 1),
    "frame-records-shape": pd.DataFrame(np.zeros((40, 8))).set_index(0).shape[1],
    "frame-validity-filter": pd.Series([0, 2, 5, 5, 8]).ge(5).sum(),
    "frame-validity-overlap": 100 - (11 + 8 - 3),
    "frame-validity-hours": sum(bool(re.fullmatch("[0-9]{1,4}", s.strip())) and int(s) <= 23
                                for s in ["00", " 9 ", "23", "24", "2.5", "00001"]),
    "frame-alignment-union": len(set("ABC") ^ set("BCD")),
    "frame-groups-count": pd.Series([0, None, 5, 7]).count(),
    "frame-groups-weighted": mean([12] + [6] * 5),
    "frame-groups-coverage": 100 * 18 / 24,
    "frame-joins-paired": 5 * 2,
    "frame-joins-unmapped": 3 * 2 + 2,
    "frame-joins-reweighted": mean([8, 8, 2, 2]),
    "plot-axes-panels": 2 * 3,
    "plot-axes-limits": np.interp(15, [10, 30], [0, 120]),
    "plot-time-fall": 4 - 11,
    "plot-time-mean": mean([1, 5, 12]),
    "plot-bins-internal": np.histogram([2, 4, 5, 7, 8, 12], [0, 4, 8, 12])[0][1],
    "plot-bins-final": np.histogram([0, 4, 5, 5, 10], [0, 5, 10])[0][-1],
    "plot-pairs-coordinate": (4, 9)[1],
    "plot-pairs-overlap": len({(1, 4), (2, 7), (1, 4), (2, 7), (2, 8)}),
    "plot-export-width": 9 * 120,
    "plot-export-pixels": 3 ** 2,
    "api-pages-empty": len(["start", "Q", "R"]),
    "api-scheduling-pipeline": 35 + max(45, 65),
    "api-deadlines-remaining": 800 - 260 - 140,
    "api-workers-count": min(6, 3),
    "report-contract-id-count": len({"A7", "a7", "007", "7"}),
    "report-ingestion-calls": next(i for i, n in enumerate(accumulate([2, 2, 3, 1]), 1) if n > 5),
    "report-ingestion-seconds": sum([1, 2, 3]),
    "report-aggregate-overall": mean([4, 4, 4, 12]),
    "report-aggregate-lost": 4 * 6 - sum([0, 5, 8]),
    "report-publication-delta": (4.75 - 4.25) * 60,
    "report-verification-batch": 85 / 5,
    "report-verification-retained": len(set(range(420))),
    "report-verification-peak": (3_145_728 - 1_048_576) // 1024,
}


def calculate(key, prompt, code):
    if key in EXPECTED:
        return EXPECTED[key]
    if key.startswith("ticket-frequency-scan-"):
        return sum(range(int(re.search(r"\d+", prompt)[0])))
    if key.startswith("array-cost-buffers-"):
        r, c = map(int, re.search(r"shape \((\d+), (\d+)\)", prompt).groups())
        array = np.zeros((r, c), dtype=np.int64)
        return sum(a.nbytes for a in (array, array.copy(), array.sum(axis=1)))
    if key.startswith("frame-joins-inner-"):
        a, b, x, y = map(int, re.findall(r"\d+", prompt))
        tickets = pd.DataFrame({"queue": list("A"*a + "B"*b)})
        owners = pd.DataFrame({"queue": list("A"*x + "B"*y)})
        return len(tickets.merge(owners, how="inner"))
    if key.startswith("plot-bins-interval-"):
        edges, waits = map(json.loads, re.findall(r"\[[^\]]+\]", prompt))
        left = int(re.search(r"starting at (\d+)", prompt)[1])
        return np.histogram(waits, edges)[0][edges.index(left)]
    if key.startswith("env-resolution-"):
        *available, lo, hi, lower, upper = map(int, re.findall(r"\d+", prompt))
        return len(set(available) & set(range(lo, hi)) & set(range(lower, upper)))
    if key == "env-interpreters-prefix":
        return sum(a != b for a, b in ast.literal_eval(code))
    if key.startswith("api-workers-"):
        workers, *jobs = map(int, re.findall(r"\d+", prompt))
        finish = [0] * workers
        for job in jobs:
            heapq.heapreplace(finish, finish[0] + job)
        return max(finish)
    if key == "api-scheduling-direct":
        return sum(map(int, re.findall(r"wait_ms\((\d+)\)", code)))
    if key == "env-pins-duplicate":
        with TemporaryDirectory() as directory:
            path = Path(directory) / "snapshot.txt"
            path.write_text(code, encoding="utf-8")
            return subprocess.run([sys.executable, str(EXAMPLES / "environment_check.py"), str(path)],
                                  capture_output=True, timeout=10).returncode

    if not code:
        raise AssertionError(f"missing independent check for {key}")
    # Only the checked-in teaching snippets are executed, never learner input.
    stops = []
    scope = {"Slots": Slots, "breakpoint": lambda: stops.append(scope["count"])}
    if key == "api-pages-demand":
        scope.update(ScriptedAPI=ScriptedAPI, iter_tickets=iter_tickets, asyncio=asyncio)
        code = "async def replay():\n" + indent(code, "    ") + "\nasyncio.run(replay())"
    output = StringIO()
    try:
        with redirect_stdout(output):
            exec(compile(code, key, "exec"), scope)
    except ValueError as exc:
        if key != "debug-trace-counter":
            raise
        trace = exc.__traceback__
        while trace.tb_next:
            trace = trace.tb_next
        return trace.tb_frame.f_locals["total"]
    if key == "debug-reproduce-pause":
        return stops[2]
    if key == "debug-ownership-return":
        return scope["result"]()
    if key in ("desk-state-alias", "desk-state-rebinding"):
        return scope["a" if key.endswith("alias") else "old"].remaining
    return float(output.getvalue().strip())


if __name__ == "__main__":
    script = """import {phase02} from './content/phase-02.mjs';
    console.log(JSON.stringify(phase02.bank.questions.filter(q => q.type === 'number')));"""
    data = subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=ROOT, timeout=15)
    questions = json.loads(data)
    for question in questions:
        name = question["id"].removeprefix("02-python-")
        actual = calculate(name, question["prompt"], question.get("code"))
        if actual != question["answer"]:
            raise AssertionError((name, actual, question["answer"]))
    print(f"Verified {len(questions)} numerical keys")
