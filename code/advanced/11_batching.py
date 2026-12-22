"""Why model servers swap requests in and out at every token."""
import random


def workload(n, varied):
    random.seed(9)
    # Same average reply length (about 200 tokens), with and without spread.
    return [max(1, int(random.expovariate(1 / 200))) if varied else 200 for _ in range(n)]


def static(jobs, slots):
    """Wait for the whole batch to finish before starting the next one."""
    steps = 0
    finish = []
    for i in range(0, len(jobs), slots):
        batch = jobs[i:i + slots]
        finish += [steps + j for j in batch]
        steps += max(batch)
    return steps, finish


def continuous(jobs, slots):
    """Refill a slot as soon as its request ends."""
    free = [0] * slots
    finish = []
    for j in jobs:
        s = min(range(slots), key=free.__getitem__)
        free[s] += j
        finish.append(free[s])
    return max(free), finish


slots = 32
print("32 slots, 3,200 requests all waiting at the start")
print("reply lengths  method       steps  slots busy  mean finish")
for varied in (False, True):
    jobs = workload(3200, varied)
    for method in (static, continuous):
        steps, finish = method(jobs, slots)
        print(f"{'varied' if varied else 'identical':13}  {method.__name__:10} {steps:7,}"
              f" {sum(jobs) / (steps * slots):10.0%} {sum(finish) / len(finish):12,.0f}")

harmonic = sum(1 / k for k in range(1, slots + 1))
print(f"\ntheory for exponential lengths: the longest of {slots} is {harmonic:.2f} times the average,")
print(f"so a static batch keeps {1 / harmonic:.0%} of its slots busy")


print("\nqueueing: one server, random arrivals, random job sizes")
for load in (0.5, 0.8, 0.9, 0.95):
    random.seed(1)
    wait = total = 0.0
    n = 400_000
    for _ in range(n):
        wait = max(0.0, wait + random.expovariate(1) - random.expovariate(load))
        total += wait
    print(f"  {load:.0%} busy: average wait {total / n:5.1f} job lengths, theory {load / (1 - load):5.1f}")
