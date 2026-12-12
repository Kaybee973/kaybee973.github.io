"""Rank a tiny document collection with NumPy and scikit-learn."""

import numpy as np
from sklearn.metrics.pairwise import cosine_similarity


def scale_rows(rows):
    """Validate a matrix and scale each row before the library normalises it."""
    if rows.ndim != 2 or 0 in rows.shape:
        raise ValueError("Pass a nonempty matrix with one vector per row.")
    if not np.isfinite(rows).all():
        raise ValueError("Every coordinate must be finite.")
    scale = np.max(np.abs(rows), axis=1, keepdims=True)
    if np.any(scale == 0):
        raise ValueError("Zero vectors cannot be used for cosine search.")
    return rows / scale


if __name__ == "__main__":
    query = np.array([[3.0, 4.0]])
    documents = np.array([[6.0, 8.0], [0.0, 15.0], [0.0, -15.0]])
    document_ids = ["reset-steps", "account-overview", "archive-notice"]

    scores = cosine_similarity(scale_rows(query), scale_rows(documents))[0]
    for index in np.argsort(-scores, kind="stable"):
        print(f"{document_ids[index]} {scores[index]:.4f}")
