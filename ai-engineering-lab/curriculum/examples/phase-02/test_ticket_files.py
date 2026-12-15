from io import StringIO
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from ticket_files import SAMPLE, aggregate, build, csv_rows, json_rows, publish, read_rows


class TicketFileTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.source = self.root / "shift.csv"
        self.destination = self.root / "report.json"

    def test_formats_agree(self):
        self.source.write_text(SAMPLE, encoding="utf-8")
        lines = self.root / "shift.jsonl"
        lines.write_text(
            '{"minutes":7,"status":"queued","key":"A,1"}\n'
            '{"key":"B","status":"done","minutes":0}\n'
            '{"key":"Cé","status":"queued","minutes":12}\n',
            encoding="utf-8"
        )
        expected = {"counts": {"queued": 2, "done": 1}, "tickets": 3, "total_minutes": 19}
        for path in (self.source, lines):
            self.assertEqual(build(path, self.destination), expected)
            self.assertEqual(json.loads(self.destination.read_text(encoding="utf-8")), expected)
        self.assertEqual(list(read_rows(self.source)), list(read_rows(lines)))

    def test_empty_and_boundary(self):
        self.assertEqual(aggregate(json_rows([])), aggregate(csv_rows(["key,status,minutes\n"])))
        row = next(csv_rows(["key,status,minutes\n", "007,queued,10080\n"]))
        self.assertEqual(row, {"key": "007", "status": "queued", "minutes": 10080})

    def test_csv_structure_and_values(self):
        cases = ["", "key,status,status\nA,done,done\n", "wrong\n"]
        for row in ["a,queued", "a,queued,3,extra", 'a,done,"9', "x,done,1.0",
                    "x,done,10081", "x,done,000000", "x,done,٣", "x,done,", "x,other,1", ""]:
            cases.append("key,status,minutes\n" + row + "\n")
        for data in cases:
            with self.subTest(data=data), self.assertRaises(ValueError):
                list(csv_rows(StringIO(data)))

    def test_csv_multiline(self):
        data = 'key,status,minutes\n"Z\n9",done,04\n'
        self.assertEqual(list(csv_rows(StringIO(data))), [{"key": "Z\n9", "status": "done", "minutes": 4}])

    def test_json_contract(self):
        cases = ["", "{", "[]", "null", "{}", '{"key":"A","key":"B","status":"done","minutes":1}']
        for value in (True, -1, 10081, "2", 1.5, None):
            cases.append(json.dumps({"key": "A", "status": "queued", "minutes": value}))
        for key in ("", " K", 2, None):
            cases.append(json.dumps({"key": key, "status": "done", "minutes": 0}))
        for data in cases:
            with self.subTest(data=data), self.assertRaisesRegex(ValueError, "record 2"):
                list(json_rows(['{"key":"A","status":"queued","minutes":1}', data]))

    def test_duplicate_aborts_and_preserves(self):
        self.source.write_text(SAMPLE + "B,queued,2\n", encoding="utf-8")
        self.destination.write_bytes(b"old")
        with self.assertRaisesRegex(ValueError, "duplicate ticket at record 4"):
            build(self.source, self.destination)
        self.assertEqual(self.destination.read_bytes(), b"old")

    def test_bad_encoding_and_paths(self):
        self.source.write_bytes(b"key,status,minutes\n\xff,done,1\n")
        with self.assertRaises(UnicodeDecodeError):
            build(self.source, self.destination)
        with self.assertRaises(ValueError):
            build(self.source, self.source)
        with self.assertRaises(ValueError):
            build(self.root / "bad.txt", self.destination)
        with self.assertRaises(FileNotFoundError):
            build(self.root / "missing.csv", self.destination)
        self.assertFalse(self.destination.exists())

    def test_failed_write_and_replace(self):
        self.destination.write_bytes(b"old")
        with self.assertRaises(ValueError):
            publish({"a": 1, "b": float("nan")}, self.destination)
        with patch("ticket_files.os.replace", side_effect=PermissionError):
            with self.assertRaises(PermissionError):
                publish({"a": 2}, self.destination)
        self.assertEqual(list(self.root.iterdir()), [self.destination])
        self.assertEqual(self.destination.read_bytes(), b"old")


if __name__ == "__main__":
    unittest.main()
