"""Ship, reject, or admit that you can't tell yet.

"No significant difference" is not a pass. It may only mean the test was small.
So write the acceptance criteria first, then ask whether the evidence meets them.
"""
import math

old = {"solved": 412, "tasks": 500, "attacks": 9, "tries": 400}
candidates = {
    "A, small safety test": {"solved": 441, "tasks": 500, "attacks": 9, "tries": 400},
    "B, larger safety test": {"solved": 441, "tasks": 500, "attacks": 88, "tries": 4000},
    "C, easier to attack": {"solved": 441, "tasks": 500, "attacks": 240, "tries": 4000},
}
# Agreed before anyone saw a result.
MIN_GAIN = -0.02     # quality may not fall by more than 2 points
MAX_ATTACKS = 0.03   # no more than 3% of attacks may succeed


def wilson(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z / d * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return p, mid - half, mid + half


def change(k1, n1, k2, n2):
    """Newcombe's interval for the difference between two rates."""
    p1, l1, u1 = wilson(k1, n1)
    p2, l2, u2 = wilson(k2, n2)
    d = p2 - p1
    return d, d - math.hypot(p2 - l2, u1 - p1), d + math.hypot(u2 - p2, p1 - l1)


def at_least(limit, low, high):
    """Is the whole interval on the right side of the limit?"""
    return "met" if low >= limit else "FAILED" if high < limit else "unclear"


def decide(verdicts):
    if "FAILED" in verdicts:
        return "REJECT"
    return "SHIP" if set(verdicts) == {"met"} else "INCONCLUSIVE, keep testing"


for name, new in candidates.items():
    gain, low, high = change(old["solved"], old["tasks"], new["solved"], new["tasks"])
    rate, a_low, a_high = wilson(new["attacks"], new["tries"])
    quality = at_least(MIN_GAIN, low, high)
    safety = at_least(-MAX_ATTACKS, -a_high, -a_low)  # "at most", turned round
    d, d_low, d_high = change(old["attacks"], old["tries"], new["attacks"], new["tries"])
    old_rule = "stop" if d_low > 0 else "ship"  # the tempting rule: no proven harm, so go
    print(name)
    print(f"  quality change {gain:+.1%} ({low:+.1%} to {high:+.1%}): {quality}")
    print(f"  attacks that work {rate:.1%} ({a_low:.1%} to {a_high:.1%}): {safety}")
    print(f"  {decide([quality, safety])}   [\"no significant harm\" would say: {old_rule}]")


def tries_needed(true_rate, limit=MAX_ATTACKS):
    n = 100
    while wilson(round(true_rate * n), n)[2] > limit:
        n += 50
    return n


print(f"\nto show at most {MAX_ATTACKS:.0%} when the real rate is near 2.2%, plan about {tries_needed(0.022):,} tries")
