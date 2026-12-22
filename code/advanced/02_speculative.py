"""Speculative decoding: exact proof that it is lossless, then what it buys."""
import random

target = [0.50, 0.25, 0.15, 0.10]  # the large model's next-token odds
draft = [0.30, 0.40, 0.20, 0.10]   # the small model's guess at them

# A drafted token x is kept with probability min(1, target/draft). On rejection,
# sample from the leftover target mass. Work out the result exactly.
keep = [min(t, d) for t, d in zip(target, draft)]
accept = sum(keep)
leftover = [t - k for t, k in zip(target, keep)]
result = [k + (1 - accept) * r / sum(leftover) for k, r in zip(keep, leftover)]
print("target ", target)
print("result ", [round(x, 10) for x in result])
print(f"accepted {accept:.2f} = 1 - total variation distance")

# The tempting shortcut: on rejection, sample from the target itself.
wrong = [k + (1 - accept) * t for k, t in zip(keep, target)]
print("shortcut", [round(x, 3) for x in wrong], "<- biased")


def tokens_per_pass(a, k):
    """Expected tokens from one large-model pass after drafting k tokens."""
    return (1 - a ** (k + 1)) / (1 - a)


print("\nspeed-up when one draft step costs 5% of a large step")
print("accept   k=2   k=4   k=8  k=16")
for a in (0.5, 0.7, 0.9):
    print(f"{a:6}", *(f"{tokens_per_pass(a, k) / (1 + 0.05 * k):5.2f}" for k in (2, 4, 8, 16)))

random.seed(0)
k, a, runs, total = 4, 0.7, 100_000, 0
for _ in range(runs):
    n = 0
    while n < k and random.random() < a:
        n += 1
    total += n + 1  # the large pass always supplies one token itself
print(f"\ncheck k=4, accept 0.7: formula {tokens_per_pass(a, k):.3f}, simulated {total / runs:.3f}")
