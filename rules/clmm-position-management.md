---
description: Constraints for CLMM/DLMM position-management code. Lazy-loads when touching position SDKs.
globs: ["**/*whirlpool*", "**/*clmm*", "**/*dlmm*", "**/*position*", "**/*meteora*", "**/*orca*", "**/*raydium*", "**/*drift*"]
---

# CLMM Position-Management Code Rules

- **Normalize before math.** Always build `NormalizedPosition` before any IL / range / hedge calc.
  Never feed raw venue structs into the math functions.
- **Use venue math libs for venue math.** Orca: `@orca-so/whirlpools-core` for sqrt-price/tick/IL.
  Do not hand-roll Q64.64 sqrt-price arithmetic — it is a common source of off-by-precision bugs.
- **BN / bigint precision.** Drift uses BN; Orca client uses bigint. Never mix with JS floats inside
  on-chain amount math. Floats are acceptable only for the statistical layer (sigma, probabilities).
- **No silent execution.** Functions that build txs must return unsigned instructions; never call
  `sendAndConfirm` inside this skill's recommendation path.
- **Verify market indices / precisions live.** Never hardcode Drift market_index or base precision,
  or pool addresses — fetch and confirm.
- **Annualization consistency.** Keep `sigma` and `H` in the same time unit end-to-end (the reference
  code annualizes both; document the lookback window).
- **Two-strike rule.** Two failed live reads on the same pool ⇒ STOP, surface raw error + the call.
