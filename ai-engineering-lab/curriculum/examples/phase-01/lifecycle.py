"""Replay a synthetic support triage lifecycle. Run with python3 lifecycle.py."""
from dataclasses import dataclass
from statistics import median


@dataclass(frozen=True)
class Ticket:
    id: str
    incident: str
    day: int
    failed_checks: int | None
    urgent: bool | None


RAW = (
    Ticket("A", "red", 1, 0, False),
    Ticket("B", "red", 1, 1, False),
    Ticket("C", "blue", 2, None, False),
    Ticket("D", "blue", 2, 2, False),
    Ticket("E", "gold", 3, 3, True),
    Ticket("F", "gold", 3, 6, True),
    Ticket("F", "gold", 3, 6, True),  # Repeated export of the same case.
    Ticket("G", "green", 4, 1, False),
    Ticket("H", "green", 4, 2, True),
    Ticket("I", "pink", 5, 3, True),
    Ticket("J", "pink", 5, None, False),
    Ticket("K", "purple", 6, 0, False),
    Ticket("L", "purple", 6, 5, True),
    Ticket("M", "orange", 7, 1, True),
    Ticket("N", "orange", 7, None, False),
    Ticket("O", "orange", 7, 2, None),  # Reference review is pending.
)


def clean_tickets(rows):
    unique = {}
    for row in rows:
        if not row.id or not row.incident or type(row.day) is not int or row.day < 1:
            raise ValueError("Ticket ID, incident ID and positive integer day are required")
        count = row.failed_checks
        if count is not None and (type(count) is not int or not 0 <= count <= 10_000):
            raise ValueError("Failed checks must be an integer from 0 to 10,000 or missing")
        if row.urgent is not None and type(row.urgent) is not bool:
            raise ValueError("Urgency must be a Boolean or pending")
        if row.id in unique and unique[row.id] != row:
            raise ValueError(f"Conflicting records for ticket {row.id}")
        unique[row.id] = row
    return tuple(row for row in unique.values() if row.urgent is not None)


def split_tickets(rows):
    groups = {}
    splits = {"train": [], "validation": [], "test": []}
    for row in rows:
        if row.day <= 3:
            split = "train"
        elif row.day <= 5:
            split = "validation"
        else:
            split = "test"
        if groups.setdefault(row.incident, split) != split:
            raise ValueError(f"Incident {row.incident} crosses the split boundary")
        splits[split].append(row)
    if any(not rows for rows in splits.values()):
        raise ValueError("Every split needs at least one eligible ticket")
    return tuple(splits[name] for name in ("train", "validation", "test"))


def fit_preprocessing(train):
    observed = [row.failed_checks for row in train if row.failed_checks is not None]
    if not observed:
        raise ValueError("At least one training count is required")
    return median(observed)


def transform(rows, replacement):
    return tuple((replacement if row.failed_checks is None else row.failed_checks, row.urgent) for row in rows)


def fit_cutoff(train):
    candidates = (2, 3, 5)
    return min(candidates, key=lambda cutoff: sum((count >= cutoff) != urgent for count, urgent in train))


def outcome_counts(rows, predict):
    misses = 0
    false_alarms = 0
    for count, urgent in rows:
        flag = predict(count)
        misses += urgent and not flag
        false_alarms += not urgent and flag
    return misses, false_alarms


def library_pipeline(train):
    """Fit the equivalent single-feature pipeline on this fixture."""
    from sklearn.impute import SimpleImputer
    from sklearn.pipeline import make_pipeline
    from sklearn.tree import DecisionTreeClassifier
    model = make_pipeline(SimpleImputer(strategy="median"), DecisionTreeClassifier(max_depth=1, random_state=0))
    model.fit([[row.failed_checks] for row in train], [row.urgent for row in train])
    return model


def main():
    train, validation, test = split_tickets(clean_tickets(RAW))
    replacement = fit_preprocessing(train)
    cutoff = fit_cutoff(transform(train, replacement))

    validation = transform(validation, replacement)
    baseline = outcome_counts(validation, lambda count: False)
    candidate = outcome_counts(validation, lambda count: count >= cutoff)
    print(f"Training median {replacement}, fitted cutoff {cutoff}")
    print(f"Validation (misses, false alarms): baseline {baseline}, candidate {candidate}")

    # The release condition is defined before the held-out replay.
    if candidate[0] < baseline[0] and candidate[1] <= 1:
        held_out = outcome_counts(transform(test, replacement), lambda count: count >= cutoff)
        print(f"Held-out candidate (misses, false alarms): {held_out}")


if __name__ == "__main__":
    main()
