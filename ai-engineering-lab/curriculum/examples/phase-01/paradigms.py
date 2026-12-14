"""Small, offline examples of five learning signals on support tickets."""

from math import isfinite


LABELLED = [(0, "access"), (1, "access"), (4, "billing"), (5, "billing")]
UNLABELLED = [(3, 0), (2, 0), (0, 3), (0, 2)]
CENTRES = [(3, 0), (0, 3)]
SUGGESTIONS = [("billing", 0.95), ("access", 0.55), ("billing", 0.90)]
EPISODES = {"shortest": [[2, -5], [2, -3]], "urgent": [[0, 4], [0, 2]]}


def nearest_label(examples, query):
    """Predict from the closest labelled case, using input order to break ties."""
    if not examples:
        raise ValueError("At least one labelled example is required")
    _, label = min(examples, key=lambda row: abs(query - row[0]))
    return label


def squared_distance(left, right):
    return sum((x - y) ** 2 for x, y in zip(left, right, strict=True))


def assign_clusters(points, centres):
    """Return one centre index per point using squared distances."""
    if not centres or not centres[0] or any(len(centre) != len(centres[0]) for centre in centres):
        raise ValueError("Provide at least one centre and matching nonempty dimensions")
    return [
        min(range(len(centres)), key=lambda index: squared_distance(point, centres[index]))
        for point in points
    ]


def keep_pseudo_labels(suggestions, threshold):
    """Keep high-scoring guesses in input order for a separate training step."""
    if not isfinite(threshold) or not 0 <= threshold <= 1:
        raise ValueError("Threshold must be finite and between zero and one")
    return [label for label, score in suggestions if isfinite(score) and threshold < score <= 1]


def mask_word(text, index):
    """Create one masked input and its observed target from a sentence."""
    words = text.split()
    if type(index) is not int or not 0 <= index < len(words):
        raise ValueError("Index must identify a word starting from zero")
    target = words[index]
    words[index] = "[MASK]"
    return " ".join(words), target


def average_return(episodes):
    """Estimate mean total reward for one initial decision."""
    if not episodes or any(not episode for episode in episodes):
        raise ValueError("Provide at least one nonempty episode")
    return sum(sum(episode) for episode in episodes) / len(episodes)


def library_labels(examples, query):
    """Run the supervised example using scikit-learn's nearest-neighbour model."""
    from sklearn.neighbors import KNeighborsClassifier

    model = KNeighborsClassifier(n_neighbors=1)
    model.fit([[count] for count, _ in examples], [label for _, label in examples])
    return model.predict([[query]])[0]


def library_clusters(points, centres):
    """Run the unsupervised example using scikit-learn's K-means implementation."""
    from sklearn.cluster import KMeans

    model = KMeans(init=centres, n_clusters=len(centres), n_init=1)
    return model.fit_predict(points).tolist()


if __name__ == "__main__":
    print(nearest_label(LABELLED, 2))
    print(assign_clusters(UNLABELLED, CENTRES))
    print(keep_pseudo_labels(SUGGESTIONS, 0.90))
    print(mask_word("The password reset email expired", 2))
    print({action: average_return(episodes) for action, episodes in EPISODES.items()})
