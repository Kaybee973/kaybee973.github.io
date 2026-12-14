"""Fit a one-feature classifier by counting training mistakes."""

TRAIN = [(1, False), (2, False), (3, False), (4, True),
         (5, False), (6, True), (7, True)]
TEST = [(1, False), (3, True), (4, False), (6, True)]


def fit_threshold(examples):
    """Return (threshold, error counts) for integer features from 0 to 1,000,000."""
    if not examples:
        raise ValueError("At least one training example is required")
    if any(type(value) is not int or not 0 <= value <= 1_000_000 or type(label) is not bool
           for value, label in examples):
        raise ValueError("Expected integer features from 0 to 1,000,000 and Boolean labels")

    values = sorted({value for value, _ in examples})
    candidates = [values[0] - 0.5]
    for lower, higher in zip(values, values[1:]):
        candidates.append((lower + higher) / 2)
    candidates.append(values[-1] + 0.5)

    mistakes = {}
    for threshold in candidates:
        mistakes[threshold] = count_mistakes(examples, threshold)
    return min(candidates, key=mistakes.__getitem__), mistakes


def count_mistakes(examples, threshold):
    """Return the number of differences between predictions and labels."""
    count = 0
    for value, urgent in examples:
        prediction = value >= threshold
        if prediction != urgent:
            count += 1
    return count


def fit_tree(examples):
    """Fit a professional one-split tree with its own training objective."""
    from sklearn.tree import DecisionTreeClassifier

    features = [[value] for value, _ in examples]
    labels = [urgent for _, urgent in examples]
    return DecisionTreeClassifier(max_depth=1, random_state=0).fit(features, labels)


if __name__ == "__main__":
    threshold, mistakes = fit_threshold(TRAIN)
    print(f"Learned threshold: {threshold}")
    print(f"Training mistakes: {mistakes[threshold]} out of {len(TRAIN)}")
    print(f"Test mistakes: {count_mistakes(TEST, threshold)} out of {len(TEST)}")
