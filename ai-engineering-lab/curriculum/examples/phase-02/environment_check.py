"""Inspect the running interpreter and check a simple exact-pin snapshot."""
import argparse
from importlib import metadata, util
from pathlib import Path
import re
import sys


PROJECT = r"[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?"
RELEASE = r"[0-9]+(?:\.[0-9]+)*"


def candidates(releases, minimum, stop):
    """Teaching model for inclusive lower and exclusive upper integer bounds."""
    if minimum >= stop:
        return []
    return [release for release in releases if minimum <= release < stop]


def read_pins(path):
    """Accept only the lab snapshot format, with numeric release components."""
    pins = {}
    for line_no, text in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = text.strip()
        if not line or line.startswith("#"):
            continue
        match = re.fullmatch(f"({PROJECT})==({RELEASE})", line)
        if not match:
            raise ValueError(f"expected name==numeric.version on line {line_no}")
        name, version = match.groups()
        name = re.sub(r"[-_.]+", "-", name.lower())
        if name in pins:
            raise ValueError(f"duplicate {name} on line {line_no}")
        pins[name] = version
    if not pins:
        raise ValueError("empty snapshot")
    return pins


def differences(pins, lookup=metadata.version):
    for name, wanted in pins.items():
        try:
            actual = lookup(name)
        except metadata.PackageNotFoundError:
            actual = "missing"
        if actual != wanted:
            yield f"{name}: expected {wanted}, found {actual}"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("snapshot", type=Path)
    args = parser.parse_args()
    print("Interpreter:", sys.executable)
    print("Virtual environment:", sys.prefix != sys.base_prefix)
    for name in ("numpy", "pandas", "matplotlib"):
        spec = util.find_spec(name)
        print(name, spec.origin if spec else "unavailable")
    try:
        pins = read_pins(args.snapshot)
    except (OSError, ValueError) as error:
        parser.error(str(error))
    errors = list(differences(pins))
    for error in errors:
        print(error)
    print(f"{len(pins) - len(errors)}/{len(pins)} pins match")
    return int(bool(errors))


if __name__ == "__main__":
    sys.exit(main())
