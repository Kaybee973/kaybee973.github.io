"""Scripted ticket pages and bounded, independent lookups. Python 3.11+."""
import asyncio
from dataclasses import dataclass
import json
from math import isfinite


@dataclass(frozen=True)
class Response:
    status: int
    body: bytes
    content_type: str = "application/json"


class ScriptedAPI:
    """Map each requested cursor to a page, raw response, error status or exception."""

    def __init__(self, pages):
        self.pages = pages
        self.calls = []

    async def get_page(self, cursor):
        self.calls.append(cursor)
        await asyncio.sleep(0)  # Give other tasks a turn without using a network.
        action = self.pages[cursor]
        if isinstance(action, Exception):
            raise action
        if isinstance(action, Response):
            return action
        if type(action) is int:
            return Response(action, b"")
        return Response(200, json.dumps(action, allow_nan=False).encode("utf-8"))


def unique_fields(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate JSON key")
        result[key] = value
    return result


def reject_constant(value):
    raise ValueError(f"invalid JSON number {value}")


def decode_page(response):
    """Check transport and page structure. Ticket field rules belong to the caller."""
    if response.status != 200:
        raise RuntimeError(f"unexpected HTTP status {response.status}")
    media_type = response.content_type.partition(";")[0].strip().lower()
    if media_type != "application/json":
        raise ValueError("expected JSON")
    page = json.loads(response.body.decode("utf-8"), object_pairs_hook=unique_fields,
                      parse_constant=reject_constant)
    if not isinstance(page, dict) or set(page) != {"items", "next"}:
        raise ValueError("expected items and next")
    rows, cursor = page["items"], page["next"]
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise ValueError("items must be a list of objects")
    if cursor is not None and (not isinstance(cursor, str) or not cursor.strip()):
        raise ValueError("next must be null or a nonblank string")
    return rows, cursor


async def iter_tickets(api, *, timeout=2.0, max_pages=100):
    """One request at a time. timeout is a per-request budget in seconds."""
    if type(max_pages) is not int or max_pages <= 0:
        raise ValueError("max_pages must be a positive integer")
    if type(timeout) not in (int, float) or not isfinite(timeout) or timeout <= 0:
        raise ValueError("timeout must be finite and positive")
    cursor = None
    visited = set()
    for _ in range(max_pages):
        visited.add(cursor)
        async with asyncio.timeout(timeout):
            response = await api.get_page(cursor)
        rows, cursor = decode_page(response)
        if cursor is not None and cursor in visited:
            raise ValueError("cursor cycle")
        for row in rows:
            yield row
        if cursor is None:
            return
    raise ValueError("page limit exceeded")


async def bounded_map(fetch, values, *, limit):
    """Apply an async function to an independent, finite sequence in input order."""
    if type(limit) is not int or limit <= 0:
        raise ValueError("limit must be a positive integer")
    results = [None] * len(values)
    pending = enumerate(values)

    async def worker():
        for index, value in pending:
            results[index] = await fetch(value)

    async with asyncio.TaskGroup() as group:
        tasks = [group.create_task(worker()) for _ in range(min(limit, len(values)))]
    # A cancelled child alone does not make TaskGroup raise. Reject incomplete output.
    for task in tasks:
        task.result()
    return results


PAGES = {
    None: {"items": [{"ticket": "T1", "queue": "access", "wait": 2}], "next": "A"},
    "A": {"items": [], "next": "B"},
    "B": {"items": [{"ticket": "T2", "queue": "billing", "wait": 5}], "next": None},
}


async def main():
    api = ScriptedAPI(PAGES)
    owners = {"access": "Ada", "billing": "Ben"}

    async def lookup(queue):
        await asyncio.sleep(0)
        return owners[queue]

    async with asyncio.timeout(5):
        rows = [row async for row in iter_tickets(api)]
        names = await bounded_map(lookup, [row["queue"] for row in rows], limit=2)
    print("Calls:", api.calls)
    print("Assignments:", [(row["ticket"], name) for row, name in zip(rows, names)])


if __name__ == "__main__":
    asyncio.run(main())
