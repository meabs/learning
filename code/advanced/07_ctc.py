"""The CTC forward algorithm, checked against brute force."""
import itertools
import math
import random

BLANK, letters = 0, "-cat"
random.seed(17)
frames = 7
probs = []
for _ in range(frames):  # made-up network output: one distribution for each frame
    row = [random.random() ** 2 for _ in letters]
    probs.append([x / sum(row) for x in row])


def collapse(path):
    """Join repeats, then drop blanks: c c - a a t -> c a t"""
    return tuple(k for k, _ in itertools.groupby(path) if k != BLANK)


def ctc(word):
    """Total probability of every path that collapses to word, in O(frames x length)."""
    s = [BLANK]
    for ch in word:
        s += [ch, BLANK]
    a = [0.0] * len(s)
    a[0] = probs[0][s[0]]
    if len(s) > 1:
        a[1] = probs[0][s[1]]
    for t in range(1, frames):
        new = []
        for i, ch in enumerate(s):
            total = a[i] + (a[i - 1] if i else 0)
            if ch != BLANK and i > 1 and ch != s[i - 2]:
                total += a[i - 2]  # skip the blank, unless the letter repeats
            new.append(total * probs[t][ch])
        a = new
    return a[-1] + (a[-2] if len(s) > 1 else 0)


totals = {}
for path in itertools.product(range(len(letters)), repeat=frames):
    p = math.prod(probs[t][k] for t, k in enumerate(path))
    totals[collapse(path)] = totals.get(collapse(path), 0) + p

spell = lambda w: "".join(letters[k] for k in w) or "(nothing)"
for word in [(1, 2, 3), (2, 2), (1, 2, 2, 3)]:
    print(f"{spell(word):5} forward {ctc(word):.10f}   brute force {totals[word]:.10f}")
print(f"{len(letters) ** frames:,} paths, {len(totals):,} different words, total probability {sum(totals.values()):.6f}")

greedy = collapse(max(range(len(letters)), key=row.__getitem__) for row in probs)
best = max(totals, key=totals.get)
print(f"greedy decoding says {spell(greedy)} at {totals[greedy]:.4f}")
print(f"the most likely word is {spell(best)} at {totals[best]:.4f}")
