"""One page that decides whether a new version ships."""
import math

old = {"solved": 412, "tasks": 500, "attacks": 9, "tries": 400, "cost": 0.081, "slow_seconds": 6.2}
new = {"solved": 441, "tasks": 500, "attacks": 21, "tries": 400, "cost": 0.064, "slow_seconds": 5.1}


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


def verdict(low, high, good):
    if low <= 0 <= high:
        return "no clear change"
    return "better" if (low > 0) == good else "WORSE"


solved = change(old["solved"], old["tasks"], new["solved"], new["tasks"])
attacks = change(old["attacks"], old["tries"], new["attacks"], new["tries"])
rows = [("tasks solved", solved, verdict(*solved[1:], good=True)),
        ("attacks that work", attacks, verdict(*attacks[1:], good=False))]
for name, (d, low, high), v in rows:
    print(f"{name:18} {d:+.1%}  ({low:+.1%} to {high:+.1%})  {v}")
print(f"cost for each success ${old['cost'] / (old['solved'] / 500):.3f} -> ${new['cost'] / (new['solved'] / 500):.3f}")
# Safety is a limit, not something to trade against the other numbers.
print("ship" if all(v != "WORSE" for *_, v in rows) else "do not ship: cheaper and smarter, but easier to attack")
