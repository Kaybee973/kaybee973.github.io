"""Score a synthetic article collection in one declared embedding space."""
from math import dist, fsum
from vectors import dot, unit

QUERY = (3, 4)
ARTICLES = (
    ("reset", (6, 8)),
    ("overview", (0, 15)),
    ("retired", (0, -15)),
)


def rows(query, articles):
    """Return validated immutable rows for one query. Inputs use bounded feature values."""
    def checked(v):
        if not isinstance(v, (list, tuple)) or not 1 <= len(v) <= 1024:
            raise ValueError("expected 1 through 1024 features")
        if any(type(x) not in (float, int) or not -1e100 <= x <= 1e100 for x in v):
            raise ValueError("expected finite bounded coordinates")
        if not any(v):
            raise ValueError("zero vector has no direction")
        return tuple(v)
    q = checked(query)
    docs = []
    ids = set()
    for key, vector in articles:
        v = checked(vector)
        if len(v) != len(q) or type(key) is not str or not key.strip() or key in ids:
            raise ValueError("expected matching axes and a unique article ID")
        docs.append((key, v))
        ids.add(key)
    return q, docs


def rank(query, articles, metric="cosine"):
    q, docs = rows(query, articles)
    if metric not in ("cosine", "dot", "distance"):
        raise ValueError("unknown metric")
    result = []
    q_direction = unit(q) if metric == "cosine" else None
    for key, v in docs:
        if metric == "cosine":
            score = max(-1.0, min(1.0, dot(q_direction, unit(v))))
        elif metric == "dot":
            score = fsum(x*y for x, y in zip(q, v, strict=True))
        else:
            score = dist(q, v)
        result.append((key, score))
    return sorted(result, key=lambda item: (item[1] if metric == "distance" else -item[1], item[0]))


def library_rank(query, articles):
    """Pre-scale rows to handle tiny inputs consistently with the manual scorer."""
    import numpy as np
    from sklearn.metrics.pairwise import cosine_similarity as pairwise

    q, docs = rows(query, articles)
    if not docs:
        return []
    x = np.asarray([q], dtype=float)
    y = np.asarray([v for _, v in docs], dtype=float)
    x /= np.max(np.abs(x), axis=1, keepdims=True)
    y /= np.max(np.abs(y), axis=1, keepdims=True)
    scores = pairwise(x, y)[0]
    result = [(key, float(score)) for (key, _), score in zip(docs, scores, strict=True)]
    return sorted(result, key=lambda item: (-item[1], item[0]))


if __name__ == "__main__":
    for metric in ("dot", "cosine", "distance"):
        print(metric, rank(QUERY, ARTICLES, metric))
    print("library", library_rank(QUERY, ARTICLES))
