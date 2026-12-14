"""Audit urgency predictions and measure automatic-routing coverage."""

from collections import Counter

LABELS = (
    [True] * 6
    + [False] * 18
)
RULE = [True] * 4 + [False] * 2 + [True] + [False] * 17
MODEL = [True] * 10 + [False] * 14
SCORES = [0.95, 0.91, 0.87, 0.76, 0.71, 0.67, 0.58, 0.54]


def confusion_counts(labels, predictions):
    """Return tn, fp, fn, tp in this order for equal-length Boolean lists."""
    if any(type(value) is not bool for values in (labels, predictions) for value in values):
        raise ValueError("Labels and predictions must be Boolean")
    tn = fp = fn = tp = 0
    for actual, predicted in zip(labels, predictions, strict=True):
        if actual and predicted:
            tp += 1
        elif actual:
            fn += 1
        elif predicted:
            fp += 1
        else:
            tn += 1
    return tn, fp, fn, tp


def compare_actions(scores, *, urgent_cutoff, routine_cutoff):
    """Count actions under a score policy with an explicit middle review band."""
    if not 0 <= routine_cutoff < urgent_cutoff <= 1:
        raise ValueError("Cutoffs must be ordered values from 0 to 1")
    actions = Counter(urgent=0, routine=0, review=0)
    for score in scores:
        if type(score) not in (int, float) or not 0 <= score <= 1:
            actions["review"] += 1
        elif score >= urgent_cutoff:
            actions["urgent"] += 1
        elif score <= routine_cutoff:
            actions["routine"] += 1
        else:
            actions["review"] += 1
    return actions


def library_confusion_counts(labels, predictions):
    """Compute the same matrix with scikit-learn on valid Boolean inputs."""
    from sklearn.metrics import confusion_matrix

    matrix = confusion_matrix(labels, predictions, labels=[False, True])
    return tuple(int(count) for count in matrix.ravel())


if __name__ == "__main__":
    for name, predictions in [("Rule", RULE), ("Model", MODEL)]:
        tn, fp, fn, tp = confusion_counts(LABELS, predictions)
        print(f"{name}: TN={tn}, FP={fp}, FN={fn}, TP={tp}, cost={fp + 8 * fn}")
    counts = compare_actions(SCORES, urgent_cutoff=0.87, routine_cutoff=0.58)
    coverage = (counts["urgent"] + counts["routine"]) / len(SCORES)
    print(f"Action counts: {dict(counts)}, coverage={coverage:.1%}")
