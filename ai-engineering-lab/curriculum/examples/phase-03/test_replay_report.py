"""Local acceptance tests. Install the 3.5 dependencies and save all three modules together."""
import sqlite3
import unittest

from replay_report import reconstruct
from ticket_ingest import ScriptedSource, checkpoint, setup


def observation(key, ticket, queue, happened, arrived, wait):
    return dict(event_id=key, ticket_id=ticket, queue=queue, event_minute=happened,
                available_minute=arrived, wait_minutes=wait)


def fixture():
    first = observation("F1", "01", "access", 2, 3, None)
    return [
        first,
        observation("F2", "1", "billing", 4, 4, 0),
        first.copy(),
        observation("F3", "01", "access", 9, 12, 7),
        observation("F4", "B", "access", 17, 18, 3),
        observation("F5", "B", "access", 19, 20, 5),
        observation("F6", "C", "billing", 24, 27, 8),
    ]


DECISIONS = [dict(ticket_id=t, cutoff_minute=c) for t, c in
             [("01", 10), ("1", 10), ("B", 20), ("C", 30)]]
DIRECTORY = [("access", "Ada"), ("billing", "Ben")]


class ReplayTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        setup(self.db)
        self.source = ScriptedSource(fixture(), page_size=2, timeouts={2: 1})

    def report(self, directory=DIRECTORY, decisions=DECISIONS):
        return reconstruct(self.db, self.source, decisions, directory)

    def test_first_run_and_restart(self):
        first = self.report()
        self.assertEqual((first["added"], first["position"]), (6, 7))
        self.assertEqual(first["groups"], {
            "Ada": {"tickets": 2, "measured": 1, "minutes": 5},
            "Ben": {"tickets": 2, "measured": 2, "minutes": 8}
        })
        self.assertEqual([r["event_id"] for r in first["bundle"]["rows"]],
                         ["F1", "F2", "F5", "F6"])
        self.assertEqual(first["bundle"]["manifest"]["split_counts"],
                         {"train": 2, "validation": 1, "test": 1})
        self.assertEqual(self.report(), dict(first, added=0))

    def test_new_input_after_decision(self):
        before = self.report()
        self.source.append(observation("F7", "B", "billing", 20, 31, 6))
        after = self.report()
        self.assertEqual((after["added"], after["position"]), (1, 8))
        self.assertEqual(after["groups"], before["groups"])
        self.assertEqual(after["bundle"]["rows"], before["bundle"]["rows"])
        self.assertNotEqual(after["bundle"]["manifest"]["events_sha256"],
                            before["bundle"]["manifest"]["events_sha256"])

    def test_replay_and_conflict(self):
        first = self.report()
        self.source.append(fixture()[0])
        self.assertEqual(self.report(), dict(first, added=0, position=8))
        self.source.append(dict(fixture()[0], wait_minutes=1))
        with self.assertRaises(ValueError):
            self.report()
        self.assertEqual(checkpoint(self.db), 8)

    def test_directory_must_map_every_selected_queue_once(self):
        for invalid in (DIRECTORY + [DIRECTORY[0]], DIRECTORY[:1],
                        DIRECTORY + [("billing", "Jo")], [("access", " "), DIRECTORY[1]]):
            with self.subTest(directory=invalid), self.assertRaises(ValueError):
                self.report(invalid)
        self.assertEqual(self.report()["position"], 7)

    def test_one_owner_can_cover_both_queues(self):
        result = self.report([("billing", "K"), ("access", "K")])
        self.assertEqual(result["groups"], {"K": {"tickets": 4, "measured": 3, "minutes": 13}})

    def test_rebuild_from_committed_events_after_bad_decision(self):
        with self.assertRaises(ValueError):
            self.report(decisions=[dict(DECISIONS[0], cutoff_minute=2), *DECISIONS[1:]])
        self.assertEqual(checkpoint(self.db), 7)
        self.assertEqual(self.report()["added"], 0)


if __name__ == "__main__":
    unittest.main()
