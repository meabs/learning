"""Fellegi-Sunter record linkage, learned without a single labelled pair.

Each pair of records either agrees or disagrees on each field. EM works out how
informative each field is, and what share of pairs are the same company.
"""
import math
import random

random.seed(5)
fields = ["name", "postcode", "phone", "city"]
truth_m = [0.90, 0.85, 0.70, 0.95]   # chance of agreeing if the pair is a match
truth_u = [0.02, 0.01, 0.001, 0.20]  # chance of agreeing if it isn't
truth_share, pairs = 0.05, 40_000

data = []
for _ in range(pairs):
    match = random.random() < truth_share
    data.append((match, tuple(int(random.random() < x) for x in (truth_m if match else truth_u))))
patterns = {}
for _, g in data:
    patterns[g] = patterns.get(g, 0) + 1


def likelihood(g, rates):
    return math.prod(r if x else 1 - r for x, r in zip(g, rates))


m, u, share = [0.8] * 4, [0.1] * 4, 0.2  # rough starting guesses
for _ in range(200):
    post = {}
    for g in patterns:  # E step: how likely is each pattern to be a match?
        a, b = share * likelihood(g, m), (1 - share) * likelihood(g, u)
        post[g] = a / (a + b)
    weight = sum(patterns[g] * post[g] for g in patterns)  # M step
    share = weight / pairs
    m = [sum(patterns[g] * post[g] * g[f] for g in patterns) / weight for f in range(4)]
    u = [sum(patterns[g] * (1 - post[g]) * g[f] for g in patterns) / (pairs - weight) for f in range(4)]

print(f"share of matches: learned {share:.3f}, true {truth_share}")
print("field      m learned/true    u learned/true    agree  disagree (bits)")
for f, name in enumerate(fields):
    print(f"{name:9} {m[f]:7.3f} /{truth_m[f]:6.3f} {u[f]:8.4f} /{truth_u[f]:6.3f}"
          f" {math.log2(m[f] / u[f]):8.1f} {math.log2((1 - m[f]) / (1 - u[f])):8.1f}")

for cut in (0.5, 0.99):
    chosen = [match for match, g in data if post[g] >= cut]
    print(f"merge above {cut}: precision {sum(chosen) / len(chosen):.1%}, "
          f"recall {sum(chosen) / sum(match for match, _ in data):.1%}")
print(f"prior odds cost {math.log2((1 - share) / share):.1f} bits before any field is compared")
