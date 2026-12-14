import unittest

from risk_review import channel_counts, miss_percentage


class RiskReviewTests(unittest.TestCase):
    def test_groups_misses_and_counts_only_urgent_cases_in_denominator(self):
        cases = [
            ("chat", True, True),
            ("email", True, False),
            ("chat", True, False),
            ("email", False, True),
            ("email", True, False),
        ]
        counts = channel_counts(iter(cases))
        self.assertEqual(counts, {"chat": (1, 2), "email": (2, 2)})
        self.assertEqual(miss_percentage(*counts["chat"]), 50)
        self.assertEqual(miss_percentage(*counts["email"]), 100)

    def test_empty_and_routine_only_batches_have_no_observed_miss_rate(self):
        self.assertEqual(channel_counts([]), {})
        counts = channel_counts([("chat", False, True), ("chat", False, False)])
        self.assertEqual(counts["chat"], (0, 0))
        self.assertIsNone(miss_percentage(*counts["chat"]))

    def test_invalid_channel_label_and_flag_are_rejected(self):
        cases = [("", True, True), ("chat", None, True), ("chat", False, 1)]
        for case in cases:
            with self.subTest(case=case), self.assertRaises(ValueError):
                channel_counts([case])

    def test_impossible_counts_are_rejected_and_real_zero_is_a_rate(self):
        for misses, urgent in [(-1, 2), (3, 2), (0, -1)]:
            with self.subTest(misses=misses, urgent=urgent), self.assertRaises(ValueError):
                miss_percentage(misses, urgent)
        self.assertEqual(miss_percentage(0, 4), 0)
