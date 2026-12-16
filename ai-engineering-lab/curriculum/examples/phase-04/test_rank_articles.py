import math
import unittest

from rank_articles import ARTICLES, QUERY, library_rank, rank


class RankingTests(unittest.TestCase):
    def test_reversal(self):
        self.assertEqual(rank(QUERY, ARTICLES, "dot"), [("overview",60),("reset",50),("retired",-60)])
        for implementation in (rank,library_rank):
            result = implementation(QUERY, ARTICLES)
            self.assertEqual([key for key, _ in result], ["reset","overview","retired"])
            for (_, score), expected in zip(result, (1,0.8,-0.8), strict=True):
                self.assertAlmostEqual(score, expected)

    def test_distances(self):
        result = rank(QUERY, ARTICLES, "distance")
        self.assertEqual([key for key,_ in result], ["reset","overview","retired"])
        for (_,score), square in zip(result,(25,130,370),strict=True):
            self.assertAlmostEqual(score**2,square)

    def test_unit_identity(self):
        from vectors import unit as unit_vector
        q=unit_vector(QUERY)
        articles=[(key,unit_vector(v)) for key,v in ARTICLES]
        for (key,d), (other,score) in zip(rank(q,articles,"distance"),rank(q,articles),strict=True):
            self.assertEqual(key,other)
            self.assertAlmostEqual(d*d,2-2*score)

    def test_ties_ordered_by_id(self):
        for implementation in (rank,library_rank):
            self.assertEqual([k for k,_ in implementation([1,0],[("Z",[1,0]),("A",[2,0])])],["A","Z"])

    def test_tiny(self):
        for implementation in (rank,library_rank):
            self.assertAlmostEqual(implementation([1e-300,0],[("doc",[1e-315,0])])[0][1],1)

    def test_contract(self):
        for implementation in (rank,library_rank):
            self.assertEqual(implementation(QUERY,[]),[])
            for docs in [[("x",[0,0])],[("x",[1])],[("x",QUERY),("x",QUERY)],[("",QUERY)],[("x",[True,1])],[("x",[1,math.nan])]]:
                with self.subTest(docs=docs),self.assertRaises(ValueError):
                    implementation(QUERY,docs)
        with self.assertRaises(ValueError):
            rank(QUERY, ARTICLES, "unknown")


if __name__ == "__main__":
    unittest.main()
