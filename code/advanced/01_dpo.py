"""Preference training on a toy problem small enough to solve exactly.

Theory: maximising reward minus beta * KL(policy || reference) has the solution
policy(y) proportional to reference(y) * exp(reward(y) / beta).
Claim to test: DPO, which only ever sees "A was preferred to B", lands on it.
"""
import math

reward = [1.0, 0.2, -0.5, 2.0]     # never shown to DPO
reference = [0.50, 0.30, 0.15, 0.05]  # the best answer starts out rare
beta, n = 0.5, 4


def normalise(xs):
    return [x / sum(xs) for x in xs]


def sigmoid(x):
    return 1 / (1 + math.exp(-x))


target = normalise([p * math.exp(r / beta) for p, r in zip(reference, reward)])

logits = [math.log(p) for p in reference]
for step in range(4000):
    policy = normalise([math.exp(z) for z in logits])
    margin = [math.log(p / q) for p, q in zip(policy, reference)]
    grad = [0.0] * n
    for i in range(n):
        for j in range(n):
            if i != j:  # P(i preferred to j) under the Bradley-Terry model
                pull = sigmoid(reward[i] - reward[j]) * (1 - sigmoid(beta * (margin[i] - margin[j]))) * beta
                grad[i] -= pull
                grad[j] += pull
    logits = [z - 0.5 * g for z, g in zip(logits, grad)]


def show(name, p):
    kl = sum(a * math.log(a / b) for a, b in zip(p, reference))
    mean = sum(a * r for a, r in zip(p, reward))
    print(f"{name:12} {[round(x, 3) for x in p]}  reward {mean:.2f}  KL {kl:.2f}")


show("reference", reference)
show("closed form", target)
show("DPO", policy)
for b in (2.0, 0.5, 0.1):
    show(f"beta {b}", normalise([p * math.exp(r / b) for p, r in zip(reference, reward)]))
