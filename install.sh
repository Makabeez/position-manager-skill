#!/usr/bin/env bash
# Standard installer (defaults) for the CLMM Position Manager skill.
# Usage: ./install.sh [-y]   (-y = non-interactive, all defaults)
set -euo pipefail

SKILL_NAME="position-manager"
DEFAULT_DIR="${HOME}/.claude/skills"
ASSUME_YES="false"
[ "${1:-}" = "-y" ] && ASSUME_YES="true"

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Installing ${SKILL_NAME} skill -> ${DEFAULT_DIR}/${SKILL_NAME}"
if [ "${ASSUME_YES}" != "true" ]; then
  read -r -p "Proceed? [Y/n] " ans; case "${ans}" in [nN]*) echo "aborted"; exit 1;; esac
fi

mkdir -p "${DEFAULT_DIR}/${SKILL_NAME}"
cp -R "${SRC}/skill/." "${DEFAULT_DIR}/${SKILL_NAME}/"
mkdir -p "${HOME}/.claude/agents" "${HOME}/.claude/commands" "${HOME}/.claude/rules"
cp -R "${SRC}/agents/." "${HOME}/.claude/agents/" 2>/dev/null || true
cp -R "${SRC}/commands/." "${HOME}/.claude/commands/" 2>/dev/null || true
cp -R "${SRC}/rules/." "${HOME}/.claude/rules/" 2>/dev/null || true

echo "Done. Entry point: ${DEFAULT_DIR}/${SKILL_NAME}/SKILL.md"
echo "Note: defers to solana-dev-skill (core) + sendai (DeFi). Install those for full protocol calls."
