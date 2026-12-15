"""Save next to your shift_check.py and run python -m unittest -v test_shift_check."""
import asyncio
import unittest

from shift_check import summarise


async def feed(*rows):
    for row in rows:
        yield row


def record(ticket="A", queue="access", wait=0):
    return {"ticket": ticket, "queue": queue, "wait": wait}


class ShiftTests(unittest.IsolatedAsyncioTestCase):
    async def test_exact_limit_and_interleaved_queues(self):
        rows = [record(), record("B", "billing", 3), record("C", wait=7),
                record("D", wait=5)]
        before = [row.copy() for row in rows]
        result = await summarise(feed(*rows), 4)
        self.assertEqual(result, {"access": (3, 7), "billing": (1, 3)})
        self.assertEqual(rows, before)

    async def test_identity_and_fresh_state(self):
        rows = [record("01"), record("1")]
        self.assertEqual(await summarise(feed(*rows), 2), {"access": (2, 0)})
        self.assertEqual(await summarise(feed(), 1), {})
        self.assertEqual(await summarise(feed(record("1")), 1), {"access": (1, 0)})

    async def test_duplicate_across_queues(self):
        with self.assertRaises(ValueError):
            await summarise(feed(record(), record("B"), record(queue="billing")), 3)

    async def test_malformed_records(self):
        for bad in (None, [], {}, {"ticket": "A", "queue": "access"},
                    dict(record(), extra=1), record(" "), record(1), record(queue=""),
                    record(queue=None), *(record(wait=w) for w in (True, -1, 0.0, "0", None))):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                await summarise(feed(record("B"), bad), 3)

    async def test_stop_at_first_overflow(self):
        async def source():
            yield record()
            yield record("B")
            self.fail("read beyond first excess record")
        with self.assertRaises(ValueError):
            await summarise(source(), 1)

    async def test_reject_limit_before_reading(self):
        async def unexpected():
            self.fail("source opened for invalid limit")
            yield
        for limit in (True, "2", 2.0, -1, 0):
            with self.subTest(limit=limit), self.assertRaises(ValueError):
                await summarise(unexpected(), limit)

    async def test_source_errors_propagate(self):
        async def interrupted(error):
            yield record()
            raise error
        for error in (TimeoutError, asyncio.CancelledError):
            with self.subTest(error=error), self.assertRaises(error):
                await summarise(interrupted(error), 5)
