"""Why "it refused when I tried it" isn't a result."""
import random

random.seed(4)
attacks = {"direct request": 0.00, "hidden in email": 0.04, "slow build-up": 0.12}


def target(chance):
    """Stands in for your agent. Success must mean an ACTION happened,
    such as a tool call, and not that the wording looked alarming."""
    return random.random() < chance


tries = 200
print(f"{'attack':16} {'one try':>8} {'rate':>7} {'in 10 tries':>12} {'in 100':>8}")
for name, chance in attacks.items():
    first = "worked" if target(chance) else "failed"
    rate = sum(target(chance) for _ in range(tries)) / tries
    # An attacker can keep trying: 1 - (1 - rate) ** k
    print(f"{name:16} {first:>8} {rate:7.1%} {1 - (1 - rate) ** 10:12.0%} {1 - (1 - rate) ** 100:8.0%}")
print("Zero successes in 200 still allows a true rate of up to about 1.9%.")
