"""An approximate vector index from scratch: coarse cells plus product quantisation."""
import numpy as np

rng = np.random.default_rng(0)
dim, count, cells, parts, codes = 32, 20_000, 64, 8, 256
topics = rng.normal(size=(200, dim))
data = topics[rng.integers(200, size=count)] + 0.6 * rng.normal(size=(count, dim))
queries = topics[rng.integers(200, size=200)] + 0.6 * rng.normal(size=(200, dim))


def distances(a, b):
    return (a ** 2).sum(1)[:, None] + (b ** 2).sum(1) - 2 * a @ b.T


def kmeans(x, k, rounds=8):
    centres = x[rng.choice(len(x), k, replace=False)].copy()
    for _ in range(rounds):
        nearest = distances(x, centres).argmin(1)
        for c in range(k):
            if (nearest == c).any():
                centres[c] = x[nearest == c].mean(0)
    return centres, distances(x, centres).argmin(1)


centres, cell = kmeans(data, cells)
residual = data - centres[cell]  # quantise what is left after the coarse step
step = dim // parts
books, coded = [], np.empty((count, parts), np.uint8)
for p in range(parts):
    book, coded[:, p] = kmeans(residual[:, p * step:(p + 1) * step], codes, 5)
    books.append(book)

truth = distances(queries, data).argsort(1)[:, :10]
order = distances(queries, centres).argsort(1)
print(f"memory for each vector: {dim * 4} bytes exact, {parts} bytes coded")
print("cells searched  data scanned  recall@10  with 100 re-ranked exactly")
for probes in (1, 4, 16, 64):
    hits = exact_hits = scanned = 0
    for q, vector in enumerate(queries):
        ids, scores = [], []
        for c in order[q, :probes]:
            members = np.flatnonzero(cell == c)
            r = vector - centres[c]
            table = [((books[p] - r[p * step:(p + 1) * step]) ** 2).sum(1) for p in range(parts)]
            scores.append(sum(table[p][coded[members, p]] for p in range(parts)))
            ids.append(members)
        ids, scores = np.concatenate(ids), np.concatenate(scores)
        scanned += len(ids)
        best = ids[scores.argsort()[:100]]
        hits += len(set(best[:10]) & set(truth[q]))
        exact = best[((data[best] - vector) ** 2).sum(1).argsort()[:10]]
        exact_hits += len(set(exact) & set(truth[q]))
    print(f"{probes:14} {scanned / 200 / count:13.0%} {hits / 2000:10.0%} {exact_hits / 2000:28.0%}")
