import unittest
from decimal import Decimal
from demo import inspect_case
from watchdog_core import parse_price


class WatchdogTests(unittest.TestCase):
    def test_price_formats(self):
        for price in ("1.234,56 €", "€1,234.56"):
            self.assertEqual(parse_price(price), Decimal("1234.56"))

    def test_unreliable_inputs(self):
        for value in ("1.234", "-2.00", "0", "20 or 30", "NaN"):
            self.assertIsNone(parse_price(value))
        for data in ({"title": None}, {"condition": None}, {"title": "Another item"}):
            self.assertIsNone(inspect_case("25.00", **data)["change_percent"])

    def test_boundary(self):
        for price in ("16.00", "20.00", "24.00"):
            self.assertEqual(inspect_case(price)["status"], "healthy")
        for price in ("15.99", "24.01"):
            self.assertIn("PRICE_DEVIATION_GT_20", inspect_case(price)["flags"])

    def test_offer_condition(self):
        used = inspect_case("25.00", condition="used")
        self.assertIsNone(used["change_percent"])
        self.assertEqual(used["flags"], ["USED_PURCHASE_OFFER"])
        self.assertEqual(inspect_case("25.00")["change_percent"], 25)

    def test_incomplete_readings(self):
        self.assertEqual(inspect_case(None)["status"], "unknown")
        self.assertEqual(inspect_case(state="timeout")["status"], "unknown")
        self.assertEqual(inspect_case(state="not_found")["status"], "broken")

    def test_different_product(self):
        self.assertIn("TITLE_MISMATCH", inspect_case(title="Fountain pen")["flags"])


if __name__ == "__main__":
    unittest.main()
