"""Compare a manual frequency table with collections.Counter on the same tickets."""
from collections import Counter
from copy import deepcopy


TICKETS = [
    {"id": "01", "channel": "web", "minutes": 0, "tags": ["new"]},
    {"id": "02", "channel": "mail", "minutes": None, "tags": []},
    {"id": "03", "channel": "web", "minutes": 12, "tags": []},
]


def completed_channels(tickets):
    seen = set()
    channels = []
    for ticket in tickets:
        if type(ticket) is not dict:
            raise ValueError("expected a ticket dictionary")
        ticket_id = ticket["id"]
        channel = ticket["channel"]
        minutes = ticket["minutes"]
        if type(ticket_id) is not str or not ticket_id.strip():
            raise ValueError("expected a nonblank text ID")
        if ticket_id in seen:
            raise ValueError("duplicate ticket ID")
        seen.add(ticket_id)
        if channel not in ("web", "mail"):
            raise ValueError("unknown channel")
        if minutes is None:
            continue
        if type(minutes) is not int or minutes < 0:
            raise ValueError("expected nonnegative whole minutes")
        channels.append(channel)
    return channels


def frequencies(channels):
    counts = {}
    for channel in channels:
        counts[channel] = counts.get(channel, 0) + 1
    return counts


def copy_trial(ticket):
    alias = ticket
    shallow = ticket.copy()
    independent = deepcopy(ticket)
    shallow["channel"] = "mail"
    shallow["tags"].append("seen")
    return alias, shallow, independent


if __name__ == "__main__":
    channels = completed_channels(TICKETS)
    print(frequencies(channels))
    print(dict(Counter(channels)))
    for version in copy_trial(deepcopy(TICKETS[0])):
        print(version["channel"], version["tags"])
