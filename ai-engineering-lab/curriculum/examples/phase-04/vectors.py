"""Trace vector arithmetic on bounded, finite feature vectors in shared axis order."""
from math import fsum

AXES = ("retrieval_ms", "generation_ms")


def vector(values):
    """Bound the teaching inputs so squared products fit in binary64."""
    if not isinstance(values, (list, tuple)) or not 1 <= len(values) <= 1024:
        raise ValueError("expected 1 through 1024 coordinates")
    if any(type(v) not in (int, float) or not -1e100 <= v <= 1e100 for v in values):
        raise ValueError("expected finite numeric coordinates of magnitude at most 1e100")
    return tuple(float(v) for v in values)


def ordered(row, axes=AXES):
    if not axes or len(set(axes)) != len(axes) or set(row) != set(axes):
        raise ValueError("expected one measurement for each named axis")
    return vector([row[key] for key in axes])


def pair(left, right):
    a, b = vector(left), vector(right)
    if len(a) != len(b):
        raise ValueError("different dimensions")
    return a, b


def add(left, right):
    a, b = pair(left, right)
    return tuple(x + y for x, y in zip(a, b, strict=True))


def scale(values, factor):
    a = vector(values)
    if type(factor) not in (int, float) or not -1e100 <= factor <= 1e100:
        raise ValueError("invalid scale")
    return tuple(factor*x for x in a)


def dot(left, right):
    a, b = pair(left, right)
    return fsum(x*y for x, y in zip(a, b, strict=True))


def magnitude(values):
    # Divide by the largest absolute coordinate before squaring tiny values.
    a = vector(values)
    largest = max(abs(x) for x in a)
    if largest == 0:
        return 0.0
    return largest * fsum((x/largest)**2 for x in a)**0.5


def unit(values):
    a = vector(values)
    largest = max(abs(x) for x in a)
    if largest == 0:
        raise ValueError("zero vector has no direction")
    scaled = tuple(x/largest for x in a)
    length = magnitude(scaled)
    return tuple(x/length for x in scaled)


def compare(left, right):
    """Use independent library operations on the same validated inputs."""
    import numpy as np

    a, b = pair(left, right)
    x, y = np.array(a), np.array(b)
    # hypot uses a stable norm calculation for two inputs. Fold over the axes.
    return tuple(x+y), float(x @ y), float(np.hypot.reduce(x, initial=0.0))


if __name__ == "__main__":
    a = ordered({"generation_ms": 4, "retrieval_ms": 3})
    b = ordered({"retrieval_ms": -4, "generation_ms": 3})
    print(a, b, add(a, b), dot(a, b))
    print(magnitude(a), unit(a), compare(a, b))
