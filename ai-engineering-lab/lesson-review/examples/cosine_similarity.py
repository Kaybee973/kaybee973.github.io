"""Reference cosine similarity for nonempty lists or tuples of finite floats."""

from math import fsum, isfinite, sqrt


def unit_vector(values):
    """Return a new list pointing in the same direction, with length one."""
    if not values:
        raise ValueError("A vector must contain at least one coordinate.")
    if not all(isfinite(value) for value in values):
        raise ValueError("Every coordinate must be finite.")

    scale = max(abs(value) for value in values)
    if scale == 0:
        raise ValueError("A zero vector has no direction.")

    scaled = [value / scale for value in values]
    length = sqrt(fsum(value * value for value in scaled))
    return [value / length for value in scaled]


def cosine_similarity(left, right):
    """Return the cosine similarity of two equal-length, nonzero vectors."""
    if len(left) != len(right):
        raise ValueError("Vectors must have the same number of coordinates.")

    left_unit = unit_vector(left)
    right_unit = unit_vector(right)
    score = fsum(a * b for a, b in zip(left_unit, right_unit))
    return max(-1.0, min(1.0, score))


if __name__ == "__main__":
    print(f"{cosine_similarity([3, 4], [0, 15]):.4f}")
