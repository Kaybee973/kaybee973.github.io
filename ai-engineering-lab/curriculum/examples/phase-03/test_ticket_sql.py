"""Run with python -m unittest -v test_ticket_sql in this directory."""
import sqlite3
import unittest

from ticket_sql import (
    INDEX, LOOKUP, OBSERVATIONS, initialise, load_batch, lookup_plan, manual_report, report,
)


class ShiftQueries(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:", isolation_level=None)
        self.addCleanup(self.db.close)
        initialise(self.db)

    def test_empty_and_null_are_distinguishable(self):
        load_batch(self.db, OBSERVATIONS)
        self.assertEqual(report(self.db, 0), [
            ("access", "Ada", 0, 0, None), ("billing", "Ben", 0, 0, None)
        ])
        self.assertEqual(report(self.db, 5), [
            ("access", "Ada", 2, 2, 1.0), ("billing", "Ben", 0, 0, None)
        ])
        self.assertEqual(report(self.db, 10)[1], ("billing", "Ben", 1, 0, None))

    def test_change_of_grain(self):
        load_batch(self.db, OBSERVATIONS)
        self.assertEqual(report(self.db, 10, history=True)[0], ("access", "Ada", 3, 3, 8/3))
        self.assertEqual(report(self.db, 10)[0], ("access", "Ada", 2, 2, 3))
        self.assertEqual(report(self.db, 12, history=True)[0], ("access", "Ada", 4, 4, 5))
        self.assertEqual(report(self.db, 12)[0], ("access", "Ada", 2, 2, 6))

    def test_history_reconciles_with_reference_at_every_cutoff(self):
        load_batch(self.db, reversed(OBSERVATIONS))
        for cutoff in range(14):
            with self.subTest(cutoff=cutoff):
                self.assertEqual(report(self.db, cutoff), manual_report(OBSERVATIONS, cutoff))

    def test_ties_transfers_and_delayed_older_snapshot(self):
        rows = [
            ("E1", "A", "access", 1, 1, 5),
            ("E3", "A", "billing", 3, 4, 4),
            ("E2", "A", "access", 3, 4, 6),
            ("E4", "A", "access", 2, 5, 7),
        ]
        load_batch(self.db, rows)
        self.assertEqual(report(self.db, 3)[0], ("access", "Ada", 1, 1, 5))
        for cutoff in (4, 5):
            self.assertEqual(report(self.db, cutoff), [
                ("access", "Ada", 0, 0, None), ("billing", "Ben", 1, 1, 4)
            ])

    def test_multiplication_and_distinct_count(self):
        load_batch(self.db, OBSERVATIONS)
        result = self.db.execute("""
            WITH contacts(queue, agent) AS (
                VALUES ('access', 'P'), ('access', 'Q'), ('billing', 'R')
            )
            SELECT COUNT(*), COUNT(DISTINCT o.event_id), SUM(o.wait_minutes)
            FROM observations AS o JOIN contacts AS c ON o.queue = c.queue
            WHERE o.available_minute <= ?
        """, (10,)).fetchone()
        self.assertEqual(result, (7, 4, 16))

    def test_bad_second_row_rolls_back_entire_batch(self):
        load_batch(self.db, OBSERVATIONS[:1])
        for bad in (OBSERVATIONS[0], ("E9", "T9", "other", 0, 0, 0),
                    ("E9", "T9", "billing", 9, 8, 0), ("E9", "T9", "billing", 0, None, 0)):
            with self.subTest(row=bad), self.assertRaises(sqlite3.IntegrityError):
                load_batch(self.db, [OBSERVATIONS[1], bad])
            self.assertFalse(self.db.in_transaction)
            self.assertEqual(self.db.execute("SELECT event_id FROM observations").fetchall(), [("E1",)])

    def test_input_validation_precedes_storage_conversion(self):
        for bad in ([], None, (9, "T", "access", 1, 1, 0), ("E9", " ", "access", 1, 1, 1),
                    *(("E9", "T", "access", 1, 1, x) for x in ("0", False, 1.0, -1, 2**63))):
            with self.subTest(row=bad), self.assertRaises(ValueError):
                load_batch(self.db, [OBSERVATIONS[0], bad])
            self.assertEqual(self.db.execute("SELECT COUNT(*) FROM observations").fetchone(), (0,))
        for cutoff in (True, "10", -1, 1.5, 2**63, None):
            with self.subTest(cutoff=cutoff), self.assertRaises(ValueError):
                report(self.db, cutoff)

    def test_bound_text_and_case_sensitive_ticket_ids(self):
        rows = [("E1", "A'7", "billing", 0, 0, 5), ("E2", "a'7", "billing", 0, 0, 1)]
        load_batch(self.db, rows)
        self.assertEqual(report(self.db, 0)[1], ("billing", "Ben", 2, 2, 3.0))
        result = self.db.execute(
            "SELECT event_id FROM observations WHERE ticket_id = ?", ("A'7",)
        ).fetchall()
        self.assertEqual(result, [("E1",)])

    def test_index_preserves_result_without_assuming_a_plan(self):
        load_batch(self.db, reversed(OBSERVATIONS))
        for stage in ("before", "after"):
            if stage == "after":
                self.db.execute(INDEX)
            with self.subTest(stage=stage):
                self.assertTrue(lookup_plan(self.db, "access", 10))
                self.assertEqual(self.db.execute(LOOKUP, ("access", 10)).fetchall(),
                                 [("E1",), ("E2",), ("E3",)])
                self.assertEqual(self.db.execute(LOOKUP, ("access", 7)).fetchall(),
                                 [("E1",), ("E2",), ("E3",)])
                self.assertEqual(self.db.execute(LOOKUP, ("access", 6)).fetchall(),
                                 [("E1",), ("E2",)])
                self.assertEqual(report(self.db, 10), manual_report(OBSERVATIONS, 10))
