from collections import Counter
from copy import deepcopy
import unittest

from ticket_counts import TICKETS, completed_channels, copy_trial, frequencies


class CountTests(unittest.TestCase):
    def test_zero_wait_counts_and_pending_is_skipped(self):
        tickets = deepcopy(TICKETS)
        self.assertEqual(completed_channels(tickets), ["web", "web"])
        self.assertEqual(tickets, TICKETS)

    def test_independent_keys_and_counts(self):
        channels = ["mail", "web", "mail"]
        self.assertEqual(frequencies(channels), {"mail": 2, "web": 1})
        self.assertEqual(frequencies(channels), dict(Counter(channels)))
        self.assertEqual(frequencies(completed_channels([])), {})

    def test_rejects_bad_records(self):
        for change in ({"minutes": True}, {"minutes": -1}, {"minutes": "2"},
                       {"minutes": 4.0}, {"channel": "sms"}, {"id": " "},
                       {"id": [1]}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                completed_channels([{**TICKETS[0], **change}])
        with self.assertRaises(ValueError):
            completed_channels([None])
        with self.assertRaises(KeyError):
            completed_channels([{"channel": "web", "id": "A"}])

    def test_duplicate_even_if_pending(self):
        with self.assertRaisesRegex(ValueError, "duplicate"):
            completed_channels([TICKETS[1], TICKETS[1]])

    def test_object_graph(self):
        original = deepcopy(TICKETS[0])
        alias, shallow, independent = copy_trial(original)
        self.assertIs(alias, original)
        self.assertIsNot(shallow, original)
        self.assertIs(shallow["tags"], original["tags"])
        self.assertIsNot(independent["tags"], original["tags"])
        self.assertEqual(original["tags"], ["new", "seen"])
        self.assertEqual(shallow["channel"], "mail")
        self.assertEqual(original["channel"], "web")
        self.assertEqual(independent, TICKETS[0])


if __name__ == "__main__":
    unittest.main()
