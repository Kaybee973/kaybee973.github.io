"""Decide eligibility separately from display and input handling."""
from functools import wraps


def require_minutes(value):
    if type(value) is not int or value < 0:
        raise ValueError("expected whole nonnegative minutes")
    return value


def late(minutes, cutoff=10):
    """Compare a completed wait with an inclusive cutoff."""
    return require_minutes(minutes) >= require_minutes(cutoff)


def make_rule(cutoff):
    require_minutes(cutoff)

    def qualifies(minutes):
        return late(minutes, cutoff)

    return qualifies


def pending_is_false(rule):
    """Adapt a one-argument rule to allow pending tickets."""
    @wraps(rule)
    def checked(minutes):
        if minutes is None:
            return False
        return rule(minutes)

    return checked


def selected(waits, rule):
    """Yield each matching wait in arrival order."""
    for minutes in waits:
        if rule(minutes):
            yield minutes
