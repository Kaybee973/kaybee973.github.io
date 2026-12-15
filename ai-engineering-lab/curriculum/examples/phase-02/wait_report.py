"""Report how many whole-minute waits meet or exceed 10 minutes."""

import argparse


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("minutes", type=int, nargs="*", help="nonnegative integer waits")
inputs = parser.parse_args()

late = 0
total = 0
for minutes in inputs.minutes:
    if minutes < 0:
        parser.error("waits cannot be negative")
    if minutes >= 10:
        late = late + 1
    total = total + minutes

print("Late", late)
print("Total minutes", total)
