"""One shift of synthetic tickets. All durations are whole minutes."""
from csv import reader
from io import StringIO

import pandas as pd


SHIFT = """ticket,hour,queue,wait,handling
T1,9,access,2,6
T2,10,billing,5,7
T3,11,access,8,4
T4,12,billing,1,3
T5,13,access,,2
T6,14,billing,late,4
"""
OWNERS = [("access", "Ada"), ("billing", "Ben")]
FIELDS = ["ticket", "hour", "queue", "wait", "handling"]


def read_shift(text):
    """Fail the file on structural problems. Keep cell text until validation."""
    records = reader(StringIO(text, newline=""), strict=True)
    if next(records, None) != FIELDS:
        raise ValueError("expected the five shift fields in order")
    rows = []
    for row in records:
        if len(row) != len(FIELDS):
            raise ValueError(f"wrong field count at line {records.line_num}")
        rows.append(row)
    frame = pd.DataFrame(rows, columns=FIELDS, dtype="string")
    for key in ("ticket", "queue"):
        frame[key] = frame[key].str.strip()
        if frame[key].eq("").any():
            raise ValueError(f"empty {key}")
    frame = frame.set_index("ticket")
    if not frame.index.is_unique:
        raise ValueError("duplicate ticket")
    return frame


def split_rows(frame):
    """Return complete cases and a rejected frame retaining the raw cells."""
    parsed = frame.copy()
    missing = pd.Series(False, index=frame.index)
    invalid = pd.Series(False, index=frame.index)
    for field, upper in [("hour", 23), ("wait", 9999), ("handling", 9999)]:
        cells = frame[field].str.strip()
        blank = cells.eq("")
        digits = cells.str.fullmatch(r"[0-9]{1,4}")
        values = pd.to_numeric(cells.where(digits), errors="coerce")
        missing |= blank
        invalid |= ~blank & (~digits | values.gt(upper))
        parsed[field] = values
    rejected = frame.loc[missing | invalid].copy()
    rejected["missing"] = missing.loc[rejected.index]
    rejected["invalid"] = invalid.loc[rejected.index]
    clean = parsed.loc[~(missing | invalid)].astype(
        {"hour": "int64", "wait": "int64", "handling": "int64"}
    )
    return clean, rejected


def corrected_waits(clean, changes):
    """Apply a partial Series of signed int64 minute changes to a checked shift."""
    if not changes.index.is_unique or not changes.index.isin(clean.index).all():
        raise ValueError("expected distinct, known ticket IDs")
    if changes.isna().any() or changes.dtype != "int64":
        raise ValueError("expected signed int64 corrections without missing cells")
    if not changes.between(-9999, 9999).all():
        raise ValueError("correction too large")
    aligned = changes.reindex(clean.index, fill_value=0)
    result = clean["wait"] + aligned
    if not result.between(0, 9999).all():
        raise ValueError("corrected wait out of range")
    return result


def manual_summary(clean):
    counts = {}
    totals = {}
    for row in clean.itertuples():
        counts[row.queue] = counts.get(row.queue, 0) + 1
        totals[row.queue] = totals.get(row.queue, 0) + row.wait
    return {key: (counts[key], totals[key] / counts[key]) for key in counts}


def summary(clean):
    return clean.groupby("queue", sort=True).agg(
        tickets=("wait", "size"), mean_wait=("wait", "mean")
    )


def assign_owners(clean, owners):
    directory = pd.DataFrame(owners, columns=["queue", "owner"], dtype="string")
    for field in ("queue", "owner"):
        directory[field] = directory[field].str.strip()
        if directory[field].isna().any() or directory[field].eq("").any():
            raise ValueError(f"missing {field} in directory")
    joined = clean.reset_index().merge(
        directory, on="queue", how="left", validate="many_to_one", indicator=True
    )
    if not joined["_merge"].eq("both").all():
        raise ValueError("unmapped queue")
    result = joined.drop(columns="_merge").set_index("ticket")
    if not result.index.equals(clean.index):
        raise ValueError("ticket order or membership changed")
    return result


if __name__ == "__main__":
    complete, problems = split_rows(read_shift(SHIFT))
    print(problems[["wait", "missing", "invalid"]])
    print(manual_summary(complete))
    print(summary(complete))
    print(assign_owners(complete, OWNERS))
