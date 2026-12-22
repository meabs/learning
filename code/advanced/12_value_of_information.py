"""Should you run another evaluation before you decide? Price the information."""
import math

# Beliefs about the new version's serious failure rate, as a Beta distribution
# worth 2 failures in 400 earlier trials.
a, b = 2, 398
BREAK_EVEN = 0.006         # above this failure rate, launching loses money
VALUE_PER_POINT = 40e6     # value in pounds for each 1.00 of rate below break-even
COST_PER_TRIAL = 2.0


def log_beta(x, y):
    return math.lgamma(x) + math.lgamma(y) - math.lgamma(x + y)


def payoff(rate):
    return VALUE_PER_POINT * (BREAK_EVEN - rate)


def value_with(n):
    """Average payoff if we see n more trials, then launch only when it looks worth it."""
    total = 0.0
    for k in range(n + 1):  # k further failures, weighted by how likely we think that is
        log_p = (math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1)
                 + log_beta(a + k, b + n - k) - log_beta(a, b))
        p = math.exp(log_p)
        total += p * max(0.0, payoff((a + k) / (a + b + n)))
        if k > 20 and p < 1e-14:
            break
    return total


now = max(0.0, payoff(a / (a + b)))
print(f"believed failure rate {a / (a + b):.2%}, so launch today is worth {now:,.0f}")
print("  trials   value of deciding later      cost   net gain")
best = (0, 0)
for n in (50, 200, 500, 1000, 2000, 4000, 8000, 16000):
    gain = value_with(n) - now
    net = gain - n * COST_PER_TRIAL
    best = max(best, (net, n))
    print(f"{n:8,} {gain:20,.0f} {n * COST_PER_TRIAL:14,.0f} {net:10,.0f}")
print(f"best of these: {best[1]:,} trials, worth {best[0]:,.0f} after costs")

# Even a perfect test has a limit on what it is worth.
steps, perfect = 200_000, 0.0
for i in range(steps):
    x = (i + 0.5) / steps * 0.05
    density = math.exp((a - 1) * math.log(x) + (b - 1) * math.log(1 - x) - log_beta(a, b))
    perfect += density * max(0.0, payoff(x)) * 0.05 / steps
print(f"knowing the exact rate would be worth {perfect - now:,.0f}, so never pay more than that")
