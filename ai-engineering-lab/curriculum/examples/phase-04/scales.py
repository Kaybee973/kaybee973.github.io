"""A timing rule and a capacity check. All times are in milliseconds."""
import math


def predict(count):
    """Return the estimated duration for a batch in the measured range."""
    if type(count) is not int or not 0 <= count <= 8:
        raise ValueError("expected a whole count from 0 through 8")
    return 6 + 4 * count


def examples(counts, observed):
    if not isinstance(counts, (tuple, list)) or not isinstance(observed, (tuple, list)):
        raise ValueError("expected two lists or tuples")
    if not counts or len(counts) != len(observed):
        raise ValueError("expected at least one matched observation")
    for count, duration in zip(counts, observed, strict=True):
        predict(count)
        if type(duration) not in (int, float) or not 0 <= duration <= 1_000_000:
            raise ValueError("expected a finite duration from 0 through 1,000,000 ms")


def report(counts, observed):
    """Return signed errors, their mean and their root mean square."""
    examples(counts, observed)
    errors = []
    for count, duration in zip(counts, observed, strict=True):
        errors.append(predict(count) - duration)
    size = len(errors)
    mean = math.fsum(errors) / size
    mean_square = math.fsum(error * error for error in errors) / size
    return errors, mean, math.sqrt(mean_square)


def numpy_report(counts, observed):
    """Use 1-D arrays after the same input checks as the loop."""
    import numpy as np

    examples(counts, observed)
    n = np.asarray(counts, dtype=np.float64)
    actual = np.asarray(observed, dtype=np.float64)
    errors = (6 + 4 * n) - actual
    return errors.tolist(), float(errors.mean()), float(np.sqrt(np.mean(np.square(errors))))


def steps(start, target):
    """Smallest nonnegative number of whole doublings to cover a workload."""
    if any(type(x) is not int or x <= 0 for x in (start, target)):
        raise ValueError("capacity and target must be positive integers")
    capacity = start
    count = 0
    while capacity < target:
        capacity *= 2
        count += 1
    return count


if __name__ == "__main__":
    print(report([2, 3], [11, 22]))
    print(numpy_report([2, 3], [11, 22]))
    print(steps(8, 64), steps(8, 65))
