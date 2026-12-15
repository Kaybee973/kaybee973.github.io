"""Render the validated shift offline. The caller owns each returned figure."""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")  # Select a file renderer before importing pyplot.
import matplotlib.pyplot as plt

from ticket_tables import SHIFT, read_shift, split_rows

EDGES = (0, 2, 4, 6, 8)


def count_bins(waits, edges):
    """Count whole minutes. The right end belongs only to the final interval."""
    if len(edges) < 2 or any(not left < right for left, right in zip(edges, edges[1:])):
        raise ValueError("edges must increase")
    counts = [0] * (len(edges) - 1)
    for wait in waits:
        if not edges[0] <= wait <= edges[-1]:
            raise ValueError("bin range misses a wait")
        for index, right in enumerate(edges[1:]):
            if wait < right or index == len(counts) - 1:
                counts[index] += 1
                break
    return counts


def hourly_profile(clean, hours):
    """Summarise one validated day over the requested reporting window."""
    if not isinstance(hours, range) or hours.step != 1 or not 0 <= hours.start < hours.stop <= 24:
        raise ValueError("expected a consecutive range of hours within one day")
    if not clean["hour"].isin(hours).all():
        raise ValueError("reporting window excludes a ticket")
    grouped = clean.groupby("hour").agg(tickets=("wait", "size"), mean_wait=("wait", "mean"))
    profile = grouped.reindex(hours)
    profile["tickets"] = profile["tickets"].fillna(0).astype("int64")
    return profile


def draw(clean, excluded):
    """Show one observed ticket per consecutive hour of a single day."""
    by_time = clean.sort_values("hour")
    hours = by_time["hour"].tolist()
    if not hours or any(b - a != 1 for a, b in zip(hours, hours[1:])):
        raise ValueError("need one observation per consecutive hour")
    waits = by_time["wait"].tolist()
    reference = count_bins(waits, EDGES)
    fig, (trend, distribution, pairs) = plt.subplots(1, 3, figsize=(12, 4), layout="constrained")
    try:
        fig.suptitle(f"Shift sample · {len(clean)} complete tickets · {excluded} excluded")
        trend.plot(hours, waits, marker="o")
        trend.set(xlabel="Hour of day (UTC)", ylabel="Wait (min)", xticks=hours, ylim=(0, None))
        counts, _, _ = distribution.hist(waits, bins=EDGES, edgecolor="white")
        if counts.tolist() != reference:
            raise RuntimeError("bin totals disagree")
        distribution.set(xlabel="Wait (min)", ylabel="Tickets", xticks=EDGES,
                         yticks=range(max(reference) + 1))
        pairs.scatter(waits, by_time["handling"], marker="x")
        pairs.set(xlabel="Wait (min)", ylabel="Handling (min)", xlim=(0, None), ylim=(0, None))
        return fig
    except BaseException:
        plt.close(fig)
        raise


def export(path):
    clean, rejected = split_rows(read_shift(SHIFT))
    fig = draw(clean, len(rejected))
    try:
        fig.savefig(path, format="png", dpi=120, facecolor="white")
    finally:
        plt.close(fig)


if __name__ == "__main__":
    target = Path("shift.png")
    export(target)
    print(target.resolve())
