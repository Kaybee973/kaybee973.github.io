import subprocess
import sys
from pathlib import Path
import unittest
from unittest.mock import Mock

from reply_rules.rules import late, make_rule, pending_is_false, selected


class RuleTests(unittest.TestCase):
    def test_call_forms(self):
        self.assertFalse(late(9))
        self.assertTrue(late(10))
        self.assertTrue(late(cutoff=0, minutes=0))
        self.assertFalse(late(10, 11))

    def test_validation_timing(self):
        for invalid in [-1, 1.5, True, "5", None]:
            with self.subTest(invalid=invalid):
                with self.assertRaises(ValueError):
                    make_rule(invalid)
                with self.assertRaises(ValueError):
                    late(invalid)

    def test_separate_bindings(self):
        rules = [make_rule(n) for n in [8, 12]]
        self.assertEqual([rule(10) for rule in rules], [True, False])

    def test_decorator_delegates_only_for_completed_waits(self):
        rule = Mock(return_value=True)
        checked = pending_is_false(rule)
        self.assertFalse(checked(None))
        rule.assert_not_called()
        self.assertTrue(checked(0))
        rule.assert_called_once_with(0)
        self.assertEqual(pending_is_false(late).__name__, "late")

    def test_one_pass(self):
        rule = pending_is_false(make_rule(10))
        stream = selected([None, 0, 10, 13], rule)
        self.assertEqual(next(stream), 10)
        self.assertEqual(list(stream), [13])
        self.assertEqual(list(stream), [])
        self.assertEqual(list(selected([], rule)), [])

    def test_first_result_does_not_validate_tail(self):
        stream = selected([12, -1], make_rule(10))
        self.assertEqual(next(stream), 12)
        with self.assertRaises(ValueError):
            next(stream)

    def test_filter_equivalence(self):
        waits = [None, 0, 9, 10, 10, 14]
        rule = pending_is_false(make_rule(10))
        self.assertEqual(list(selected(waits, rule)), [10, 10, 14])
        self.assertEqual(list(filter(rule, waits)), [10, 10, 14])

    def test_package_entry_point(self):
        for args, output in [
            (["-c", "import reply_rules.rules"], ""),
            (["-m", "reply_rules"], "Manual [10, 13]\nLibrary [10, 13]\n")
        ]:
            result = subprocess.run(
                [sys.executable, *args],
                cwd=Path(__file__).resolve().parent,
                text=True, capture_output=True, timeout=10, check=True,
            )
            self.assertEqual(result.stdout, output)


if __name__ == "__main__":
    unittest.main()
