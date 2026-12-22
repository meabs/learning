"""Three fair-sounding rules that can't all hold when base rates differ."""
import random

random.seed(4)


def forced_false_positive_rate(base, ppv, fnr):
    """Chouldechova's identity: fix these three and the false positive rate follows."""
    return base / (1 - base) * (1 - ppv) / ppv * (1 - fnr)


print("same precision (80%) and same miss rate (30%) for both groups")
for name, base in (("group A", 0.50), ("group B", 0.20)):
    print(f"  {name}: base rate {base:.0%}, false positive rate must be {forced_false_positive_rate(base, 0.8, 0.3):.1%}")


def population(base, n=200_000):
    """A perfectly calibrated score: of people scored s, a share s really default."""
    k = 4
    people = []
    for _ in range(n):
        s = random.betavariate(k * base, k * (1 - base))
        people.append((s, random.random() < s))
    return people


def rates(people, cut):
    flagged = [y for s, y in people if s >= cut]
    good = [s for s, y in people if not y]
    bad = [s for s, y in people if y]
    return (sum(flagged) / len(flagged), sum(s >= cut for s in good) / len(good),
            sum(s < cut for s in bad) / len(bad))


groups = {"group A": population(0.50), "group B": population(0.20)}
print("\none calibrated score, one threshold of 0.5")
print("           precision  false positives  missed")
for name, people in groups.items():
    ppv, fpr, fnr = rates(people, 0.5)
    print(f"  {name}  {ppv:8.1%} {fpr:15.1%} {fnr:9.1%}")

goal = rates(groups["group A"], 0.5)[1]
cut = min((c / 200 for c in range(10, 190)), key=lambda c: abs(rates(groups["group B"], c)[1] - goal))
ppv, fpr, fnr = rates(groups["group B"], cut)
print(f"\nmatch B's false positives to A's and B's threshold falls to {cut:.2f}")
print(f"  group B  {ppv:8.1%} {fpr:15.1%} {fnr:9.1%}")
