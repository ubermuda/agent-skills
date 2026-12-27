#!/usr/bin/env python3
"""Check a finished audit report against the project it is about.

    python3 check-report.py <report.md> <project folder>

Looks for references to files or lines that don't exist, and findings in the table
without an own entry below it. It can't tell whether a line says what the report claims:
it prints each referenced line, so that you can read them next to the report.
Exit code 1 if anything is wrong.
"""
import re
import sys
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)
report = Path(sys.argv[1]).read_text(encoding="utf-8")
root = Path(sys.argv[2]).resolve()
if not root.is_dir():
    sys.exit(f"{root} is not a folder")

problems, seen = [], set()
# `path/file.ext:12`, `path/file.ext:12-15`, and `Dockerfile:3, 9`
REF = re.compile(r"`([\w@.\-/\[\]()+]+):(\d+(?:-\d+)?(?:, ?\d+(?:-\d+)?)*)`")
for path, lines in REF.findall(report):
    if (path, lines) in seen:
        continue
    seen.add((path, lines))
    file = (root / path).resolve()
    if not file.is_relative_to(root) or not file.is_file():
        problems.append(f"{path}:{lines}: no such file")
        continue
    text = file.read_text(encoding="utf-8", errors="replace").splitlines()
    for part in re.split(r", ?", lines):
        first, _, last = part.partition("-")
        if int(first) < 1 or int(last or first) > len(text) or int(last or first) < int(first):
            problems.append(f"{path}:{part}: the file has {len(text)} lines")
        else:
            print(f"{path}:{part}: {text[int(first) - 1].strip()[:110]}")

numbers = re.findall(r"^\| *(\d+) *\|", report, re.M)
for number in sorted({n for n in numbers if numbers.count(n) > 1}, key=int):
    problems.append(f"finding {number} is in the table twice")
for number in numbers:
    if not re.search(rf"^(?:#+ |[-*] |\*\*)+{number}\.", report, re.M):
        problems.append(f"finding {number} is in the table, but has no entry of its own")

print(f"\n{len(seen)} references, {len(numbers)} findings, {len(problems)} problems")
print("This only checks that the lines exist. Read each one above next to its claim.")
for problem in problems:
    print("PROBLEM", problem)
if not seen:
    print("No references like `file.go:12` were found. Findings need them.")
sys.exit(1 if problems or not seen else 0)
