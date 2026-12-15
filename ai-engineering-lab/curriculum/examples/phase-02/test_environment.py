from importlib import metadata
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from environment_check import candidates, read_pins, differences


class EnvironmentTests(unittest.TestCase):
    def test_intersection(self):
        offered = [1, 2, 3, 4, 5]
        self.assertEqual(candidates(candidates(offered, 2, 5), 3, 6), [3, 4])
        self.assertEqual(candidates(offered, 3, 3), [])
        self.assertEqual(candidates([2, 4, 8], 2, 8), [2, 4])
        self.assertEqual(candidates([], 2, 6), [])

    def test_mismatch_and_missing(self):
        def installed(name):
            if name == "absent":
                raise metadata.PackageNotFoundError(name)
            return "1"

        self.assertEqual(list(differences({"ok": "1"}, installed)), [])
        self.assertEqual(list(differences({"strict": "1.0"}, installed)),
                         ["strict: expected 1.0, found 1"])
        result = differences({"ok": "1", "old": "2", "absent": "3"}, installed)
        self.assertEqual(list(result), ["old: expected 2, found 1", "absent: expected 3, found missing"])

    def test_snapshot(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "pins.txt"
            path.write_text("# fixture\n\nengine==1.2\n", encoding="utf-8")
            self.assertEqual(read_pins(path), {"engine": "1.2"})
            path.write_text("Shift_Clock==1.2.3\n", encoding="utf-8")
            self.assertEqual(read_pins(path), {"shift-clock": "1.2.3"})
            for text in ("", "a>=2", "a==", "a==1\na==2", "==2", "a==1.*",
                         "a==2.1b1", "a==1..2", "bad name==2", "A_B==1\na-b==2"):
                with self.subTest(text=text):
                    path.write_text(text, encoding="utf-8")
                    with self.assertRaises(ValueError):
                        read_pins(path)

    def test_cli_status(self):
        script = Path(__file__).resolve().with_name("environment_check.py")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "pins.txt"

            def run_check(text):
                path.write_text(text, encoding="utf-8")
                return subprocess.run(
                    [sys.executable, "-I", "-S", str(script), str(path)],
                    cwd=folder, capture_output=True, text=True,
                )

            missing = run_check("shift-clock==2")
            self.assertEqual(missing.returncode, 1)
            self.assertIn("shift-clock: expected 2, found missing", missing.stdout)
            self.assertIn("0/1 pins match", missing.stdout)
            malformed = run_check("shift-clock>=2")
            self.assertEqual(malformed.returncode, 2)
            self.assertIn("line 1", malformed.stderr)


if __name__ == "__main__":
    unittest.main()
