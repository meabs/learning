"""Three honest ways to report an eval."""
import math
import random


def wilson(passed, n, z=1.96):
    p, d = passed / n, 1 + z * z / n
    middle = (p + z * z / (2 * n)) / d
    half = z / d * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return max(0, middle - half), min(1, middle + half)


for passed, n in [(0, 20), (10, 50), (40, 200)]:
    low, high = wilson(passed, n)
    print(f"{passed:3} of {n:3}: {low:.1%} to {high:.1%}")

# Comparing two systems on the SAME questions? Pair them. It removes the noise
# that comes from some questions simply being harder than others.
random.seed(1)
hard = [random.random() for _ in range(200)]
a = [random.random() < 0.85 - 0.5 * h for h in hard]
b = [x or random.random() < 0.15 for x in a]  # B fixes some of A's failures
gaps = [int(y) - int(x) for x, y in zip(a, b)]


def spread(values):
    mean = sum(values) / len(values)
    return math.sqrt(sum((v - mean) ** 2 for v in values) / (len(values) - 1) / len(values))


gain = sum(gaps) / len(gaps)
unpaired = math.sqrt(spread(a) ** 2 + spread(b) ** 2)
print(f"gain {gain:.1%}, plus or minus {1.96 * unpaired:.1%} unpaired, {1.96 * spread(gaps):.1%} paired")
