"""Run beside ticket_quality.py and ticket_contract.py."""
from copy import deepcopy
import unittest
from unittest.mock import patch

from ticket_quality import audit, current, lead_view, profile, sample, screen, sql_profile


class QualityTests(unittest.TestCase):
    def setUp(self):
        self.rows = sample()[:5]

    def test_account_for_every_delivery(self):
        raw = sample()
        original = deepcopy(raw)
        accepted, repeats, quarantine = screen(raw)
        self.assertEqual(accepted, self.rows)
        self.assertEqual(repeats, [6])
        self.assertEqual(quarantine, [(7, "schema"), (8, "schema")])
        self.assertEqual(raw, original)
        self.assertNotIn("example.invalid", str(audit(raw, 10)))

    def test_conflict_after_repeat_holds_all_copies(self):
        raw = sample()[:6] + [dict(self.rows[2], wait_minutes=1)]
        accepted, repeats, quarantine = screen(raw)
        self.assertEqual([r["event_id"] for r in accepted], ["E1", "E2", "E4", "E5"])
        self.assertEqual(repeats, [])
        self.assertEqual(quarantine, [(3, "conflict"), (6, "conflict"), (7, "conflict")])

    def test_validate_before_equality(self):
        malformed = dict(self.rows[1], wait_minutes=False)
        self.assertEqual(malformed, self.rows[1])  # Python considers False equal to zero.
        accepted, repeats, quarantine = screen([malformed, self.rows[1]])
        self.assertEqual(accepted, [self.rows[1]])
        self.assertEqual(repeats, [])
        self.assertEqual(quarantine, [(1, "schema")])

    def test_visibility_and_missingness(self):
        for minute, expected in [(10, (2, 1, 1)), (11, (2, 1, 1)), (12, (2, 2, 0))]:
            with self.subTest(minute=minute):
                counts = {"access": (2, 1, 1), "billing": expected}
                self.assertEqual(profile(current(self.rows, minute)), counts)
                self.assertEqual(sql_profile(self.rows, minute), counts)
        self.assertEqual(current(self.rows, 10)[-1]["event_id"], "E4")
        self.assertEqual(current(self.rows, 12)[-1]["event_id"], "E5")

    def test_equal_clocks_break_ties_consistently(self):
        newer = dict(self.rows[0], event_id="E9", wait_minutes=3)
        for rows in ([newer, self.rows[0]], [self.rows[0], newer]):
            self.assertEqual(current(rows, 10), [newer])
            self.assertEqual(sql_profile(rows, 10), {"access": (1, 1, 0)})

    def test_lineage_distinguishes_delivery_and_decision(self):
        original = audit(self.rows, 10)["lineage"]
        self.assertEqual(original, audit(deepcopy(self.rows), 10)["lineage"])
        shuffled = audit(self.rows[::-1], 10)["lineage"]
        changed = audit(self.rows[:-1] + [dict(self.rows[-1], wait_minutes=8)], 10)["lineage"]
        self.assertNotEqual(original["delivery_sha256"], shuffled["delivery_sha256"])
        self.assertEqual(original["accepted_sha256"], shuffled["accepted_sha256"])
        self.assertNotEqual(original["accepted_sha256"], changed["accepted_sha256"])
        self.assertEqual(original["selected_sha256"], changed["selected_sha256"])
        self.assertNotEqual(original["selected_sha256"], audit(self.rows, 12)["lineage"]["selected_sha256"])

    def test_reject_empty_and_invalid_cutoff(self):
        with self.assertRaises(ValueError):
            audit([], 1)
        for value in (-1, False, None, 1.5):
            with self.subTest(value=value), self.assertRaises(ValueError):
                audit(self.rows, value)

    def test_profile_disagreement_stops_job(self):
        with patch("ticket_quality.sql_profile", return_value={}):
            with self.assertRaisesRegex(RuntimeError, "disagreement"):
                audit(self.rows, 10)

    def test_hold_rejects_and_empty_visible_history(self):
        for report in (audit(sample(), 10), audit(self.rows, 0), audit([{}], 10)):
            with self.assertRaises(ValueError):
                lead_view(report, role="shift_lead", issued=20, now=21)

    def test_scope_and_expiration(self):
        report = audit(self.rows, 10)
        for now in (20, 49):
            view = lead_view(report, role="shift_lead", issued=20, now=now)
            self.assertEqual(view, {"cutoff": 10, "counts": report["counts"]})
            view["counts"].clear()
            self.assertIn("access", report["counts"])
        for role, now in [("shift_lead", 19), ("shift_lead", 50), ("guest", 25)]:
            with self.subTest(role=role, now=now), self.assertRaises(PermissionError):
                lead_view(report, role=role, issued=20, now=now)


if __name__ == "__main__":
    unittest.main()
