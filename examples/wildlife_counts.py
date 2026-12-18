"""Recalculate the counts on slide 10 of the 2023 UCL defence.

Rows are predicted animal counts. Columns are the reference counts per tile.
This audit uses published aggregate counts only. It does not train a model.
"""

matrix = [
    [17, 7, 0, 0],
    [0, 15, 2, 0],
    [0, 5, 1, 1],
    [0, 0, 0, 0],
]
tiles = reference = prediction = exact = missed = excess = 0
for predicted, row in enumerate(matrix):
    for actual, n in enumerate(row):
        tiles += n
        reference += actual * n
        prediction += predicted * n
        if actual == predicted:
            exact += n
        missed += max(0, actual - predicted) * n
        excess += max(0, predicted - actual) * n

assert tiles == 48 and exact == 33
assert prediction == reference - missed + excess
assert (reference, prediction) == (36, 31)
print(f"Exact tile counts: {exact}/{tiles} ({exact/tiles:.2%})")
print(f"Reference: {reference}. Undercount: {missed}. Overcount: {excess}. Estimate: {prediction}.")
