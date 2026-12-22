"""Prediction-powered inference: a few human labels plus many judge labels.

The judge is biased. Correct it with the labelled part, keep an honest interval.
"""
import math
import random

random.seed(3)
TRUE_RATE, LABELLED, UNLABELLED = 0.70, 200, 5000


def draw():
    """One transcript: the human verdict and the judge's (too generous) verdict."""
    good = random.random() < TRUE_RATE
    return int(good), int(random.random() < (0.97 if good else 0.25))


def mean_var(x):
    m = sum(x) / len(x)
    return m, sum((v - m) ** 2 for v in x) / (len(x) - 1)


def estimates():
    labelled = [draw() for _ in range(LABELLED)]
    judged = [draw()[1] for _ in range(UNLABELLED)]
    human, vh = mean_var([h for h, _ in labelled])
    judge, vj = mean_var(judged)
    gap, vg = mean_var([h - j for h, j in labelled])  # the judge's average error
    return {"humans only": (human, vh / LABELLED),
            "judge only": (judge, vj / UNLABELLED),
            "judge, corrected": (judge + gap, vj / UNLABELLED + vg / LABELLED)}


for name, (value, var) in estimates().items():
    print(f"{name:17} {value:.1%} plus or minus {1.96 * math.sqrt(var):.1%}")

runs, tally = 1000, {}
for _ in range(runs):
    for name, (value, var) in estimates().items():
        hit, width = tally.get(name, (0, 0))
        half = 1.96 * math.sqrt(var)
        tally[name] = hit + (abs(value - TRUE_RATE) <= half), width + half
print(f"\nover {runs} repeats, with a true rate of {TRUE_RATE:.0%}")
for name, (hit, width) in tally.items():
    print(f"{name:17} interval contains the truth {hit / runs:.1%} of the time, average half-width {width / runs:.1%}")
humans = tally["humans only"][1] / tally["judge, corrected"][1]
print(f"\nthe corrected judge is worth {humans ** 2:.1f} times as many human labels")
