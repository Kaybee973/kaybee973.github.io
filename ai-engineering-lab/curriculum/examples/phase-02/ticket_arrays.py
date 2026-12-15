"""Compare two ways to add planning allowances to [wait, handling] minutes."""
from timeit import repeat

import numpy as np


DURATIONS = [[2, 6], [5, 7], [8, 4], [1, 3]]
ALLOWANCES = [1, 2]


def validate_rows(rows):
    """The input contract is a nonempty list of two-integer lists."""
    if not isinstance(rows, list) or not rows:
        raise ValueError("expected a nonempty list")
    for row in rows:
        if not isinstance(row, list) or len(row) != 2:
            raise ValueError("expected [wait, handling] per ticket")
        if any(type(value) is not int or not 0 <= value <= 9999 for value in row):
            raise ValueError("minutes must be whole numbers from 0 through 9999")


def validated_array(rows):
    validate_rows(rows)
    return np.array(rows, dtype=np.int64)


def python_totals(rows, allowances):
    """Arithmetic only. The caller checks the input contract before timing."""
    totals = []
    for wait, handling in rows:
        planned_wait = wait + allowances[0]
        planned_handling = handling + allowances[1]
        totals.append(planned_wait + planned_handling)
    return totals


def array_totals(values, allowances):
    """Arithmetic on validated arrays with shapes (tickets, 2) and (2,)."""
    adjusted = values + allowances
    return adjusted.sum(axis=1)


def compare(copies=1, calls=10, *, list_io=False):
    """Compare prepared arithmetic or validated list input through list output."""
    if type(copies) is not int or copies < 1 or type(calls) is not int or calls < 1:
        raise ValueError("copies and calls must be positive integers")
    rows = DURATIONS * copies
    extras = np.array(ALLOWANCES, dtype=np.int64)
    if list_io:
        def lists():
            validate_rows(rows)
            return python_totals(rows, ALLOWANCES)

        def arrays():
            return array_totals(validated_array(rows), extras).tolist()
    else:
        values = validated_array(rows)

        def lists():
            return python_totals(rows, ALLOWANCES)

        def arrays():
            return array_totals(values, extras)

    expected = lists()
    result = arrays()
    if expected != (result if list_io else result.tolist()):
        raise RuntimeError("implementations disagree")
    # Keep all samples so a slow run is visible. Times are seconds per call.
    return {
        name: [elapsed / calls for elapsed in repeat(run, number=calls, repeat=5)]
        for name, run in [("lists", lists), ("arrays", arrays)]
    }


if __name__ == "__main__":
    data = validated_array(DURATIONS)
    print("shape, dtype, bytes:", data.shape, data.dtype, data.nbytes)
    print("planned minutes:", array_totals(data, np.array(ALLOWANCES)).tolist())
    for batches in (1, 10000):
        print(len(DURATIONS) * batches, "rows, seconds per call")
        print("prepared arithmetic:", compare(batches))
        print("list input to list output:", compare(batches, list_io=True))
