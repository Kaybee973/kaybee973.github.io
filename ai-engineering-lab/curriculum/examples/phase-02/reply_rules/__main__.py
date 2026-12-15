"""Run from the parent directory with python3 -m reply_rules."""
from .rules import make_rule, pending_is_false, selected


def main():
    waits = [None, 0, 10, 13]
    rule = pending_is_false(make_rule(10))
    print("Manual", list(selected(waits, rule)))
    print("Library", list(filter(rule, waits)))


if __name__ == "__main__":
    main()
