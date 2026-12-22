"""The search to beat: plain word matching (BM25) over the handbook. No model needed.

Run:  python3 baseline.py
"""
import json
import math
import re
from collections import Counter
from pathlib import Path

HERE = Path(__file__).parent
STOP = set("a an and are at can do does for from have how i in is it me my of on or the to up what when which who will with you your".split())


def terms(text):
    return [w for w in re.findall(r"[a-z0-9£%-]+", text.lower()) if w not in STOP]


pages = {p.name[:2]: Counter(terms(p.read_text(encoding="utf-8"))) for p in sorted((HERE / "handbook").glob("*.md"))}
mean = sum(sum(c.values()) for c in pages.values()) / len(pages)


def search(question, k=3, k1=1.5, b=0.75):
    def score(c):
        total = 0
        for t in set(terms(question)):
            n = sum(t in p for p in pages.values())
            if c[t]:
                total += math.log(1 + (len(pages) - n + 0.5) / (n + 0.5)) * c[t] * (k1 + 1) / (c[t] + k1 * (1 - b + b * sum(c.values()) / mean))
        return total
    return sorted(pages, key=lambda p: -score(pages[p]))[:k]


def interval(k, n, z=1.96):
    p, d = k / n, 1 + z * z / n
    mid, half = (p + z * z / (2 * n)) / d, z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return mid - half, mid + half


if __name__ == "__main__":
    cases = [c for c in json.loads((HERE / "cases.json").read_text(encoding="utf-8")) if c["page"]]
    for k in (1, 3):
        hits = sum(c["page"] in search(c["ask"], k) for c in cases)
        low, high = interval(hits, len(cases))
        print(f"right page in the top {k}: {hits} of {len(cases)} ({low:.0%} to {high:.0%})")
    print("missed in the top 3:")
    for c in cases:
        if c["page"] not in search(c["ask"]):
            print(f"  {c['id']:>2}  {c['ask']}")
    old_first = [c["id"] for c in cases if c["kind"] == "conflict" and "03" in search(c["ask"], 3)]
    print("questions where the outdated page also comes back:", old_first)
