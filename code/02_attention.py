"""Causal self-attention in numpy, then an exact weight count for GPT-2 small."""
import numpy as np

rng = np.random.default_rng(0)
tokens, width, head = 5, 16, 8
x = rng.normal(size=(tokens, width))  # one vector for each token
Wq, Wk, Wv = (rng.normal(size=(width, head)) for _ in range(3))

q, k, v = x @ Wq, x @ Wk, x @ Wv  # each is (5, 8)
scores = q @ k.T / np.sqrt(head)  # (5, 5): every token against every token
scores[np.triu_indices(tokens, 1)] = -np.inf  # hide the future
weights = np.exp(scores - scores.max(axis=1, keepdims=True))
weights /= weights.sum(axis=1, keepdims=True)
out = weights @ v  # (5, 8)

print("each row adds up to", weights.sum(axis=1).round(6))
print("first token can only see itself:", weights[0].round(2))
print("output shape", out.shape)


def gpt2_weights(layers=12, d=768, vocab=50257, context=1024):
    attention = d * 3 * d + 3 * d + d * d + d  # q, k, v together, then the output
    feed_forward = d * 4 * d + 4 * d + 4 * d * d + d
    norms = 2 * 2 * d
    return vocab * d + context * d + layers * (attention + feed_forward + norms) + 2 * d


print(f"GPT-2 small has {gpt2_weights():,} weights")
