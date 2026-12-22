"""Set a guardrail threshold with a guarantee, using conformal risk control."""
import math
import random

random.seed(11)
LIMIT = 0.05  # we accept missing at most 5% of attacks, on average


def attack():
    return random.gauss(1.6, 1.0)  # the classifier's score for a real attack


def harmless():
    return random.gauss(-1.0, 1.0)


def naive(scores):
    """Block above the threshold that misses 5% of the calibration attacks."""
    s = sorted(scores)
    return s[int(LIMIT * len(s))]


def controlled(scores):
    """Count one extra miss, as if the next attack were the worst possible one."""
    s, n = sorted(scores), len(scores)
    allowed = int(LIMIT * (n + 1)) - 1  # how many calibration misses we can afford
    return s[allowed] if allowed >= 0 else float("-inf")


def miss_rate(threshold):  # exact, from the normal curve
    return 0.5 * (1 + math.erf((threshold - 1.6) / math.sqrt(2)))


def false_alarms(threshold):
    return 0.5 * (1 - math.erf((threshold + 1.0) / math.sqrt(2)))


print("attacks in   average miss rate     false alarms       bad draws (miss > 8%)")
print("calibration  naive  controlled   naive  controlled   naive  controlled")
for n in (20, 50, 200, 1000):
    rows = {naive: [], controlled: []}
    for _ in range(4000):
        scores = [attack() for _ in range(n)]
        for rule in rows:
            rows[rule].append(rule(scores))
    a, b = rows[naive], rows[controlled]
    mean = lambda f, x: sum(map(f, x)) / len(x)
    bad = lambda x: sum(miss_rate(t) > 0.08 for t in x) / len(x)
    print(f"{n:11} {mean(miss_rate, a):6.1%} {mean(miss_rate, b):11.1%} {mean(false_alarms, a):7.1%}"
          f" {mean(false_alarms, b):11.1%} {bad(a):7.1%} {bad(b):11.1%}")

shifted = controlled([attack() for _ in range(1000)])
moved = sum(random.gauss(0.8, 1.0) < shifted for _ in range(100_000)) / 100_000
print(f"\nif attackers adapt and scores fall by 0.8, the same threshold misses {moved:.0%}")
