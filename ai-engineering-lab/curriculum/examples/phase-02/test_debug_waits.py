from io import StringIO
import unittest

from debug_waits import InvalidWait, Summary, original, parse_wait, run, run_manual, summarise


class DebugWaitTests(unittest.TestCase):
    def test_reproduce(self):
        with self.assertRaises(ValueError):
            original(["30", "late"])

    def test_parse(self):
        self.assertEqual(parse_wait(" 0\n"), 0)
        self.assertEqual(parse_wait(" +1_000 "), 1000)
        for text in ("-1", "", "3.5"):
            with self.subTest(text=text), self.assertRaises(InvalidWait):
                parse_wait(text)
        with self.assertRaises(TypeError):
            parse_wait(False)

    def test_cause(self):
        with self.assertRaises(InvalidWait) as raised:
            parse_wait("late")
        self.assertIsInstance(raised.exception.__cause__, ValueError)

    def test_accounting_and_diagnostics(self):
        with self.assertLogs("wait_audit", level="WARNING") as captured:
            result = summarise(iter(["30", "private text", "0", "15"]))
        self.assertEqual(result, Summary(45, 3, 1))
        self.assertEqual(result.average(), 15)
        self.assertEqual(captured.output, ["WARNING:wait_audit:row 2 rejected (expected an integer)"])

    def test_empty_and_all_bad(self):
        self.assertIsNone(summarise([]).average())
        self.assertEqual(summarise(["0"]).average(), 0)
        with self.assertLogs("wait_audit", level="WARNING"):
            report = summarise(["late", "-1"])
        self.assertEqual(report, Summary(0, 0, 2))
        self.assertIsNone(report.average())

    def test_borrowed(self):
        with StringIO("3\n") as source:
            self.assertEqual(summarise(source), Summary(3, 1, 0))
            self.assertFalse(source.closed)

    def test_owned(self):
        for runner in (run_manual, run):
            source = StringIO("5\n")
            self.assertEqual(runner(lambda: source), Summary(5, 1, 0))
            self.assertTrue(source.closed)

    def test_midstream_failure(self):
        class Interrupted(StringIO):
            def __iter__(self):
                yield "5"
                raise OSError("stream interrupted")

        for runner in (run_manual, run):
            source = Interrupted()
            with self.assertRaisesRegex(OSError, "interrupted"):
                runner(lambda: source)
            self.assertTrue(source.closed)


if __name__ == "__main__":
    unittest.main()
