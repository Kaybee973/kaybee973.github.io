"""Verify the Phase 1 teaching examples."""

import importlib.util
import unittest

from evaluation import (
    LABELS, MODEL, RULE, SCORES, compare_actions, confusion_counts,
    library_confusion_counts,
)
from learning import TEST, TRAIN, count_mistakes, fit_threshold, fit_tree
from routing import Destination, decide_route, typed_route


class RoutingTests(unittest.TestCase):
    def test_policy_precedes_even_high_scoring_suggestion(self):
        self.assertEqual(decide_route(True, "billing", 0.98),
                         ("incident", "verified-outage"))

    def test_allowlist_boundary_and_invalid_scores(self):
        self.assertEqual(decide_route(False, "billing", 0.80),
                         ("billing", "model-suggestion"))
        self.assertEqual(decide_route(False, "account", 0.74), ("manual", "low-score"))
        self.assertEqual(decide_route(False, "security", 0.95),
                         ("manual", "unsupported-queue"))
        for score in (None, True, float("nan"), float("inf"), -0.2, 1.1):
            with self.subTest(score=score):
                self.assertEqual(decide_route(False, "account", score),
                                 ("manual", "invalid-score"))
        with self.assertRaises(ValueError):
            decide_route("false", "account", 0.99)

    def test_typed_boundary_preserves_policy_result(self):
        result = typed_route(False, "billing", 0.80)
        self.assertIs(result.destination, Destination.BILLING)
        self.assertEqual(result.reason, "model-suggestion")


class LearningTests(unittest.TestCase):
    def test_worked_search_and_unseen_errors(self):
        threshold, mistakes = fit_threshold(TRAIN)
        self.assertEqual(threshold, 3.5)
        self.assertEqual(list(mistakes.values()), [4, 3, 2, 1, 2, 1, 2, 3])
        self.assertEqual(count_mistakes(TEST, threshold), 2)

    def test_constant_predictions_are_possible(self):
        self.assertEqual(fit_threshold([(2, True)])[0], 1.5)
        self.assertEqual(fit_threshold([(2, False)])[0], 2.5)

    def test_rejects_invalid_examples(self):
        for examples in ([], [(-1, True)], [(1, 0)], [(False, True)], [(1_000_001, True)]):
            with self.subTest(examples=examples), self.assertRaises(ValueError):
                fit_threshold(examples)

    @unittest.skipUnless(importlib.util.find_spec("sklearn"), "scikit-learn is optional")
    def test_tree_matches_worked_predictions(self):
        tree = fit_tree(TRAIN)
        self.assertEqual(tree.tree_.threshold[0], 3.5)
        self.assertEqual(list(tree.predict([[1], [3], [4], [6]])),
                         [False, False, True, True])


class EvaluationTests(unittest.TestCase):
    def test_worked_counts(self):
        self.assertEqual(confusion_counts(LABELS, RULE), (17, 1, 2, 4))
        self.assertEqual(confusion_counts(LABELS, MODEL), (14, 4, 0, 6))

    def test_empty_and_mismatched_inputs(self):
        self.assertEqual(confusion_counts([], []), (0, 0, 0, 0))
        with self.assertRaises(ValueError):
            confusion_counts([True], [])
        with self.assertRaises(ValueError):
            confusion_counts([1], [True])

    def test_review_band_and_invalid_scores(self):
        self.assertEqual(compare_actions(SCORES, urgent_cutoff=0.87, routine_cutoff=0.58),
                         {"urgent": 3, "routine": 2, "review": 3})
        self.assertEqual(compare_actions([None, 5], urgent_cutoff=0.87, routine_cutoff=0.58),
                         {"urgent": 0, "routine": 0, "review": 2})
        with self.assertRaises(ValueError):
            compare_actions(SCORES, urgent_cutoff=0.6, routine_cutoff=0.8)

    @unittest.skipUnless(importlib.util.find_spec("sklearn"), "scikit-learn is optional")
    def test_library_counts_and_single_label_batch(self):
        self.assertEqual(library_confusion_counts(LABELS, RULE), (17, 1, 2, 4))
        self.assertEqual(library_confusion_counts([False], [False]), (1, 0, 0, 0))


if __name__ == "__main__":
    unittest.main()
