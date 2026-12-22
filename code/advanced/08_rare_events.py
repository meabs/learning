"""What one average attack rate hides, and what a short test says about a long launch."""
import math
import random

random.seed(7)
prompts, tries = 400, 25
# Two systems with the same 2% average success rate, spread very differently.
even = [0.02] * prompts
uneven = [0.40 if i < prompts * 0.05 else 0.0 for i in range(prompts)]


def reach(rates, k):
    """Share of prompts that succeed at least once in k tries."""
    return sum(1 - (1 - p) ** k for p in rates) / len(rates)


print("tries on each prompt      1      10     100    1000")
for name, rates in (("same everywhere", even), ("5% are weak spots", uneven)):
    print(f"{name:20}", *(f"{reach(rates, k):7.1%}" for k in (1, 10, 100, 1000)))


def spread(rates):
    """Variance between prompts beyond what coin-flipping alone would give."""
    wins = [sum(random.random() < p for _ in range(tries)) for p in rates]
    mean = sum(wins) / len(wins) / tries
    var = sum((w / tries - mean) ** 2 for w in wins) / (len(wins) - 1)
    chance = mean * (1 - mean) / tries
    return mean, var / chance


print("\n400 prompts, 25 tries each")
for name, rates in (("same everywhere", even), ("5% are weak spots", uneven)):
    mean, ratio = spread(rates)
    print(f"{name:20} average {mean:.1%}, variance is {ratio:.1f} times what chance explains")

print("\nzero failures in n tests, then a million uses")
for n in (300, 3000, 30_000, 3_000_000):
    upper = 1 - 0.05 ** (1 / n)
    print(f"n = {n:>9,}: rate could be {upper:.2e}, so up to {upper * 1e6:>8,.0f} failures")
