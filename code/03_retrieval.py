"""Measure retrieval by itself, then fuse two rankings."""
from collections import defaultdict

# For each question: the passage that answers it, and what two searches returned.
runs = {
    "reset password": ("p1", ["p1", "p5", "p2"], ["p5", "p1", "p8"]),
    "error E-4417": ("p4", ["p4", "p8", "p1"], ["p8", "p7", "p4"]),
    "machine swallowed my card": ("p2", ["p7", "p3", "p6"], ["p2", "p3", "p6"]),
}


def fuse(*rankings, k=60):
    """Reciprocal rank fusion: add 1 / (k + rank). It ignores the raw scores,
    so it works even when two searches score on different scales."""
    total = defaultdict(float)
    for ranking in rankings:
        for rank, passage in enumerate(ranking, start=1):
            total[passage] += 1 / (k + rank)
    return sorted(total, key=lambda p: (-total[p], p))


def report(name, pick):
    ranks = []
    for right, keyword, vector in runs.values():
        ranking = pick(keyword, vector)
        ranks.append(ranking.index(right) + 1 if right in ranking else None)
    recall = sum(r is not None and r <= 3 for r in ranks) / len(ranks)
    mrr = sum(1 / r for r in ranks if r) / len(ranks)
    print(f"{name:8} recall at 3 = {recall:.2f}   mean reciprocal rank = {mrr:.2f}")


report("keyword", lambda k, v: k)
report("vector", lambda k, v: v)
report("fused", fuse)
