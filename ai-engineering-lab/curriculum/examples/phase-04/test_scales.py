"""Independent checks for the timing and doubling exercises."""
import math
import unittest

import numpy as np

from scales import numpy_report, predict, report, steps


class ScaleTests(unittest.TestCase):
    def test_domain_and_rate(self):
        self.assertEqual([predict(n) for n in (0, 2, 3, 8)], [6, 14, 18, 38])
        for n in range(8):
            self.assertEqual(predict(n + 1) - predict(n), 4)

    def test_worked_case(self):
        for fn in (report, numpy_report):
            errors, mean, rms = fn([2, 3], [11, 22])
            self.assertEqual(errors, [3, -4])
            self.assertEqual(mean, -0.5)
            self.assertAlmostEqual(rms, 5 / math.sqrt(2))

    def test_cancellation_and_perfect_fit(self):
        for fn in (report, numpy_report):
            self.assertEqual(fn([0, 1], [4, 12]), ([2, -2], 0, 2))
            self.assertEqual(fn([8], [38]), ([0], 0, 0))

    def test_from_fractions_to_boundary(self):
        counts = list(range(9))
        measured = [0, 0.1, 11.9, 30, 1, 100, 5.25, 35, 1_000_000]
        a, b, c = report(counts, measured)
        x, y, z = numpy_report(counts, measured)
        np.testing.assert_allclose(a, x)
        self.assertTrue(math.isclose(b, y))
        self.assertTrue(math.isclose(c, z))
        self.assertEqual(measured[2], 11.9)

    def test_bad_counts(self):
        for value in (-1, True, 2.5, 9, "1", None):
            for fn in (report, numpy_report):
                with self.subTest(value=value), self.assertRaises(ValueError):
                    fn([value], [11])

    def test_bad_durations(self):
        for value in (-1, False, "5", None, [4], math.inf, math.nan, 1_000_001):
            for fn in (report, numpy_report):
                with self.subTest(value=value), self.assertRaises(ValueError):
                    fn([1], [value])

    def test_pairing(self):
        for counts, observed in [([], []), ([0, 1], [4]), ([0], [2, 3]), (1, [8]), ([1], "8")]:
            for fn in (report, numpy_report):
                with self.assertRaises(ValueError):
                    fn(counts, observed)

    def test_roots_and_bounds(self):
        self.assertAlmostEqual(math.sqrt(2) * math.sqrt(8), 4)
        self.assertAlmostEqual(math.sqrt(5) * math.sqrt(10), 5 * math.sqrt(2))
        self.assertEqual(steps(8, 64), 3)
        self.assertEqual(steps(8, 65), 4)
        self.assertEqual(steps(8, 1), 0)
        self.assertEqual(steps(8, 8), 0)

    def test_log_comparison_on_small_counts(self):
        for start in (1, 3, 8, 16):
            for target in range(1, 258):
                expected = max(0, math.ceil(np.log2(target / start)))
                self.assertEqual(steps(start, target), expected)

    def test_just_past_a_large_power_of_two(self):
        target = 2 ** 60 + 1
        self.assertEqual(steps(1, target), 61)
        self.assertEqual(float(target), float(target - 1))

    def test_invalid_capacity(self):
        for bad in (0, -1, 0.1, False, "8", None):
            for pair in ((bad, 8), (8, bad)):
                with self.assertRaises(ValueError):
                    steps(*pair)


if __name__ == "__main__":
    unittest.main()
