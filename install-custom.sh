#!/usr/bin/env bash
# Custom installer (full options) for the CLMM Position Manager skill.
set -euo pipefail
SKILL_NAME="position-manager"
SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "== CLMM Position Manager — custom install =="
echo "Choose install location:"
echo "  1) Personal  (~/.claude/skills/)"
echo "  2) Project   (./.claude/skills/)  [run from your project root]"
echo "  3) Custom path"
read -r -p "Selection [1]: " loc; loc="${loc:-1}"
case "${loc}" in
  1) BASE="${HOME}/.claude" ;;
  2) BASE="$(pwd)/.claude" ;;
  3) read -r -p "Enter base .claude path: " BASE ;;
  *) echo "invalid"; exit 1 ;;
esac

mkdir -p "${BASE}/skills/${SKILL_NAME}" "${BASE}/agents" "${BASE}/commands" "${BASE}/rules"
cp -R "${SRC}/skill/." "${BASE}/skills/${SKILL_NAME}/"
cp -R "${SRC}/agents/." "${BASE}/agents/" 2>/dev/null || true
cp -R "${SRC}/commands/." "${BASE}/commands/" 2>/dev/null || true
cp -R "${SRC}/rules/." "${BASE}/rules/" 2>/dev/null || true

read -r -p "Also place CLAUDE.md at ${BASE}/CLAUDE.md? [y/N] " cm
case "${cm}" in [yY]*) cp "${SRC}/CLAUDE.md" "${BASE}/CLAUDE.md" ;; esac

echo "Installed to ${BASE}/skills/${SKILL_NAME}"
echo "Dependencies (install separately if missing): solana-dev-skill (core), sendai (DeFi)."
