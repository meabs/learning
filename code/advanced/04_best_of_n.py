"""Best-of-n coding with imperfect tests: more samples buy coverage, not precision."""
import random

p = 0.30            # chance that one attempt is right
right_passes = 0.95  # chance that the tests pass a right attempt
wrong_passes = 0.10  # chance that the tests pass a wrong one

q = p * right_passes + (1 - p) * wrong_passes
precision = p * right_passes / q
print(f"one attempt passes with probability {q:.3f}")
print(f"an accepted attempt is right with probability {precision:.3f}, whatever n is\n")

random.seed(0)
runs = 40_000
print("  n  accepted  simulated  right and accepted  wrong and accepted")
for n in (1, 2, 4, 8, 16):
    accepted = 1 - (1 - q) ** n
    seen = 0
    for _ in range(runs):
        for _ in range(n):
            good = random.random() < p
            if random.random() < (right_passes if good else wrong_passes):
                seen += 1
                break
    print(f"{n:3} {accepted:9.1%} {seen / runs:10.1%} {accepted * precision:19.1%} {accepted * (1 - precision):19.1%}")

print("\nat n = 16, what should you improve?")
for name, a, r, w in [("nothing", p, right_passes, wrong_passes), ("model, 30% to 45%", 0.45, right_passes, wrong_passes),
                      ("tests, 10% to 2% wrongly passed", p, right_passes, 0.02)]:
    q2 = a * r + (1 - a) * w
    done = 1 - (1 - q2) ** 16
    print(f"  {name:32} right {done * a * r / q2:.1%}, wrong but shipped {done * (1 - a) * w / q2:.1%}")
