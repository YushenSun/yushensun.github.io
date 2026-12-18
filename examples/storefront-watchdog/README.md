# Storefront Watchdog

[Project overview](https://yushensun.github.io/#project-watchdog) · [Python source](watchdog_core.py) · [Test cases](test_watchdog.py) · [Recorded output](results.json)

A shop lists a notebook at €25. Yesterday’s reference price was €20. Before raising a price alert, check which offer is on screen.

## Try it locally

Download this directory and run these commands with Python 3.10 or later. Only the standard library is required.

```sh
python demo.py
python -m unittest -v
```

The [example runner](demo.py) uses a standalone implementation of the decision rules with synthetic observations and simplified title matching. It makes no network requests. The full application also captures browser evidence and creates a report. The demo starts after extraction and ends at the review decision.

## Results with a €20 baseline

| Observed offer | Decision | Reason |
| --- | --- | --- |
| New, €20 | Healthy | Price unchanged |
| New, €24 | Healthy | Exactly 20% is within the tolerance |
| New, €25 | Warning | The price increased by 25% |
| Used, €25 | Warning | Check condition before comparing prices |
| Missing reading | Unknown | The price could not be extracted |
| Timeout | Unknown | The page could not be inspected |
| Listing not found | Broken | The listing was unreachable as a product page |

These are controlled examples, not measurements of detection accuracy. The tests also cover decimal separators, decreases below the tolerance and title mismatches.
