"""Exercise the same command line the operator uses."""

from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


SCRIPT = Path(__file__).with_name("wait_report.py").resolve()


def run_report(*minutes):
    with tempfile.TemporaryDirectory() as elsewhere:
        return subprocess.run(
            [sys.executable, str(SCRIPT), *minutes],
            capture_output=True, text=True, cwd=elsewhere, timeout=10,
        )


class WaitReportTests(unittest.TestCase):
    def test_inclusive_cutoff_and_total(self):
        result = run_report("4", "10", "13")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "Late 2\nTotal minutes 27\n")
        self.assertEqual(result.stderr, "")

    def test_empty_batch(self):
        result = run_report()
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "Late 0\nTotal minutes 0\n")

    def test_all_early(self):
        result = run_report("9", "0", "9")
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "Late 0\nTotal minutes 18\n")

    def test_bad_input_never_prints_partial_totals(self):
        for token in ("-1", "ten", "10.5"):
            with self.subTest(token=token):
                result = run_report("12", token)
                self.assertEqual(result.returncode, 2)
                self.assertEqual(result.stdout, "")
                self.assertIn("error:", result.stderr)
