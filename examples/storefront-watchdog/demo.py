"""Run with Python 3.10+ from this directory. All listings are synthetic."""
import json
from decimal import Decimal
from watchdog_core import assess

TITLE = "Canvas notebook A5"


def inspect_case(price="20.00", condition="new", state="loaded", title=TITLE):
    return assess(price, condition, state, title,
                  reference=Decimal("20"), product=TITLE, tolerance=20)


if __name__ == "__main__":
    cases = {
        "new_at_20": {},
        "new_at_24": {"price": "24.00"},
        "new_at_25": {"price": "25.00"},
        "used_at_25": {"price": "25.00", "condition": "used"},
        "no_reading": {"price": None},
        "timeout": {"state": "timeout"},
        "missing_listing": {"state": "not_found"},
    }
    print(json.dumps({name: inspect_case(**data) for name, data in cases.items()}, indent=2))
