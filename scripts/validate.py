#!/usr/bin/env python3
"""Check the marketplace, every plugin.json and every SKILL.md.

    python3 scripts/validate.py

Exit code 1 if anything is wrong.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
errors = []


def err(msg):
    errors.append(msg)


def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        err(f"{path}: no YAML frontmatter")
        return {}, text
    fields = {}
    for line in m.group(1).splitlines():
        if ":" in line and not line.startswith(" "):
            k, v = line.split(":", 1)
            fields[k.strip()] = v.strip()
    return fields, text[m.end():]


market = ROOT / ".claude-plugin" / "marketplace.json"
try:
    data = json.loads(market.read_text())
except Exception as e:  # noqa: BLE001
    print(f"{market}: {e}")
    sys.exit(1)

listed = set()
for p in data.get("plugins", []):
    name, src = p.get("name"), p.get("source", "")
    listed.add(name)
    pdir = (ROOT / src).resolve()
    if not pdir.is_dir():
        err(f"marketplace: plugin {name} source {src} doesn't exist")
        continue
    pj = pdir / ".claude-plugin" / "plugin.json"
    try:
        pdata = json.loads(pj.read_text())
    except Exception as e:  # noqa: BLE001
        err(f"{pj}: {e}")
        continue
    if pdata.get("name") != name:
        err(f"{pj}: name {pdata.get('name')!r} != marketplace name {name!r}")
    if p.get("version") and pdata.get("version") != p.get("version"):
        err(f"{name}: version differs between marketplace ({p.get('version')}) and plugin.json ({pdata.get('version')})")

for pdir in sorted((ROOT / "plugins").iterdir()):
    if pdir.is_dir() and pdir.name not in listed:
        err(f"plugins/{pdir.name}: not listed in marketplace.json")

skill_names = {}
for skill_md in sorted(ROOT.glob("plugins/*/skills/*/SKILL.md")):
    sdir = skill_md.parent
    fm, body = frontmatter(skill_md)
    name, desc = fm.get("name", ""), fm.get("description", "")
    if name != sdir.name:
        err(f"{skill_md}: name {name!r} must match folder {sdir.name!r}")
    if not NAME_RE.match(name) or len(name) > 64:
        err(f"{skill_md}: name must be kebab-case, max 64 chars")
    if not desc:
        err(f"{skill_md}: missing description")
    elif len(desc) > 1024 or "<" in desc or ">" in desc:
        err(f"{skill_md}: description must be <= 1024 chars without angle brackets")
    if name in skill_names:
        err(f"{skill_md}: duplicate skill name, also in {skill_names[name]}")
    skill_names[name] = skill_md
    for ref in re.findall(r"`((?:references|scripts|assets)/[^`\s]+)`", body):
        if not (sdir / ref.rstrip("/")).exists():
            err(f"{skill_md}: links to {ref}, which doesn't exist")

for e in errors:
    print("ERROR", e)
print(f"{len(listed)} plugin(s), {len(skill_names)} skill(s), {len(errors)} error(s)")
sys.exit(1 if errors else 0)
