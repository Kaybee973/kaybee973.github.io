"""Run the checked-in Python and SQL walkthroughs as displayed, including HTML escapes."""
from contextlib import closing, redirect_stdout
from html import unescape
from io import StringIO
import json
from pathlib import Path
import re
import sqlite3
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1] / "curriculum"
sys.path.insert(0, str(ROOT / "examples" / "phase-03"))
import ticket_ingest
import ticket_pipeline
import ticket_sql


class Walkthroughs(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        source = """
            const pages = [];
            for (let n = 1; n <= 5; n++) {
              const { lesson } = await import('./data-0' + n + '.mjs');
              pages.push(lesson.html);
            }
            console.log(JSON.stringify(pages));
        """
        cls.pages = json.loads(subprocess.check_output(
            ["node", "--input-type=module", "-e", source], cwd=ROOT / "content"))

    def snippets(self, lesson):
        self.namespace = {}
        self.blocks = [unescape(s) for s in re.findall(
            r"<pre[^>]*><code>(.*?)</code></pre>", self.pages[lesson - 1], re.S)]

    def block(self, start):
        matches = [s for s in self.blocks if s.startswith(start)]
        self.assertEqual(len(matches), 1, start)
        return matches[0]

    def example(self, start, **context):
        self.namespace.update(context)
        with redirect_stdout(StringIO()) as output:
            exec(self.block(start), self.namespace)
        return output.getvalue().splitlines()

    def test_contract(self):
        self.snippets(1)
        self.assertEqual(self.example("tickets ="), ["3", "2", "1"])
        self.assertEqual(self.example("def describe"), ["(2, 1, 3.0)", "(0, 1, None)"])
        self.assertEqual(self.example("def convert"), ["6", "0"])
        with self.assertRaises(ValueError):
            self.namespace["convert"](361)
        self.assertEqual(self.example("from ticket_contract import normalise"), ["6 360"])
        self.assertEqual(self.example("from ticket_contract import EXAMPLE, from_csv, from_json"), ["True"])
        self.assertEqual(self.example("from ticket_contract import EXAMPLE, from_csv, visible"),
                         ["8 ['E1', 'E2']", "11 ['E1', 'E2', 'E3']"])

    def test_sql(self):
        self.snippets(2)
        self.assertEqual(self.example("from contextlib"), ["[('E1',), ('E3',), ('E5',)]"])
        rows = ticket_sql.OBSERVATIONS
        self.example("latest =", rows=rows, cutoff=10)
        self.assertEqual(self.namespace["latest"]["T1"], ((6, 7, "E3"), "access", 6))
        with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
            db.executescript(self.block("CREATE TABLE"))
            db.executemany("INSERT INTO directory VALUES (?, ?)", ticket_sql.QUEUES)
            self.example('db.execute("BEGIN")', db=db, checked_rows=ticket_sql.checked_rows)
            joined = db.execute(self.block("SELECT d.queue, o.event_id"), (5,)).fetchall()
            self.assertEqual(joined[-1], ("billing", None, None))
            self.assertEqual(db.execute(self.block("SELECT d.queue, d.owner"), (10,)).fetchone(),
                             ("access", "Ada", 3, 3, 8 / 3))
            for minute in range(14):
                self.assertEqual(db.execute(self.block("WITH ranked"), (minute,)).fetchall(),
                                 ticket_sql.manual_report(rows, minute))
            for statement in ("", self.block("CREATE INDEX")):
                if statement:
                    db.execute(statement)
                self.assertEqual(db.execute(self.block("SELECT event_id"), ("access", 10)).fetchall(),
                                 [("E1",), ("E2",), ("E3",)])

    def test_ingestion(self):
        self.snippets(3)
        self.assertEqual(self.example("from ticket_ingest import sample"), ["['E1', 'E2', 'E3']", "True"])
        self.assertEqual(self.example("from ticket_ingest import ScriptedSource"),
                         ["[(1, 'E1'), (2, 'E2')]", "[(3, 'E2'), (4, 'E3')]", "[(5, 'E4')]"])
        source = ticket_ingest.ScriptedSource(ticket_ingest.sample(), timeouts={2: 1})
        self.example("for attempt", max_attempts=2, source=source, after=2)
        self.assertEqual([n for n, row in self.namespace["page"]], [3, 4])
        self.assertEqual(self.example("from contextlib"), ["2", "2", "['E1', 'E2', 'E3', 'E4']"])

    def test_quality(self):
        self.snippets(4)
        self.assertEqual(self.example("waits ="), ["4 2 2"])
        self.assertEqual(self.example("from ticket_quality"), ["8 5 [6] [(7, 'schema'), (8, 'schema')]"])
        self.assertEqual(self.example("first ="), ["True", "False"])
        values = self.example("for cutoff")
        self.assertEqual(values[::3], ["['E1', 'E2', 'E3', 'E4']", "['E1', 'E2', 'E3', 'E5']"])
        self.assertEqual(values[2::3], ["True", "True"])
        self.assertIn("'billing': (2, 1, 1)", self.example("replacement =")[0])

    def test_pipeline(self):
        self.snippets(5)
        self.assertEqual(self.example("import ticket_pipeline"),
                         ["A e02 2 2 5", "B e04 1 6 0", "C e06 3 3 None", "D e08 1 3 8"])
        with closing(sqlite3.connect(":memory:")) as db:
            db.row_factory = sqlite3.Row
            for table, records in (("events", ticket_pipeline.EVENTS), ("decisions", ticket_pipeline.DECISIONS)):
                fields = ", ".join(records[0])
                values = ", ".join(":" + field for field in records[0])
                db.execute(f"CREATE TABLE {table} ({fields})")
                db.executemany(f"INSERT INTO {table} VALUES ({values})", records)
            result = [dict(row) for row in db.execute(self.block("WITH ranked"))]
            for row in result:
                self.assertEqual(row.pop("position"), 1)
            self.assertEqual(result, ticket_pipeline.manual_features(ticket_pipeline.EVENTS, ticket_pipeline.DECISIONS))
        self.example("import pandas")
        winners = self.namespace["latest"].sort_values("ticket_id")
        self.assertEqual(list(winners["event_id"]), ["e02", "e04", "e06", "e08"])
        self.example("bundle =")
        self.assertEqual(self.example('print(bundle["manifest"]')[1:], ["1", "05638d8a3ade", "True"])


if __name__ == "__main__":
    unittest.main()
