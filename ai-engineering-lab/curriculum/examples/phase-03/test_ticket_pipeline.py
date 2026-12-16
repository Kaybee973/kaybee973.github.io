from copy import deepcopy
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import ticket_pipeline as job


ENGINES = (job.manual_features, job.sql_features, job.pandas_features)
FIELDS = ("ticket_id", "cutoff_minute", "event_id", "queue", "wait_minutes", "visible_count", "age_minutes")
EXPECTED = [dict(zip(FIELDS, values, strict=True)) for values in [
    ("A", 10, "e02", "access", 5, 2, 2),
    ("B", 19, "e04", "billing", 0, 1, 6),
    ("C", 20, "e06", "billing", None, 3, 3),
    ("D", 30, "e08", "billing", 8, 1, 3),
]]


class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.events = deepcopy(job.EVENTS)
        self.decisions = deepcopy(job.DECISIONS)

    def test_every_feature_against_hand_calculation(self):
        for engine in ENGINES:
            with self.subTest(engine=engine.__name__):
                rows = engine(self.events, self.decisions)
                self.assertEqual(rows, EXPECTED)
                self.assertEqual(sum(r["visible_count"] for r in rows), 7)
                self.assertIs(type(rows[1]["wait_minutes"]), int)
                self.assertIsNone(rows[2]["wait_minutes"])
        self.assertEqual(self.events, job.EVENTS)
        self.assertEqual(self.decisions, job.DECISIONS)

    def test_earlier_and_later_cutoffs(self):
        for cutoff, selected, count in [(9, "e01", 1), (10, "e02", 2), (12, "e03", 3)]:
            for engine in ENGINES:
                row, = engine(self.events, [{"ticket_id": "A", "cutoff_minute": cutoff}])
                self.assertEqual((row["event_id"], row["visible_count"]), (selected, count))

    def test_visibility_precedes_selection_and_counting(self):
        first = job.build(self.events, self.decisions)
        self.events.append(dict(self.events[2], event_id="e10", event_minute=10, available_minute=11))
        replay = job.build(self.events, self.decisions)
        self.assertEqual(first["rows"], replay["rows"])
        self.assertEqual(first["manifest"]["rows_sha256"], replay["manifest"]["rows_sha256"])
        self.assertNotEqual(first["manifest"]["events_sha256"], replay["manifest"]["events_sha256"])

    def test_tie_rule_and_case_sensitive_order(self):
        self.events.append(dict(self.events[1], event_id="e11", wait_minutes=8))
        self.events.append(dict(self.events[1], event_id="e12", ticket_id="a"))
        self.decisions.append({"ticket_id": "a", "cutoff_minute": 10})
        for engine in ENGINES:
            rows = engine(self.events[::-1], self.decisions[::-1])
            self.assertEqual([(r["ticket_id"], r["event_id"], r["visible_count"]) for r in rows[:2]],
                             [("A", "e11", 3), ("a", "e12", 1)])

    def test_large_integer_beside_null(self):
        self.events[1]["wait_minutes"] = 2 ** 63 - 1
        for engine in ENGINES:
            rows = engine(self.events, self.decisions)
            self.assertEqual(rows[0]["wait_minutes"], 2 ** 63 - 1)

    def test_absent_history_fails_even_if_all_engines_could_drop_it(self):
        for cutoff in (1, 3):
            self.decisions[0]["cutoff_minute"] = cutoff
            for engine in ENGINES:
                with self.subTest(engine=engine.__name__), self.assertRaisesRegex(ValueError, "visible history"):
                    engine(self.events, self.decisions)

    def test_input_contract(self):
        for changes in [{"event_id": ""}, {"ticket_id": " T"}, {"ticket_id": "é"}, {"event_id": 1},
                        {"wait_minutes": True}, {"wait_minutes": -1}, {"wait_minutes": 1.0},
                        {"event_minute": -1}, {"available_minute": 2}, {"event_minute": True},
                        {"available_minute": 2 ** 63}, {"queue": "sales"}, {"extra": 3}]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                job.build([dict(self.events[0], **changes)] + self.events[1:], self.decisions)
        for events, decisions in [(self.events, []), ([], self.decisions),
                                  (self.events * 2, self.decisions), (self.events, self.decisions * 2)]:
            with self.assertRaises(ValueError):
                job.build(events, decisions)

    def test_assignment_and_manifest(self):
        result = job.build(self.events, self.decisions)
        self.assertEqual([r["split"] for r in result["rows"]], ["train", "train", "validation", "test"])
        manifest = result["manifest"]
        self.assertEqual(manifest["contract"], "support-snapshots-v2")
        self.assertEqual(manifest["split_counts"], {"train": 2, "validation": 1, "test": 1})
        self.assertEqual(manifest["missing_waits"], 1)
        self.assertEqual(manifest["rows_sha256"], job.digest(result["rows"]))
        self.assertEqual(manifest["rows_sha256"], "05638d8a3ade1c0bfe49b2ff6cda61e4ce29ef5ce43ac4ebbf7e63fed619993b")
        revised = job.build(self.events, self.decisions, validation_start=19)
        self.assertEqual(revised["rows"][1]["split"], "validation")
        self.assertNotEqual(manifest["rows_sha256"], revised["manifest"]["rows_sha256"])

    def test_split_gates(self):
        for boundaries in [(False, 30), (20, 20), (21, 19), (10, 30), (21, 30), (20, 31)]:
            with self.subTest(bounds=boundaries), self.assertRaises(ValueError):
                job.build(self.events, self.decisions, *boundaries)

    def test_rebuild_and_preserve_last_good_file(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "features.json"
            job.publish(path, self.events, self.decisions)
            before = path.read_bytes()
            self.assertEqual(json.loads(before), job.build(self.events, self.decisions))
            job.publish(path, self.events[::-1], self.decisions[::-1])
            self.assertEqual(before, path.read_bytes())

            def incorrect_sql(events, decisions):
                incorrect = deepcopy(EXPECTED)
                incorrect[0]["age_minutes"] = 0
                return incorrect

            with patch.object(job, "sql_features", incorrect_sql), self.assertRaisesRegex(ValueError, "feature mismatch"):
                job.publish(path, self.events, self.decisions)
            self.assertEqual(before, path.read_bytes())
            with patch.object(Path, "replace", side_effect=OSError("busy")), self.assertRaises(OSError):
                job.publish(path, self.events, self.decisions)
            self.assertEqual(before, path.read_bytes())
            self.assertEqual(list(Path(folder).iterdir()), [path])
