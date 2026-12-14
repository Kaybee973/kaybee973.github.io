import importlib.util
import unittest

from lifecycle import (
    RAW, Ticket, clean_tickets, fit_cutoff, fit_preprocessing, library_pipeline,
    outcome_counts, split_tickets, transform,
)
from linear_training import TRAIN, batch_statistics, fit, library_fit, predict


class LifecycleTests(unittest.TestCase):
    def setUp(self):
        self.train, self.validation, self.test = split_tickets(clean_tickets(RAW))

    def test_data_cleaning_and_independent_evaluation(self):
        self.assertEqual(tuple(map(len, (self.train, self.validation, self.test))), (6, 4, 4))
        self.assertEqual([row.id for row in self.train], list("ABCDEF"))
        replacement = fit_preprocessing(self.train)
        self.assertEqual(replacement, 2)
        self.assertEqual(fit_cutoff(transform(self.train, replacement)), 3)
        for split, baseline, candidate in [(self.validation, (2, 0), (1, 0)), (self.test, (2, 0), (1, 0))]:
            rows = transform(split, replacement)
            self.assertEqual(outcome_counts(rows, lambda count: False), baseline)
            self.assertEqual(outcome_counts(rows, lambda count: count >= 3), candidate)

    def test_rejects_conflicting_duplicates_and_group_crossover(self):
        with self.assertRaisesRegex(ValueError, "Conflicting"):
            clean_tickets((*RAW, Ticket("F", "gold", 3, 6, False)))
        with self.assertRaisesRegex(ValueError, "crosses"):
            split_tickets((*clean_tickets(RAW), Ticket("P", "red", 4, 2, True)))

    def test_missing_data_does_not_become_false(self):
        pending = Ticket("A", "red", 1, 5, None)
        self.assertEqual(clean_tickets((pending,)), ())
        with self.assertRaisesRegex(ValueError, "training count"):
            fit_preprocessing((Ticket("B", "red", 1, None, False),))

    @unittest.skipUnless(importlib.util.find_spec("sklearn"), "scikit-learn is optional")
    def test_library_prediction_matches_manual_candidate(self):
        model = library_pipeline(self.train)
        scores = model.predict([[row.failed_checks] for row in (*self.validation, *self.test)])
        self.assertEqual(list(scores), [False, False, True, False, False, True, False, False])


class LinearTests(unittest.TestCase):
    def test_first_step_matches_hand_calculation(self):
        self.assertEqual(batch_statistics(TRAIN, 0, 0), (6.5, -5, -3))
        weight, bias = fit(TRAIN, iterations=1)
        self.assertAlmostEqual(weight, 0.5)
        self.assertAlmostEqual(bias, 0.3)
        self.assertAlmostEqual(predict(0, weight, bias), 0.3)
        self.assertAlmostEqual(predict(2, weight, bias), 1.3)
        self.assertAlmostEqual(batch_statistics(TRAIN, weight, bias)[0], 3.545)

    def test_rate_can_raise_loss(self):
        weight, bias = fit(TRAIN, rate=1, iterations=1)
        self.assertEqual((weight, bias), (5, 3))
        self.assertEqual(batch_statistics(TRAIN, weight, bias)[0], 17)

    def test_convergence_and_input_checks(self):
        weight, bias = fit(TRAIN, iterations=650)
        self.assertAlmostEqual(weight, 2)
        self.assertAlmostEqual(bias, 1)
        self.assertAlmostEqual(predict(3, weight, bias), 7)
        for rows, rate, iterations in [((), .1, 10), (((float("nan"), 1),), .1, 2), (TRAIN, 0, 10), (TRAIN, .1, 0)]:
            with self.assertRaises(ValueError):
                fit(rows, rate=rate, iterations=iterations)

    @unittest.skipUnless(importlib.util.find_spec("sklearn"), "scikit-learn is optional")
    def test_library_solves_the_same_fit(self):
        model = library_fit(TRAIN)
        self.assertAlmostEqual(model.coef_[0], 2)
        self.assertAlmostEqual(model.intercept_, 1)
        self.assertAlmostEqual(model.predict([[3]])[0], 7)
