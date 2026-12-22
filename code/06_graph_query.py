"""A tiny triple store that shows its working, with sources and dates."""
from collections import deque

facts = [  # subject, relation, object, source, true until (None = still true)
    ("Brightwell", "ships through", "Hull port", "contract-12", None),
    ("Brightwell Ltd", "makes", "Mk2 pump", "catalogue", None),
    ("Mk2 pump", "part of", "Mk2 boiler", "parts-list", None),
    ("Mk2 boiler", "sold to", "Castle Homes", "invoice-88", None),
    ("Mk2 boiler", "sold to", "Orchard Care", "invoice-91", None),
    ("Mk2 boiler", "sold to", "Dale Hotels", "invoice-17", 2024),
]
same_as = {"Brightwell Ltd": "Brightwell"}
customers = {"Castle Homes", "Orchard Care", "Dale Hotels"}


def neighbours(node, year, resolve):
    name = lambda n: same_as.get(n, n) if resolve else n
    for s, r, o, source, until in facts:
        if until and until < year:
            continue
        s, o = name(s), name(o)
        if s == node:
            yield o, f"{s} {r} {o} [{source}]"
        elif o == node:
            yield s, f"{s} {r} {o} [{source}]"


def reach(start, targets, year, resolve=True):
    """Breadth-first search, so every route found is a shortest one."""
    queue, seen, found = deque([(start, [])]), {start}, {}
    while queue:
        node, route = queue.popleft()
        if node in targets:
            found[node] = route
            continue
        for nxt, why in neighbours(node, year, resolve):
            if nxt not in seen:
                seen.add(nxt)
                queue.append((nxt, route + [why]))
    return found


print("names not matched:", sorted(reach("Hull port", customers, 2027, resolve=False)) or "nobody affected")
found = reach("Hull port", customers, 2027)
print("names matched:    ", sorted(found))
print("why Orchard Care:")
for step in found["Orchard Care"]:
    print("  ", step)
