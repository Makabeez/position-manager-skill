---
description: Compute the perp hedge to make a CLMM position delta-neutral, with re-hedge band and carry P&L.
---

For a given position:
1. Normalize; compute `deltaX` (`skill/delta-neutral-hedge.md`).
2. Size the Drift (or Jupiter Perps) short to neutralize delta; set the re-hedge band from `sigma`.
3. Project net carry: LP fees + funding − |IL| − hedge cost − gas. Report the funding sign explicitly.
4. Output hedge size, venue, market index (to verify live), re-hedge band, and the carry breakdown.

Recommendation only — user signs. Verify market_index + base precision against the live market.
