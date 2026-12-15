from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

import numpy as np

from ticket_charts import EDGES, count_bins, draw, export, hourly_profile, plt
from ticket_tables import SHIFT, read_shift, split_rows


class ChartTests(unittest.TestCase):
    def setUp(self):
        self.clean, self.rejected = split_rows(read_shift(SHIFT))

    def test_intervals(self):
        for waits, expected in [([2, 5, 8, 1], [1, 1, 1, 1]),
                                ([0, 2, 4, 6, 8], [1, 1, 1, 2]),
                                ([], [0, 0, 0, 0])]:
            self.assertEqual(count_bins(waits, EDGES), expected)
            np.testing.assert_array_equal(np.histogram(waits, bins=EDGES)[0], expected)
        for waits, edges in [([9], EDGES), ([-1], EDGES), ([0], [0, 0]), ([2], [2]),
                             ([2], [0, np.nan, 3])]:
            with self.assertRaises(ValueError):
                count_bins(waits, edges)

    def test_data_marks_and_labels(self):
        fig = draw(self.clean.iloc[::-1], 2)
        self.addCleanup(plt.close, fig)
        trend, distribution, pairs = fig.axes
        np.testing.assert_array_equal(trend.lines[0].get_xdata(), [9, 10, 11, 12])
        np.testing.assert_array_equal(trend.lines[0].get_ydata(), [2, 5, 8, 1])
        self.assertEqual([bar.get_height() for bar in distribution.patches], [1] * 4)
        np.testing.assert_array_equal(pairs.collections[0].get_offsets(),
                                      [[2, 6], [5, 7], [8, 4], [1, 3]])
        self.assertEqual(trend.get_ylabel(), "Wait (min)")
        self.assertEqual(trend.get_xlabel(), "Hour of day (UTC)")
        self.assertEqual(distribution.get_xlabel(), "Wait (min)")
        self.assertEqual(pairs.get_xlabel(), "Wait (min)")
        self.assertEqual(pairs.get_ylabel(), "Handling (min)")
        self.assertEqual(distribution.get_ylabel(), "Tickets")
        np.testing.assert_array_equal(distribution.get_yticks(), [0, 1])

    def test_incomplete_or_duplicate_hours(self):
        for rows in [self.clean.iloc[:0], self.clean.drop("T2"), self.clean.assign(hour=10)]:
            with self.assertRaises(ValueError):
                draw(rows, 0)

    def test_hourly_profile_distinguishes_gap_and_zero_wait(self):
        shift = self.clean.copy()
        shift.loc["T3", "hour"] = 10
        shift.loc["T4", "wait"] = 0
        profile = hourly_profile(shift, range(9, 13))
        self.assertEqual(profile["tickets"].tolist(), [1, 2, 0, 1])
        np.testing.assert_allclose(profile["mean_wait"], [2, 6.5, np.nan, 0])
        for window in (range(10, 13), range(9, 13, 2), range(25), [9, 10, 10, 12]):
            with self.subTest(window=window), self.assertRaises(ValueError):
                hourly_profile(shift, window)

    def test_file_and_cleanup(self):
        with TemporaryDirectory() as folder:
            destination = Path(folder) / "shift.png"
            before = plt.get_fignums()
            export(destination)
            self.assertEqual(plt.imread(destination).shape[:2], (480, 1440))
            with self.assertRaises(OSError):
                export(Path(folder) / "absent" / "shift.png")
            self.assertEqual(before, plt.get_fignums())
