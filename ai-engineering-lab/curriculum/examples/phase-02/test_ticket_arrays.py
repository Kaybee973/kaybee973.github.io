import unittest

import numpy as np

from ticket_arrays import ALLOWANCES, DURATIONS, array_totals, compare, python_totals, validated_array


class ArrayTests(unittest.TestCase):
    def test_three_ways(self):
        for rows, answers in [
            (DURATIONS, [11, 15, 15, 7]),
            ([[0, 0], [9999, 9999]], [3, 20001]),
            ([[1, 0]], [4]),
        ]:
            values = validated_array(rows)
            self.assertEqual(python_totals(rows, ALLOWANCES), answers)
            totals = array_totals(values, np.array(ALLOWANCES))
            self.assertEqual(totals.shape, (len(rows),))
            np.testing.assert_array_equal(totals, answers)
            np.testing.assert_array_equal(values, rows)

    def test_axes_views_and_copies(self):
        values = validated_array(DURATIONS)
        self.assertEqual(values.nbytes, 64)
        planned = values + ALLOWANCES
        self.assertEqual(planned.nbytes + planned.sum(axis=1).nbytes, 96)
        np.testing.assert_array_equal(planned.sum(axis=0), [20, 28])
        self.assertEqual(planned.sum(), 48)
        view = values[:, 0]
        isolated = view.copy()
        gathered = values[[0, 2], 0]
        view[0] = 99
        self.assertEqual(values[0, 0], 99)
        self.assertEqual(isolated[0], 2)
        self.assertEqual(gathered[0], 2)
        self.assertEqual(DURATIONS[0][0], 2)

    def test_row_fees_and_field_allowances_share_a_total_only(self):
        values = validated_array(DURATIONS)
        fees = np.array([2, 0, 1, 3])
        adjusted = values + fees[:, None]
        np.testing.assert_array_equal(adjusted, [[4, 8], [5, 7], [9, 5], [4, 6]])
        self.assertEqual(adjusted.sum(), 48)
        self.assertFalse(np.array_equal(adjusted, values + ALLOWANCES))
        # Equal axis lengths make both shapes legal on the first two tickets.
        flat = np.array([1, 2])
        np.testing.assert_array_equal((values[:2] + flat)[0], [3, 8])
        np.testing.assert_array_equal((values[:2] + flat[:, None])[0], [3, 7])
        centered = adjusted - adjusted.mean(axis=1, keepdims=True)
        np.testing.assert_array_equal(centered.sum(axis=1), [0, 0, 0, 0])

    def test_invalid(self):
        for rows in [[], [[3]], [[2, 3, 4]], [[1, -1]], [[10000, 0]], [[False, 0]],
                     [[1, 2.5]], [[0, "2"]], [[1, np.nan]]]:
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                validated_array(rows)
        with self.assertRaises(ValueError):
            validated_array(DURATIONS) + np.array([0, 1, 2, 3])

    def test_measurements_without_speed_assumptions(self):
        for list_io in (False, True):
            timings = compare(copies=2, calls=1, list_io=list_io)
            self.assertEqual(set(timings), {"lists", "arrays"})
            for samples in timings.values():
                self.assertEqual(len(samples), 5)
                self.assertTrue(all(value >= 0 for value in samples))
        with self.assertRaises(ValueError):
            compare(copies=0)
