"""Run with python -m unittest -v test_ticket_ingest."""
import sqlite3
from tempfile import TemporaryDirectory
from pathlib import Path
import unittest

from ticket_ingest import (ScriptedSource, checkpoint, ingest, late_event_ids,
                           read_events, sample, save_page, setup, stage, watermark)


class IngestionTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        setup(self.db)
        self.rows = sample()
        self.expected = [self.rows[i] for i in (0, 1, 3, 4)]

    def test_manual_stage_does_not_modify_prior_state_on_conflict(self):
        prior = stage({}, self.rows[:2])
        self.assertEqual(stage(prior, self.rows[:2]), prior)
        conflict = dict(self.rows[0], wait_minutes=0)
        with self.assertRaisesRegex(ValueError, "conflicting"):
            stage(prior, [self.rows[3], conflict])
        self.assertEqual(list(prior), ["E1", "E2"])
        self.assertIsNone(prior["E1"][-1])

    def test_pages_and_manual_model_agree(self):
        for size in (1, 2, 3, 5, 7):
            with self.subTest(size=size):
                conn = sqlite3.connect(":memory:")
                self.addCleanup(conn.close)
                setup(conn)
                source = ScriptedSource(self.rows, size)
                self.assertEqual(ingest(conn, source), 4)
                self.assertEqual(read_events(conn), self.expected)
                self.assertEqual([tuple(r.values()) for r in read_events(conn)],
                                 list(stage({}, self.rows).values()))
                self.assertEqual(checkpoint(conn), 5)
                self.assertEqual(late_event_ids(conn), ["E3"])
                self.assertEqual(watermark(conn), 21)

    def test_empty_exact_and_repeat(self):
        source = ScriptedSource([])
        self.assertEqual(ingest(self.db, source), 0)
        self.assertIsNone(watermark(self.db))
        self.assertEqual(source.calls, [])
        for row in self.rows[:2]:
            source.append(row)
        self.assertEqual(ingest(self.db, source), 2)
        setup(self.db)
        self.assertEqual(ingest(self.db, source), 0)
        self.assertEqual(source.calls, [(0, 2)])
        self.assertEqual(checkpoint(self.db), 2)

    def test_replays_keep_first_position_and_lateness(self):
        source = ScriptedSource(self.rows)
        ingest(self.db, source)
        for row in self.rows:
            source.append(row)
        self.assertEqual(ingest(self.db, source), 0)
        self.assertEqual(checkpoint(self.db), 10)
        self.assertEqual(read_events(self.db), self.expected)
        self.assertEqual(late_event_ids(self.db), ["E3"])

    def test_timeout_repeats_same_range(self):
        source = ScriptedSource(self.rows, timeouts={2: 1})
        self.assertEqual(ingest(self.db, source), 4)
        self.assertEqual(source.calls, [(0, 5), (2, 5), (2, 5), (4, 5)])

    def test_stale_page_cannot_overwrite_newer_progress(self):
        source = ScriptedSource(self.rows)
        stale = source.fetch(0, 5)
        ingest(self.db, source)
        with self.assertRaisesRegex(ValueError, "stale checkpoint"):
            save_page(self.db, 0, stale)
        self.assertEqual(checkpoint(self.db), 5)
        self.assertEqual(read_events(self.db), self.expected)

    def test_reopen_after_failure(self):
        with TemporaryDirectory() as root:
            path = Path(root) / "feed.sqlite"
            source = ScriptedSource(self.rows, timeouts={2: 2})
            first = sqlite3.connect(path)
            try:
                setup(first)
                with self.assertRaises(TimeoutError):
                    ingest(first, source, max_attempts=2)
                self.assertEqual(source.calls, [(0, 5), (2, 5), (2, 5)])
                self.assertEqual(checkpoint(first), 2)
            finally:
                first.close()
            resumed = sqlite3.connect(path)
            try:
                setup(resumed)
                self.assertEqual(ingest(resumed, source), 2)
                self.assertEqual(source.calls[-2:], [(2, 5), (4, 5)])
                self.assertEqual(read_events(resumed), self.expected)
            finally:
                resumed.close()

    def test_checkpoint_failure_rolls_back_inserts(self):
        self.db.execute("""
            CREATE TRIGGER interrupt BEFORE UPDATE ON feed_state
            BEGIN SELECT RAISE(ABORT, 'injected checkpoint fault'); END
        """)
        source = ScriptedSource(self.rows)
        with self.assertRaisesRegex(sqlite3.IntegrityError, "checkpoint fault"):
            ingest(self.db, source)
        self.assertFalse(self.db.in_transaction)
        self.assertEqual(checkpoint(self.db), 0)
        self.assertIsNone(watermark(self.db))
        self.assertEqual(read_events(self.db), [])
        self.db.execute("DROP TRIGGER interrupt")
        self.assertEqual(ingest(self.db, source), 4)

    def test_changed_payload_rolls_back_only_its_page(self):
        source = ScriptedSource(self.rows[:2] + [self.rows[-1],
                                dict(self.rows[0], wait_minutes=0)])
        with self.assertRaisesRegex(ValueError, "conflicting"):
            ingest(self.db, source)
        self.assertEqual(source.calls, [(0, 4), (2, 4)])
        self.assertEqual(read_events(self.db), self.rows[:2])
        self.assertEqual(checkpoint(self.db), 2)
        self.assertEqual(watermark(self.db), 17)

    def test_watermark_equality_and_older_arrival(self):
        row = self.rows[1]
        source = ScriptedSource([row, dict(row, event_id="E5", event_minute=17),
                                 dict(row, event_id="E6", event_minute=16)])
        self.assertEqual(ingest(self.db, source), 3)
        self.assertEqual(late_event_ids(self.db), ["E6"])
        self.assertEqual(watermark(self.db), 17)

    def test_bound_excludes_concurrent_append(self):
        class Growing(ScriptedSource):
            def fetch(self, after, through):
                if after == 0:
                    self.append(sample()[-1])
                return super().fetch(after, through)
        source = Growing(self.rows[:2], page_size=1)
        self.assertEqual(ingest(self.db, source), 2)
        self.assertEqual(source.calls, [(0, 2), (1, 2)])
        self.assertEqual(ingest(self.db, source), 1)
        self.assertEqual(source.calls[-1], (2, 3))

    def test_malformed_or_stalled_page_cannot_skip_positions(self):
        class Broken(ScriptedSource):
            def fetch(self, after, through):
                return page
        for page in ([], [(2, self.rows[0])], [(1, self.rows[0]), (2, self.rows[1])]):
            with self.subTest(page=page), self.assertRaises(ValueError):
                ingest(self.db, Broken(self.rows[:1]))
            self.assertEqual(checkpoint(self.db), 0)
            self.assertEqual(read_events(self.db), [])

    def test_validate_before_coercion(self):
        row = self.rows[0]
        for bad in (None, {}, row | {"extra": 3}, row | {"event_id": "A "},
                    row | {"event_id": "é"}, row | {"ticket_id": 2},
                    row | {"ticket_id": ""}, row | {"queue": "ops"},
                    row | {"event_minute": -1}, row | {"available_minute": 9},
                    row | {"wait_minutes": -1}, row | {"wait_minutes": "1"},
                    row | {"wait_minutes": True}, row | {"wait_minutes": 2**63}):
            with self.subTest(row=bad), self.assertRaises(ValueError):
                ingest(self.db, ScriptedSource([row, bad]))
            self.assertEqual(read_events(self.db), [])
            self.assertEqual(checkpoint(self.db), 0)

    def test_distinct_ids_keep_spelling(self):
        rows = [dict(self.rows[0], event_id=k) for k in ("x", "X", "01", "1")]
        self.assertEqual(ingest(self.db, ScriptedSource(rows)), 4)
        self.assertEqual(read_events(self.db), rows)

    def test_bad_settings_and_truncation(self):
        source = ScriptedSource(self.rows)
        for invalid in (True, 0, -1, 1.5):
            with self.assertRaises(ValueError):
                ScriptedSource(self.rows, invalid)
            with self.assertRaises(ValueError):
                ingest(self.db, source, max_attempts=invalid)
        self.assertEqual(source.calls, [])
        ingest(self.db, source)
        with self.assertRaisesRegex(ValueError, "source boundary"):
            ingest(self.db, ScriptedSource(self.rows[:3]))
        self.assertEqual(checkpoint(self.db), 5)


if __name__ == "__main__":
    unittest.main()
