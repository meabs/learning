"""Retries that can't pay twice, and what reliability costs."""

ledger, seen = [], {}


def pay(amount, key):
    """The key names the intention, so a repeat returns the first result."""
    if key in seen:
        return seen[key]
    ledger.append(amount)
    seen[key] = f"receipt-{len(ledger)}"
    return seen[key]


def flaky(call, lost_replies):
    """The payment goes through, but the reply is lost on the way back."""
    for attempt in range(1, 5):
        receipt = call()
        if attempt <= lost_replies:
            continue  # the agent saw a timeout, so it tries again
        return receipt, attempt


receipt, attempts = flaky(lambda: pay(50, key="invoice-88"), lost_replies=2)
print(f"{attempts} attempts, {len(ledger)} payment, {receipt}")


def per_success(step_rate, steps, cost):
    """If you restart after each failure, the expected number of runs is 1 / rate."""
    whole = step_rate ** steps
    return whole, cost / whole


for name, rate, cost in [("cheap model", 0.93, 0.02), ("strong model", 0.99, 0.06)]:
    whole, each = per_success(rate, 20, cost)
    print(f"{name:12} finishes {whole:.0%} of 20-step tasks, ${each:.3f} for each success")
