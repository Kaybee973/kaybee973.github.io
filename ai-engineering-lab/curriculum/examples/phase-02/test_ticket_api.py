"""Deterministic async tests. Neither wall-clock speed nor a live API is required."""
import asyncio
from contextlib import aclosing
import unittest

from ticket_api import PAGES, Response, ScriptedAPI, bounded_map, decode_page, iter_tickets


async def collect(api, **options):
    return [row async for row in iter_tickets(api, **options)]


class PageTests(unittest.TestCase):
    def test_status_before_body(self):
        for status in (204, 400, 404, 429, 503):
            with self.subTest(status=status), self.assertRaisesRegex(RuntimeError, str(status)):
                decode_page(Response(status, b"unavailable"))

    def test_raw_response_and_invalid_encodings(self):
        body = b'{"items": [], "next": null}'
        self.assertEqual(decode_page(Response(200, body, "Application/JSON; charset=utf-8")),
                         ([], None))
        for response in (Response(200, body, "text/html"), Response(200, b"\xff"),
                         Response(200, b"{"), Response(200, b'{"items":[],"next":0,"next":null}'),
                         Response(200, b'{"items":[{"wait":NaN}],"next":null}')):
            with self.subTest(response=response), self.assertRaises(ValueError):
                decode_page(response)


class PaginationTests(unittest.IsolatedAsyncioTestCase):
    async def test_read_through_empty_page_at_exact_limit(self):
        api = ScriptedAPI(PAGES)
        rows = await collect(api, max_pages=3)
        self.assertEqual([row["ticket"] for row in rows], ["T1", "T2"])
        self.assertEqual(api.calls, [None, "A", "B"])

    async def test_empty_final_page(self):
        self.assertEqual(await collect(ScriptedAPI({None: {"items": [], "next": None}})), [])

    async def test_demand_and_close(self):
        api = ScriptedAPI(PAGES)
        async with aclosing(iter_tickets(api)) as rows:
            self.assertEqual(api.calls, [])
            self.assertEqual((await anext(rows))["ticket"], "T1")
        self.assertEqual(api.calls, [None])

    async def test_bad_envelope(self):
        for page in ([], {"items": []}, {"items": [{}], "next": False},
                     {"items": [], "next": " "}, {"items": {}, "next": None},
                     {"items": [{}, "bad"], "next": None},
                     {"items": [], "next": None, "extra": 1}):
            with self.subTest(page=page), self.assertRaises(ValueError):
                await collect(ScriptedAPI({None: page}))

    async def test_routes_record_validation_to_caller(self):
        row = {"ticket": "T1", "wait": -1}
        api = ScriptedAPI({None: {"items": [row, row], "next": None}})
        self.assertEqual(await collect(api), [row, row])

    async def test_repeated_cursor(self):
        api = ScriptedAPI({**PAGES, "B": {"items": [], "next": "A"}})
        with self.assertRaisesRegex(ValueError, "cycle"):
            await collect(api)
        self.assertEqual(api.calls, [None, "A", "B"])

    async def test_stop_before_over_budget_request(self):
        api = ScriptedAPI(PAGES)
        with self.assertRaisesRegex(ValueError, "limit"):
            await collect(api, max_pages=2)
        self.assertEqual(api.calls, [None, "A"])

    async def test_bad_settings_start_no_requests(self):
        api = ScriptedAPI(PAGES)
        for options in ({"timeout": float("nan")}, {"timeout": float("inf")},
                        {"timeout": 0}, {"timeout": True}, {"max_pages": 2.5},
                        {"max_pages": False}, {"max_pages": 0}):
            with self.subTest(options=options), self.assertRaises(ValueError):
                await collect(api, **options)
        self.assertEqual(api.calls, [])

    async def test_second_request_failure_is_not_eof(self):
        for fault, expected in ((503, RuntimeError), (TimeoutError(), TimeoutError)):
            api = ScriptedAPI({**PAGES, "A": fault})
            with self.assertRaises(expected):
                await collect(api)
            self.assertEqual(api.calls, [None, "A"])

    async def test_stalled_request_cleans_up(self):
        released = asyncio.Event()

        class Stalled:
            async def get_page(self, cursor):
                try:
                    await asyncio.Event().wait()
                finally:
                    released.set()

        with self.assertRaises(TimeoutError):
            await collect(Stalled(), timeout=0.01)
        self.assertTrue(released.is_set())


class WorkerTests(unittest.IsolatedAsyncioTestCase):
    async def test_limit_and_order(self):
        active = peak = 0
        finished = []
        second = asyncio.Event()

        async def fetch(value):
            nonlocal active, peak
            active += 1
            peak = max(peak, active)
            try:
                if value == 1:
                    await second.wait()
                if value == 2:
                    second.set()
                finished.append(value)
                return value * 10
            finally:
                active -= 1

        async with asyncio.timeout(2):
            results = await bounded_map(fetch, [1, 2, 3, 4], limit=2)
        self.assertEqual((peak, active), (2, 0))
        self.assertEqual(finished[0], 2)
        self.assertEqual(results, [10, 20, 30, 40])

    async def test_empty_and_one_worker(self):
        async def echo(value):
            return value

        self.assertEqual(await bounded_map(echo, [], limit=4), [])
        self.assertEqual(await bounded_map(echo, ["a", "b"], limit=1), ["a", "b"])
        for limit in (0, -1, True, 1.5):
            with self.assertRaises(ValueError):
                await bounded_map(echo, [1], limit=limit)

    async def test_failure_cancels_and_joins_sibling(self):
        started, released = asyncio.Event(), asyncio.Event()

        async def fetch(job):
            if job == "fail":
                await started.wait()
                raise LookupError("missing queue")
            try:
                started.set()
                await asyncio.Event().wait()
            finally:
                released.set()

        async with asyncio.timeout(2):
            with self.assertRaises(ExceptionGroup) as error:
                await bounded_map(fetch, ["wait", "fail"], limit=2)
        self.assertIsInstance(error.exception.exceptions[0], LookupError)
        self.assertTrue(released.is_set())

    async def test_caller_cancels_batch(self):
        started, released = asyncio.Event(), asyncio.Event()

        async def fetch(value):
            try:
                started.set()
                await asyncio.Event().wait()
            finally:
                released.set()

        async with asyncio.timeout(2):
            task = asyncio.create_task(bounded_map(fetch, [1, 2], limit=1))
            await started.wait()
            task.cancel()
            with self.assertRaises(asyncio.CancelledError):
                await task
        self.assertTrue(released.is_set())

    async def test_child_cancellation_cannot_publish_a_placeholder(self):
        async def fetch(value):
            raise asyncio.CancelledError()

        with self.assertRaises(asyncio.CancelledError):
            await bounded_map(fetch, [1], limit=1)


if __name__ == "__main__":
    unittest.main()
