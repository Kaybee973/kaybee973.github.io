"""Integer matrix arithmetic for a request-cost fixture, checked against NumPy."""
from numbers import Integral

COUNTS = [[3, 1], [0, 4], [2, 2]]  # requests by [reset, review] counts
COSTS = [[2, 5], [1, 3]]           # services by milliseconds per operation


def grid(rows):
    """Validate a nonempty rectangular grid before pairing rows with columns."""
    if not isinstance(rows, (list, tuple)) or not rows:
        raise ValueError("expected at least one row")
    if not all(isinstance(row, (list, tuple)) and row for row in rows):
        raise ValueError("expected nonempty rows")
    width = len(rows[0])
    if any(len(row) != width for row in rows):
        raise ValueError("ragged matrix")
    if any(isinstance(x, bool) or not isinstance(x, Integral) for row in rows for x in row):
        raise ValueError("expected integer entries")
    return [[int(x) for x in row] for row in rows]


def transpose(rows):
    return [list(column) for column in zip(*grid(rows), strict=True)]


def matmul(left, right):
    a = grid(left)
    columns = transpose(right)
    if len(a[0]) != len(columns[0]):
        raise ValueError("left columns must match right rows")
    return [[sum(x*y for x, y in zip(row, col, strict=True)) for col in columns] for row in a]


def transform(matrix, coordinates):
    product = matmul(matrix, [[x] for x in coordinates])
    return [row[0] for row in product]


def batch_cost(counts, costs):
    x, w = grid(counts), grid(costs)
    if any(v < 0 for matrix in (x, w) for row in matrix for v in row):
        raise ValueError("negative counts or costs")
    return matmul(x, transpose(w))


def numpy_cost(counts, costs):
    """Reject possible int64 overflow before using fixed-width matrix arithmetic."""
    import numpy as np
    x, w = grid(counts), grid(costs)
    if len(x[0]) != len(w[0]) or any(v < 0 for m in (x,w) for row in m for v in row):
        raise ValueError("expected compatible nonnegative count and cost matrices")
    largest_x = max(map(max,x))
    largest_w = max(map(max,w))
    limit = 2**63 - 1
    if max(largest_x,largest_w) > limit or len(x[0])*largest_x*largest_w > limit:
        raise ValueError("input exceeds this fixed-width implementation's safe bound")
    return (np.array(x,dtype=np.int64) @ np.array(w,dtype=np.int64).T).tolist()


if __name__ == "__main__":
    print(batch_cost(COUNTS, COSTS))
    print(numpy_cost(COUNTS, COSTS))
