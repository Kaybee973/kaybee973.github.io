"""Acceptance and boundary tests for the shift reporting project."""
import asyncio
from contextlib import redirect_stderr, redirect_stdout
from io import StringIO
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from matplotlib.figure import Figure
import pandas as pd

from ticket_api import ScriptedAPI
import ticket_report as report

HERE = Path(__file__).resolve().parent
CSV = HERE / "shift.csv"
JSON = HERE / "shift.json"
ROW = {"ticket": "001", "queue": "billing", "wait": 0}
EXPECTED = {
    "overall": {"tickets": 5, "total_minutes": 16, "mean_minutes": 3.2},
    "queues": {
        "access": {"tickets": 3, "total_minutes": 10, "mean_minutes": 10 / 3},
        "billing": {"tickets": 2, "total_minutes": 6, "mean_minutes": 3},
    },
}


class SourceTests(unittest.TestCase):
    def test_formats_and_calls(self):
        self.assertEqual(report.collect_file(CSV, report.csv_records, 5, 5), EXPECTED)
        self.assertEqual(report.collect_file(JSON, report.json_records), EXPECTED)
        api = report.demo_api()
        self.assertEqual(asyncio.run(report.collect_api(api)), EXPECTED)
        self.assertEqual(api.calls, [None, "second"])

    def test_independent_grouping_on_checked_fixture(self):
        rows = json.loads(JSON.read_text(encoding="utf-8"))
        actual = report.aggregate(reversed(rows))
        reference = pd.DataFrame(rows).groupby("queue")["wait"].agg(["size", "sum", "mean"])
        self.assertEqual(set(reference.index), set(actual["queues"]))
        for queue, group in actual["queues"].items():
            self.assertEqual(group["tickets"], reference.loc[queue, "size"])
            self.assertEqual(group["total_minutes"], reference.loc[queue, "sum"])
            self.assertAlmostEqual(group["mean_minutes"], reference.loc[queue, "mean"])

    def test_boundaries_and_lexical_ids(self):
        rows = report.csv_records(StringIO('ticket,queue,wait\n"001",billing,0000\n1,billing,9999'))
        result = report.aggregate(rows, 2, 2)
        self.assertEqual(result["overall"], {"tickets": 2, "total_minutes": 9999,
                                             "mean_minutes": 4999.5})
        self.assertNotIn("access", result["queues"])

    def test_csv_structure_and_digits(self):
        for text in ("wait,queue,ticket\n1,access,T1", "ticket,queue,wait\nT1,access",
                     "ticket,queue,wait\nT1,access,2,", "ticket,queue,wait\nT1,access,２",
                     "ticket,queue,wait\nT1,access,+2", "ticket,queue,wait\nT1,access,"):
            with self.subTest(text=text), self.assertRaises(ValueError):
                report.aggregate(report.csv_records(StringIO(text)))

    def test_json_envelope_and_repeated_fields(self):
        for text in ('{}', '[', '[{"ticket":"A","queue":"access","wait":1,"wait":5}]'):
            with self.subTest(text=text), self.assertRaises(ValueError):
                report.json_records(StringIO(text))

    def test_shared_contract(self):
        for row in (None, {}, ROW | {"wait": False}, ROW | {"wait": -1},
                    ROW | {"wait": 1.0}, ROW | {"wait": "1"}, ROW | {"wait": 10000},
                    ROW | {"wait": None}, ROW | {"ticket": 1}, ROW | {"ticket": "A "},
                    ROW | {"ticket": "x" * 33}, ROW | {"queue": "other"}, ROW | {"x": 1}):
            with self.subTest(row=row), self.assertRaises(ValueError):
                report.aggregate([row])

    def test_duplicate_leaves_counts_unchanged(self):
        shift = report.Shift()
        shift.add(ROW)
        before = shift.finish()
        with self.assertRaisesRegex(ValueError, "duplicate"):
            shift.add(ROW | {"queue": "access"})
        self.assertEqual(shift.finish(), before)

    def test_budget_stops_without_draining_source(self):
        def rows():
            yield ROW
            yield ROW | {"ticket": "B"}
            self.fail("read beyond first surplus record")
        with self.assertRaisesRegex(ValueError, "budget"):
            report.aggregate(rows(), 1)

    def test_broken_and_repeated_pages(self):
        first = {"items": [ROW], "next": "later"}
        for second, error in ((503, RuntimeError), (TimeoutError(), TimeoutError),
                              ({"items": [ROW], "next": None}, ValueError)):
            api = ScriptedAPI({None: first, "later": second})
            with self.subTest(second=second), self.assertRaises(error):
                asyncio.run(report.collect_api(api))
            self.assertEqual(api.calls, [None, "later"])

    def test_row_limit_stops_before_next_page(self):
        api = ScriptedAPI({
            cursor: {
                "items": [ROW | {"ticket": f"T{i}"} for i in ids],
                "next": following,
            }
            for cursor, ids, following in (
                (None, (1, 2), "two"),
                ("two", (3, 4), "three"),
                ("three", (5, 6, 7), "four"),
                ("four", (8,), None),
            )
        })
        with self.assertRaisesRegex(ValueError, "row budget"):
            asyncio.run(report.collect_api(api, max_rows=5))
        self.assertEqual(api.calls, [None, "two", "three"])


class PublicationTests(unittest.TestCase):
    def setUp(self):
        work = TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.out = self.root / "shift"

    def reject(self, *args):
        stderr = StringIO()
        with redirect_stderr(stderr), self.assertRaises(SystemExit) as failure:
            report.main([*args, "--out", str(self.out)])
        self.assertEqual(failure.exception.code, 2)
        self.assertFalse(self.out.exists())
        return stderr.getvalue()

    def test_real_outputs_and_no_overwrite(self):
        with redirect_stdout(StringIO()):
            report.main(["--csv", str(CSV), "--out", str(self.out), "--expect", "5"])
        self.assertEqual(json.loads((self.out / "report.json").read_text(encoding="utf-8")),
                         EXPECTED)
        self.assertTrue((self.out / "waits.png").read_bytes().startswith(b"\x89PNG\r\n\x1a\n"))
        with self.assertRaisesRegex(ValueError, "new output"):
            report.publish({}, self.out)

    def test_cli_contract(self):
        self.reject()
        self.reject("--json", str(JSON), "--api")
        self.reject("--api", "--max-rows", "0")
        self.reject("--api", "--max-rows", "10001")
        self.reject("--csv", str(CSV), "--max-rows", "4")
        self.assertIn("expected 6 tickets", self.reject("--api", "--expect", "6"))
        self.reject("--json", str(self.root / "missing.json"))

    def test_partial_input_and_byte_cap(self):
        path = self.root / "export.csv"
        for tail in (b"\xff", b'"unfinished', b"T1,billing,999\n"):
            path.write_bytes(CSV.read_bytes() + tail)
            self.reject("--csv", str(path))
        path.write_bytes(b" " * report.MAX_BYTES + b"[]")
        self.assertIn("regular file", self.reject("--json", str(path)))
        path.write_bytes(b"[]")
        self.assertIn("empty shift", self.reject("--json", str(path)))

    def test_late_page_failure_never_publishes(self):
        api = ScriptedAPI({None: {"items": [ROW], "next": "last"}, "last": 503})
        with patch.object(report, "demo_api", return_value=api):
            self.assertIn("503", self.reject("--api"))

    def test_plot_contents_and_cleanup_after_write_failure(self):
        before = report.plt.get_fignums()

        def fail(figure, *args, **kwargs):
            axis = figure.axes[0]
            self.assertEqual([item.get_text() for item in axis.get_xticklabels()],
                             ["access (n=3)", "billing (n=2)"])
            self.assertEqual([bar.get_height() for bar in axis.patches], [10 / 3, 3])
            self.assertEqual(axis.get_ylabel(), "Mean wait (minutes)")
            self.assertEqual(axis.get_ylim()[0], 0)
            raise OSError("disk full")

        with patch.object(Figure, "savefig", fail):
            self.assertIn("disk full", self.reject("--json", str(JSON)))
        self.assertEqual(list(self.root.iterdir()), [])
        self.assertEqual(report.plt.get_fignums(), before)


if __name__ == "__main__":
    unittest.main()
