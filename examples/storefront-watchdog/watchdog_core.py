"""Standalone portfolio example. Uses synthetic listings and no browser or network."""
from decimal import Decimal
import re


def parse_price(label: str | None) -> Decimal | None:
    """Read one positive euro amount, with grouping only for explicit cents."""
    if not label:
        return None
    amount = label.strip().removeprefix('€').removesuffix('€').strip()
    if re.fullmatch(r'(?:[0-9]+|[0-9]{1,3}(?:\.[0-9]{3})+),[0-9]{2}', amount):
        amount = amount.replace('.', '').replace(',', '.')
    elif re.fullmatch(r'(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)\.[0-9]{2}', amount):
        amount = amount.replace(',', '')
    elif not re.fullmatch(r'[0-9]+', amount):
        return None
    value = Decimal(amount)
    return value if value > 0 else None


def assess(price, condition, state, title, *, reference, product, tolerance):
    """Check the evidence before deciding whether two prices are comparable."""
    def result(status, flag=None, percent=None):
        return dict(status=status, change_percent=percent, flags=[flag] if flag else [])

    if state == 'not_found':
        return result('broken', 'PAGE_NOT_FOUND')
    if state != 'loaded':
        return result('unknown', 'INSPECTION_BLOCKED')
    if not title or condition not in ('new', 'used'):
        return result('unknown', 'EXTRACTION_INCOMPLETE')
    if title.strip().casefold() != product.casefold():
        return result('warning', 'TITLE_MISMATCH')
    if condition == 'used':
        return result('warning', 'USED_PURCHASE_OFFER')
    observed = parse_price(price)
    if observed is None or reference <= 0:
        return result('unknown', 'EXTRACTION_INCOMPLETE')
    change = 100 * (observed - reference) / reference
    display = float(round(change, 2))
    if abs(change) > tolerance:
        return result('warning', f'PRICE_DEVIATION_GT_{tolerance}', display)
    return result('healthy', percent=display)
