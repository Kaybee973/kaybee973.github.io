"""Count missed urgent cases by support channel in a labelled sample."""

from collections.abc import Iterable


def channel_counts(
    cases: Iterable[tuple[str, bool, bool]],
) -> dict[str, tuple[int, int]]:
    """Return {channel: (misses, urgent cases)} for aligned input records."""
    counts: dict[str, tuple[int, int]] = {}
    for channel, actual_urgent, flagged in cases:
        if not isinstance(channel, str) or not channel.strip():
            raise ValueError("Each case needs a channel.")
        if type(actual_urgent) is not bool or type(flagged) is not bool:
            raise ValueError("Urgency and flag must be Boolean.")

        misses, urgent_cases = counts.get(channel, (0, 0))
        counts[channel] = (
            misses + int(actual_urgent and not flagged),
            urgent_cases + int(actual_urgent),
        )
    return counts


def miss_percentage(misses: int, urgent_cases: int) -> float | None:
    """Express misses as a percentage of urgent cases, if any were observed."""
    if not 0 <= misses <= urgent_cases:
        raise ValueError("Misses must be between zero and the urgent-case count.")
    return 100 * misses / urgent_cases if urgent_cases else None


if __name__ == "__main__":
    sample = (
        [("chat", True, False)] * 4
        + [("chat", True, True)] * 36
        + [("email", True, False)] * 3
        + [("email", True, True)] * 7
        + [("email", False, True)]
    )
    for channel, (misses, urgent_cases) in channel_counts(sample).items():
        percentage = miss_percentage(misses, urgent_cases)
        rate = "unavailable" if percentage is None else f"{percentage:.0f}%"
        print(f"{channel}: {misses}/{urgent_cases} urgent cases missed ({rate})")
