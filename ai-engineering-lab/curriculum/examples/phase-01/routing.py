"""Route a ticket while keeping predictions separate from permission."""

from dataclasses import dataclass
from enum import Enum


def decide_route(has_verified_outage, suggested_queue, score):
    """Return (destination, reason) for one ticket."""
    if type(has_verified_outage) is not bool:
        raise ValueError("Verified outage must be a Boolean")
    if has_verified_outage:
        return "incident", "verified-outage"
    if suggested_queue not in ("billing", "account"):
        return "manual", "unsupported-queue"
    if type(score) not in (int, float) or not 0 <= score <= 1:
        return "manual", "invalid-score"
    if score < 0.80:
        return "manual", "low-score"
    return suggested_queue, "model-suggestion"


class Destination(Enum):
    INCIDENT = "incident"
    MANUAL = "manual"
    BILLING = "billing"
    ACCOUNT = "account"


@dataclass(frozen=True)
class RoutingDecision:
    destination: Destination
    reason: str


def typed_route(has_verified_outage, suggested_queue, score):
    """Expose the same routing policy through a typed application boundary."""
    destination, reason = decide_route(has_verified_outage, suggested_queue, score)
    return RoutingDecision(Destination(destination), reason)


if __name__ == "__main__":
    for ticket in [(True, "billing", 0.98), (False, "billing", 0.80),
                   (False, "account", 0.74), (False, "security", 0.95)]:
        print(*decide_route(*ticket), sep=" | ")
