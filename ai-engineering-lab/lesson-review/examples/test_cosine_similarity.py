import math
import unittest

from cosine_similarity import cosine_similarity, unit_vector


class CosineSimilarityTests(unittest.TestCase):
    def test_manual_calculation(self):
        self.assertAlmostEqual(cosine_similarity([1, 2, 2], [2, 1, 2]), 8 / 9)

    def test_normalisation_preserves_direction(self):
        vector = [3.0, 4.0]
        result = unit_vector(vector)
        self.assertAlmostEqual(result[0], 0.6)
        self.assertAlmostEqual(result[1], 0.8)
        self.assertEqual(vector, [3.0, 4.0])

    def test_same_orthogonal_and_opposite_directions(self):
        for vector, expected in [([6, 8], 1), ([4, -3], 0), ([-3, -4], -1)]:
            with self.subTest(vector=vector):
                self.assertAlmostEqual(cosine_similarity([3, 4], vector), expected)

    def test_order_of_inputs_does_not_change_the_score(self):
        left = (3, 4)
        right = (0, 15)
        self.assertAlmostEqual(cosine_similarity(left, right), cosine_similarity(right, left))

    def test_very_large_and_very_small_vectors(self):
        self.assertAlmostEqual(cosine_similarity([1e308, 1e308], [5e-324, 5e-324]), 1)

    def test_dimension_mismatch_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "same number"):
            cosine_similarity([3, 4, 1], [6, 8])

    def test_empty_input_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "at least one coordinate"):
            cosine_similarity([], [])

    def test_zero_vector_is_rejected_on_either_side(self):
        for left, right in [([0, 0], [4, -3]), ([4, -3], [0, 0])]:
            with self.subTest(left=left):
                with self.assertRaisesRegex(ValueError, "has no direction"):
                    cosine_similarity(left, right)

    def test_nonfinite_coordinates_are_rejected(self):
        for invalid in [math.nan, math.inf, -math.inf]:
            with self.subTest(invalid=invalid):
                with self.assertRaisesRegex(ValueError, "finite"):
                    cosine_similarity([1, 2], [invalid, 0])


if __name__ == "__main__":
    unittest.main()
