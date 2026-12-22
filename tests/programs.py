"""Runs every program in the course and compares it with its saved output. Run: python3 tests/programs.py"""
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
bad = 0
programs = sorted((root / "code").rglob("*.py"))
for p in programs:
    r = subprocess.run([sys.executable, p.name], cwd=p.parent, capture_output=True, text=True, encoding="utf-8", timeout=300)
    if r.returncode or r.stdout.strip() != p.with_suffix(".txt").read_text(encoding="utf-8").strip():
        bad += 1
        print("FAIL", p.relative_to(root), r.stderr[-500:] or "the output differs from the saved copy")
for name in ("tools.py", "baseline.py"):
    r = subprocess.run([sys.executable, name], cwd=root / "project", capture_output=True, text=True, encoding="utf-8", timeout=60)
    if r.returncode:
        bad += 1
        print("FAIL project/" + name, r.stderr[-500:])
print(f"{len(programs) + 2 - bad} of {len(programs) + 2} programs behave as published")
sys.exit(1 if bad else 0)
