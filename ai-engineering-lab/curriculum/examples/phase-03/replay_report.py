"""Reference solution for the Phase 3 cumulative practical."""
from ticket_ingest import checkpoint, ingest, read_events
from ticket_pipeline import build


def reconstruct(conn, source, decisions, directory):
    """Ingest the next pages and rebuild all decisions on the committed history."""
    owners = {}
    for queue, owner in directory:
        if queue in owners or type(owner) is not str or not owner.strip():
            raise ValueError("ambiguous or blank owner")
        owners[queue] = owner

    added = ingest(conn, source)
    bundle = build(read_events(conn), decisions)
    groups = {}
    for row in bundle["rows"]:
        queue = row["queue"]
        if queue not in owners:
            raise ValueError("unmapped queue")
        owner = owners[queue]
        group = groups.setdefault(owner, {"tickets": 0, "measured": 0, "minutes": 0})
        group["tickets"] += 1
        if row["wait_minutes"] is not None:
            group["measured"] += 1
            group["minutes"] += row["wait_minutes"]
    return {"added": added, "position": checkpoint(conn), "groups": groups, "bundle": bundle}
