import math
import unittest

from vectors import add, compare, dot, magnitude, ordered, scale, unit


class VectorTests(unittest.TestCase):
    def test_axis_order(self):
        self.assertEqual(ordered({"generation_ms": 4, "retrieval_ms": 3}), (3, 4))
        for row, axes in [({"x": 1}, ["x","y"]), ({"x": 1}, ["x","x"]), ({}, [])]:
            with self.assertRaises(ValueError):
                ordered(row, axes)

    def test_sum_and_scale(self):
        a = [3, 4]
        self.assertEqual(add(a, [-4, 3]), (-1, 7))
        self.assertEqual(scale(a, -2), (-6, -8))
        self.assertEqual(scale(a, 0), (0, 0))
        self.assertEqual(a, [3, 4])

    def test_signed_products(self):
        self.assertEqual(dot([3,4], [-4,3]), 0)
        self.assertEqual(dot([3,4], [0,-15]), -60)
        self.assertEqual(dot([3,4], [6,8]), 50)

    def test_lengths(self):
        for a, length in [([3,-4],5), ([-2,3,-6],7), ([0],0)]:
            self.assertEqual(magnitude(a), length)
        self.assertAlmostEqual(magnitude([1,1]), math.sqrt(2))

    def test_tiny(self):
        x = math.ulp(0.0)
        self.assertEqual(magnitude([x]), x)
        self.assertAlmostEqual(unit([x,x])[0], 1/math.sqrt(2))

    def test_direction(self):
        self.assertEqual(unit([3,4]), unit([6,8]))
        self.assertEqual(unit([-3,-4]), tuple(-v for v in unit([3,4])))
        with self.assertRaises(ValueError):
            unit([0,0])

    def test_reject_misalignment(self):
        for op in (dot, add, compare):
            with self.assertRaises(ValueError):
                op([1,2], [1])

    def test_invalid(self):
        for v in ([], [True], ["2"], [math.inf], [math.nan], [10**401], [[1]], [0]*1025):
            with self.assertRaises(ValueError):
                magnitude(v)
        with self.assertRaises(ValueError):
            scale([1], False)

    def test_numpy_and_manual(self):
        for x, y in [([3,4],[-4,3]), ([1,-2,5],[3,1,-7]), ([0],[2]), ([1e-200],[1])]:
            total, product, length = compare(x, y)
            self.assertEqual(total, add(x, y))
            self.assertAlmostEqual(product, dot(x, y))
            self.assertTrue(math.isclose(length, magnitude(x), rel_tol=1e-14))

if __name__ == "__main__":
    unittest.main()
