import unittest

import pandas as pd

from ticket_tables import (
    OWNERS, SHIFT, assign_owners, corrected_waits, manual_summary, read_shift, split_rows, summary,
)


class TableTests(unittest.TestCase):
    def setUp(self):
        self.raw = read_shift(SHIFT)
        self.clean, self.rejected = split_rows(self.raw)

    def test_partition(self):
        self.assertEqual(self.raw.shape, (6, 4))
        self.assertEqual(self.clean.index.tolist(), ["T1", "T2", "T3", "T4"])
        self.assertEqual(self.rejected.index.tolist(), ["T5", "T6"])
        self.assertEqual(self.rejected["missing"].tolist(), [True, False])
        self.assertEqual(self.rejected["invalid"].tolist(), [False, True])
        self.assertEqual(self.raw.at["T6", "wait"], "late")
        self.assertEqual(self.clean.loc[self.clean["wait"] >= 5].index.tolist(), ["T2", "T3"])

    def test_agreement(self):
        self.assertEqual(manual_summary(self.clean), {"access": (2, 5), "billing": (2, 3)})
        grouped = summary(self.clean)
        self.assertEqual(grouped.index.tolist(), ["access", "billing"])
        self.assertEqual(grouped["tickets"].tolist(), [2, 2])
        self.assertEqual(grouped["mean_wait"].tolist(), [5, 3])
        joined = assign_owners(self.clean, OWNERS)
        self.assertEqual(joined["owner"].tolist(), ["Ada", "Ben", "Ada", "Ben"])
        pd.testing.assert_frame_equal(joined.drop(columns="owner"), self.clean)

    def test_reordered_series(self):
        allowances = pd.Series([10, 1], index=["T2", "T1"])
        adjusted = self.clean["wait"] + allowances
        self.assertEqual(adjusted.loc[["T1", "T2"]].tolist(), [3, 15])
        self.assertTrue(adjusted.loc[["T3", "T4"]].isna().all())
        for changes in (allowances, allowances.iloc[::-1]):
            result = corrected_waits(self.clean, changes)
            self.assertEqual(result.to_dict(), {"T1": 3, "T2": 15, "T3": 8, "T4": 1})
        self.assertEqual(self.clean.at["T1", "wait"], 2)

    def test_bad_correction_cannot_disappear_during_alignment(self):
        for changes in [pd.Series({"T7": 3}), pd.Series([1, 2], index=["T2", "T2"]),
                        pd.Series({"T1": None}), pd.Series({"T1": 1.5}), pd.Series({"T1": True}),
                        pd.Series({"T1": -3}), pd.Series({"T1": 9998}), pd.Series({"T1": 10000})]:
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                corrected_waits(self.clean, changes)
        result = corrected_waits(self.clean, pd.Series({"T1": -2, "T2": 9994}))
        self.assertEqual(result.tolist(), [0, 9999, 8, 1])

    def test_boundary_and_multiple_reasons(self):
        extra = "T7,23,access,0,9999\nT8,24,access,,-1\nT9,8,access,1.5,1\n"
        clean, rejected = split_rows(read_shift(SHIFT + extra))
        self.assertEqual(clean.at["T7", "handling"], 9999)
        self.assertTrue(rejected.at["T8", "missing"] and rejected.at["T8", "invalid"])
        self.assertTrue(rejected.at["T9", "invalid"])
        self.assertEqual(len(clean) + len(rejected), 9)
        self.assertTrue(clean.index.is_unique and rejected.index.is_unique)
        self.assertFalse(set(clean.index) & set(rejected.index))
        self.assertEqual(set(clean.index) | set(rejected.index), set(read_shift(SHIFT + extra).index))

    def test_zero_wait_is_an_observation(self):
        updated = SHIFT.replace("access,,2", "access,0,2")
        clean, rejected = split_rows(read_shift(updated))
        self.assertEqual(rejected.index.tolist(), ["T6"])
        self.assertEqual(manual_summary(clean)["access"], (3, 10 / 3))
        self.assertEqual(summary(clean).at["access", "mean_wait"], 10 / 3)

    def test_empty_shift(self):
        clean, rejected = split_rows(read_shift(SHIFT.splitlines()[0]))
        self.assertTrue(clean.empty and rejected.empty)
        self.assertTrue(summary(clean).empty)

    def test_input_contract(self):
        for text in ["", SHIFT + "x,1\n", SHIFT + "T1 ,9,billing,2,3\n",
                     SHIFT + "T7,9, ,2,3\n", SHIFT.replace("hour", "day")]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                read_shift(text)

    def test_unsafe_directory(self):
        for directory in [OWNERS[:1], OWNERS + [(" access ", "Bo")], [("", "Bo")],
                          [("billing", None)], []]:
            with self.subTest(directory=directory), self.assertRaises(ValueError):
                assign_owners(self.clean, directory)
