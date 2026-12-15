"""Reference implementation for the cumulative Python practical."""


async def summarise(rows, limit):
    """Consume at most limit + 1 rows, returning queue -> (count, max wait)."""
    if type(limit) is not int or limit < 1:
        raise ValueError("expected a positive row limit")
    seen = set()
    summary = {}
    async for row in rows:
        if len(seen) == limit:
            raise ValueError("shift too large")
        if type(row) is not dict or row.keys() != {"ticket", "queue", "wait"}:
            raise ValueError("unexpected record shape")
        ticket, queue, wait = row["ticket"], row["queue"], row["wait"]
        if any(type(key) is not str or not key.strip() for key in (ticket, queue)):
            raise ValueError("blank or non-text key")
        if ticket in seen:
            raise ValueError("repeated ticket")
        if type(wait) is not int or wait < 0:
            raise ValueError("expected nonnegative whole minutes")
        seen.add(ticket)
        count, longest = summary.get(queue, (0, 0))
        summary[queue] = count + 1, max(longest, wait)
    return summary
