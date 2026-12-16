import unittest
from matrices import COUNTS, COSTS, batch_cost, matmul, numpy_cost, transform, transpose


class MatrixTests(unittest.TestCase):
    def test_named_costs(self):
        for fn in (batch_cost,numpy_cost):
            self.assertEqual(fn(COUNTS,COSTS), [[11,6],[20,12],[14,8]])

    def test_rectangular(self):
        self.assertEqual(matmul([[1,2,3],[3,0,-1]], [[1,0],[2,1],[-1,3]]), [[2,11],[4,-3]])
        self.assertEqual(transpose([[1,2,3],[4,5,6]]),[[1,4],[2,5],[3,6]])

    def test_identity_and_composition(self):
        scale=[[2,0],[0,1]]
        swap=[[0,1],[1,0]]
        self.assertEqual(transform([[1,0],[0,1]],[3,4]),[3,4])
        self.assertEqual(transform(matmul(swap,scale),[3,4]),[4,6])
        self.assertEqual(transform(matmul(scale,swap),[3,4]),[8,3])

    def test_shape_bug_can_fit(self):
        wrong = matmul(COUNTS,COSTS)
        self.assertEqual(wrong[0],[7,18])
        self.assertNotEqual(wrong,batch_cost(COUNTS,COSTS))

    def test_invalid(self):
        for bad in ([],[[]],[[True,1]],[[1],[1,2]],[[1,"0"]]):
            with self.assertRaises(ValueError):
                transpose(bad)
        for fn in (batch_cost,numpy_cost):
            for x,w in [([[1]],[[1,2]]),([[-1]],[[2]]),([[1]],[[-1]])]:
                with self.assertRaises(ValueError):
                    fn(x,w)

    def test_integer_contract(self):
        self.assertEqual(matmul([[2**60]],[[10]]),[[10*2**60]])
        with self.assertRaises(ValueError):
            numpy_cost([[2**60]],[[10]])
        self.assertEqual(numpy_cost([[0]],[[2**63-1]]),[[0]])

    def test_batched_axes(self):
        import numpy as np
        counts = np.array([COUNTS,[[1,0],[0,1],[1,1]]])
        costs = np.array(COSTS)
        result = counts @ costs.T
        self.assertEqual(result.shape,(2,3,2))
        self.assertEqual(result.tolist(),[batch_cost(day,COSTS) for day in counts.tolist()])


if __name__ == "__main__":
    unittest.main()
