---
description: Scan a wallet's CLMM/DLMM positions and report in-range status, exit probability, IL, and fee coverage.
---

Given a wallet (or explicit position addresses) across Orca Whirlpools / Raydium CLMM / Meteora DLMM:

1. Discover positions for the wallet on each venue; normalize each to `NormalizedPosition`
   (`skill/clmm-positions.md`).
2. For each: compute in-range status + `exitProbability` over the user's horizon
   (`skill/range-monitoring.md`), and `feeCoverage` / net P&L (`skill/impermanent-loss.md`).
3. Rank by risk: out-of-range or `feeCoverage < 1` or `exitProbability` high → top.
4. Output a table: venue, pair, range, priceCurrent, exitProb, ilPct, feeCoverage, recommendation.

Read-only. Never sign. Use Helius MCP for on-chain reads where available.
