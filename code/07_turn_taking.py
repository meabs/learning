"""Find the end of a turn from loudness alone, one 20 ms frame at a time."""

FRAME = 20  # milliseconds
# A caller says "my number is", pauses to think, then gives the number.
speech = [(900, 0.30), (700, 0.01), (1100, 0.28), (1500, 0.01)]
frames = [level for ms, level in speech for _ in range(ms // FRAME)]
true_end = 900 + 700 + 1100


def end_of_turn(frames, silence_ms, start=0.10, stop=0.05):
    """Two thresholds (hysteresis) stop the detector flickering on quiet sounds."""
    talking, quiet = False, 0
    for i, level in enumerate(frames):
        if level > start:
            talking, quiet = True, 0
        elif talking and level < stop:
            quiet += FRAME
            if quiet >= silence_ms:
                return (i + 1) * FRAME
    return None


for silence in (300, 600, 800, 1200):
    at = end_of_turn(frames, silence)
    if at < true_end:
        print(f"wait {silence:4} ms: cut the caller off at {at} ms")
    else:
        print(f"wait {silence:4} ms: replied {at - true_end} ms after they finished")
