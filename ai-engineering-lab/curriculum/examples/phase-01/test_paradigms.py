import importlib.util
import unittest

from paradigms import (
    CENTRES,
    EPISODES,
    LABELLED,
    SUGGESTIONS,
    UNLABELLED,
    assign_clusters,
    average_return,
    keep_pseudo_labels,
    library_clusters,
    library_labels,
    mask_word,
    nearest_label,
)


class ParadigmTests(unittest.TestCase):
    def test_labelled_case_and_tie(self):
        self.assertEqual(nearest_label(LABELLED, 2), "access")
        self.assertEqual(nearest_label([(1, "A"), (3, "B")], 2), "A")
        with self.assertRaises(ValueError):
            nearest_label([], 2)

    def test_clusters_and_invalid_dimensions(self):
        self.assertEqual(assign_clusters(UNLABELLED, CENTRES), [0, 0, 1, 1])
        self.assertEqual(assign_clusters([], CENTRES), [])
        with self.assertRaises(ValueError):
            assign_clusters([(3, 0, 1)], CENTRES)
        with self.assertRaises(ValueError):
            assign_clusters(UNLABELLED, [])

    def test_pseudo_labels_exclude_boundary_and_invalid_scores(self):
        self.assertEqual(keep_pseudo_labels(SUGGESTIONS, 0.90), ["billing"])
        self.assertEqual(keep_pseudo_labels([("billing", float("nan")), ("access", 1.1)], 0.9), [])
        with self.assertRaises(ValueError):
            keep_pseudo_labels(SUGGESTIONS, -0.2)

    def test_mask_and_observed_target(self):
        self.assertEqual(mask_word("The password reset email expired", 2),
                         ("The password [MASK] email expired", "reset"))
        self.assertEqual(mask_word("Hidden word", 0), ("[MASK] word", "Hidden"))
        with self.assertRaises(ValueError):
            mask_word("one word", -1)

    def test_average_return(self):
        self.assertEqual(average_return(EPISODES["shortest"]), -2)
        self.assertEqual(average_return(EPISODES["urgent"]), 3)
        with self.assertRaises(ValueError):
            average_return([])
        with self.assertRaises(ValueError):
            average_return([[1], []])

    @unittest.skipUnless(importlib.util.find_spec("sklearn"), "scikit-learn is optional")
    def test_library_examples(self):
        self.assertEqual(library_labels(LABELLED, 2), "access")
        self.assertEqual(library_clusters(UNLABELLED, CENTRES), [0, 0, 1, 1])


if __name__ == "__main__":
    unittest.main()
