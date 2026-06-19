---
description: Decide whether a CLMM position should be rebalanced, and if so propose a new range — gated on expected value.
---

For a given position:
1. Normalize + diagnose (range-monitoring, impermanent-loss).
2. Run the EV gate in `skill/rebalancing.md`: cost (gas + swapCost + crystallizedIL) vs benefit
   (expected fee capture over the new range's expected active horizon − expected new IL).
3. If and only if it passes: propose `suggestedRange` sized to `targetExitProb`, and show the full
   cost/benefit breakdown. If it fails, say "hold" and show why (the gate numbers).

Output the numbers, not just a verdict. Never auto-execute.
