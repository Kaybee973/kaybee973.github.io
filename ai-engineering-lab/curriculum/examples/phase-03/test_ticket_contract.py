import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from ticket_contract import EXAMPLE, MAX_MINUTE, from_csv, from_json, normalise, visible, snapshot, parquet_check


class ContractTests(unittest.TestCase):
    def setUp(self):
        self.rows = from_csv(EXAMPLE)

    def test_two_grains_and_explicit_null(self):
        self.assertEqual([r["ticket_id"] for r in self.rows], ["007", "7", "007"])
        self.assertEqual([r["wait_minutes"] for r in self.rows], [None, 0, 6])
        self.assertEqual(from_json(json.dumps(self.rows), 2), self.rows)

    def test_exact_conversion_preserves_source(self):
        old = dict(self.rows[-1], wait_seconds=360)
        del old["wait_minutes"]
        self.assertEqual(normalise(old, 1), self.rows[-1])
        self.assertEqual(old["wait_seconds"], 360)
        self.assertIsNone(normalise(dict(old, wait_seconds=None), 1)["wait_minutes"])
        with self.assertRaises(ValueError):
            normalise(dict(old, wait_seconds=361), 1)
        with self.assertRaises(ValueError):
            normalise(old, 2)

    def test_shape_and_identity(self):
        for text in ('[]', '{}', '[{"queue":"access","queue":"access"}]',
                     json.dumps(self.rows * 2), json.dumps([dict(self.rows[0], extra=0)])):
            with self.subTest(text=text), self.assertRaises(ValueError):
                from_json(text, 2)
        for version in (None, True, 2.0, 3):
            with self.assertRaises(ValueError):
                normalise(self.rows[0], version)

    def test_invalid_fields(self):
        for changes in ({"ticket_id": 7}, {"event_id": "é"}, {"ticket_id": ""},
                        {"queue": "closed"}, {"event_minute": -1}, {"available_minute": 1},
                        {"wait_minutes": False}, {"wait_minutes": MAX_MINUTE+1}):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                normalise(dict(self.rows[0], **changes), 2)

    def test_csv_contract(self):
        for old, new in (("2,3,", "2,3"), ("2,3,", ",3,"), ("2,3,", "2,3,０"),
                         ("E3", "E1"), ("queue", "region"), ("2,3,", "2,3,,x")):
            with self.subTest(new=new), self.assertRaises(ValueError):
                from_csv(EXAMPLE.replace(old, new))

    def test_cutoff(self):
        self.assertEqual(visible(self.rows, 2), [])
        self.assertEqual(visible(self.rows, 8), self.rows[:2])
        self.assertEqual(visible(self.rows, 11), self.rows)

    def test_provenance(self):
        a = snapshot(b"hello", "file", 2)
        self.assertEqual(a, snapshot(b"hello", "file", 2))
        self.assertNotEqual(a["sha256"], snapshot(b"hello\n", "file", 2)["sha256"])

    def test_parquet(self):
        import pyarrow.parquet as pq
        with TemporaryDirectory() as root:
            path = Path(root) / "test.parquet"
            self.assertEqual(parquet_check(self.rows, path), [None, 0, 6])
            self.assertEqual(pq.read_metadata(path).num_row_groups, 2)
            self.assertEqual(parquet_check(self.rows[:1], path), [None])
