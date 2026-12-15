"""Investigate and report an imperfect feed of waiting times, in minutes."""

from contextlib import closing
from dataclasses import dataclass
from io import StringIO
import logging
import sys


logger = logging.getLogger("wait_audit")


def original(lines):
    total = 0
    for line in lines:
        total += int(line)
    return total


class InvalidWait(ValueError):
    """A supplied text value does not represent an allowed waiting time."""


def parse_wait(line):
    if not isinstance(line, str):
        raise TypeError("expected a text line")
    try:
        minutes = int(line)
    except ValueError as cause:
        raise InvalidWait("expected an integer") from cause
    if minutes < 0:
        raise InvalidWait("negative wait")
    return minutes


@dataclass(frozen=True)
class Summary:
    total: int
    valid: int
    rejected: int

    def average(self):
        if self.valid == 0:
            return None
        return self.total / self.valid


def summarise(lines):
    total = valid = rejected = seen = 0
    for line in lines:
        seen += 1
        try:
            minutes = parse_wait(line)
        except InvalidWait as error:
            rejected += 1
            logger.warning("row %d rejected (%s)", seen, error)
        else:
            total += minutes
            valid += 1
    assert valid + rejected == seen
    return Summary(total, valid, rejected)


def run_manual(acquire):
    source = acquire()
    try:
        return summarise(source)
    finally:
        source.close()


def run(acquire):
    with closing(acquire()) as source:
        return summarise(source)


def sample():
    return StringIO("30\nlate\n0\n15\n")


if __name__ == "__main__":
    logging.basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s")
    if sys.argv[1:] == ["--reproduce"]:
        with sample() as lines:
            print(original(lines))
    else:
        result = run(sample)
        print(result)
        print("Average minutes:", result.average())
