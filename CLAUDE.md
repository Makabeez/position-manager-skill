# CLAUDE.md — CLMM Position Manager Skill

This repo is a Claude Code **skill addon** for the [solana-ai-kit](https://github.com/solanabr/solana-ai-kit).
It adds the position-lifecycle + risk layer (IL, range-exit probability, rebalance EV, delta-neutral
hedging) for Orca Whirlpools, Raydium CLMM, and Meteora DLMM.

- Entry point: `skill/SKILL.md` (router — load modules progressively, never all at once).
- It **references** `solana-dev-skill` (core) and `sendai` (DeFi calls); it does not vendor them.
- Agent: `agents/position-manager.md` (opus). Commands: `commands/*.md`. Code rules: `rules/*.md`.

When working in this repo, keep modules ~one screen, keep math venue-agnostic and SDK calls
venue-specific, and never add an auto-execute path — this skill recommends, the user signs.
