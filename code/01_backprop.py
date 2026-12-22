"""One neuron, trained by hand, with a check that the gradient is right."""
import math

data = [(0.5, 0), (1.5, 0), (2.5, 1), (3.5, 1)]  # hours studied, passed or not
w, b = 0.0, 0.0


def loss(w, b):
    """Average cross-entropy: -log of the probability given to the right answer."""
    total = 0
    for x, y in data:
        p = 1 / (1 + math.exp(-(w * x + b)))
        total -= math.log(p if y else 1 - p)
    return total / len(data)


def gradient(w, b):
    """Chain rule. For cross-entropy after a sigmoid it collapses to (p - y)."""
    gw = gb = 0
    for x, y in data:
        p = 1 / (1 + math.exp(-(w * x + b)))
        gw += (p - y) * x
        gb += p - y
    return gw / len(data), gb / len(data)


# Always test a hand-written gradient against a tiny nudge.
eps = 1e-6
nudged = (loss(w + eps, b) - loss(w - eps, b)) / (2 * eps)
print(f"gradient by calculus {gradient(w, b)[0]:.6f}, by nudging {nudged:.6f}")

for step in range(2001):
    if step in (0, 10, 100, 2000):
        print(f"step {step:4d}  loss {loss(w, b):.4f}  w {w:6.2f}  b {b:6.2f}")
    gw, gb = gradient(w, b)
    w, b = w - 0.5 * gw, b - 0.5 * gb
