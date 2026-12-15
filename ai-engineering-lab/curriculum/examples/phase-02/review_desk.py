"""Allocate single-shift reviews to eligible tickets in arrival order."""

from dataclasses import dataclass
from typing import Protocol


class Slots:
    def __init__(self, capacity):
        if type(capacity) is not int or capacity < 0:
            raise ValueError("capacity must be a nonnegative integer")
        self.remaining = capacity

    def take(self):
        if self.remaining == 0:
            return False
        self.remaining -= 1
        return True


@dataclass(frozen=True)
class Ticket:
    key: str
    minutes: int

    def __post_init__(self):
        if not isinstance(self.key, str) or not self.key.strip():
            raise ValueError("key must be nonblank text")
        if type(self.minutes) is not int or self.minutes < 0:
            raise ValueError("minutes must be a nonnegative integer")


class Policy(Protocol):
    def eligible(self, ticket: Ticket) -> bool:
        """Return a decision without modifying the ticket or consuming a slot."""
        ...


class WaitPolicy:
    def __init__(self, minimum):
        if type(minimum) is not int or minimum < 0:
            raise ValueError("minimum must be a nonnegative integer")
        self.minimum = minimum

    def eligible(self, ticket):
        return ticket.minutes >= self.minimum


class EscalationPolicy(WaitPolicy):
    def __init__(self, minimum, urgent_keys):
        super().__init__(minimum)
        self.urgent_keys = frozenset(urgent_keys)

    def eligible(self, ticket):
        return ticket.key in self.urgent_keys or super().eligible(ticket)


class Desk:
    def __init__(self, policy: Policy, slots: Slots):
        self.policy = policy
        self.slots = slots

    def route(self, ticket: Ticket) -> str:
        if not self.policy.eligible(ticket):
            return "routine"
        if self.slots.take():
            return "review"
        return "defer"


if __name__ == "__main__":
    desk = Desk(EscalationPolicy(30, {"B"}), Slots(2))
    for case in [Ticket("A", 29), Ticket("B", 4), Ticket("C", 30), Ticket("D", 31)]:
        print(case.key, desk.route(case), desk.slots.remaining)
