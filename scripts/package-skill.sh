#!/usr/bin/env bash
# Zip one skill folder as <name>.skill, for uploading to claude.ai.
#   scripts/package-skill.sh plugins/wow-forever/skills/wow-forever-addons [out-dir]
set -euo pipefail

skill_dir="${1:?usage: package-skill.sh <skill-dir> [out-dir]}"
out_dir="${2:-dist}"
skill_dir="${skill_dir%/}"
name="$(basename "$skill_dir")"

[ -f "$skill_dir/SKILL.md" ] || { echo "no SKILL.md in $skill_dir" >&2; exit 1; }
mkdir -p "$out_dir"
out="$(cd "$out_dir" && pwd)/$name.skill"
rm -f "$out"
(cd "$(dirname "$skill_dir")" && zip -qr "$out" "$name" -x "*/node_modules/*" "*/package-lock.json" "*/.DS_Store")
echo "$out"
