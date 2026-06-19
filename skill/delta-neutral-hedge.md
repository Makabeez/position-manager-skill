# Delta-Neutral Hedging of a CLMM Position

A concentrated-liquidity position is **not** market-neutral. As price moves, the pool rebalances
your holdings — you end up long the underperformer and short the outperformer. That embedded
directional exposure (delta) is the source of impermanent loss. This module computes the perp hedge
that cancels it, so the position earns **fees + funding** with the price exposure stripped out.

No other position-manager skill in the ecosystem does this. It is the difference between "watch your
LP bleed" and "run a delta-neutral LP carry book."

## 1. Position delta

For a CLMM position with liquidity `L` over `[priceLower, priceUpper]`, holding volatile token X
against quote Y, the X holding at price `p` (while in range) is:

```
amountX(p) = L * (1/sqrt(p) - 1/sqrt(priceUpper))
amountY(p) = L * (sqrt(p) - sqrt(priceLower))
```

The position's exposure to X **is** `amountX(p)` units (that is what you are long). Delta in X-units:

```
deltaX = amountX(p)            # in range
deltaX = L*(1/sqrt(priceLower) - 1/sqrt(priceUpper))   # below range: fully in X (max long)
deltaX = 0                                              # above range: fully in Y (no X exposure)
```

## 2. The hedge

Short `deltaX` units of the X-perp on Drift (`@drift-labs/sdk`, market_index for the X-PERP market).
Net directional exposure → ~0. Reference sizing:

```ts
import { BN, DriftClient, PositionDirection } from "@drift-labs/sdk";

// hedgeBaseAmount = deltaX, scaled to the market's base precision
function hedgeOrder(deltaX: number, basePrecision: BN) {
  const size = new BN(Math.floor(deltaX * 10 ** 9)).mul(basePrecision).div(new BN(10 ** 9));
  return { direction: PositionDirection.SHORT, baseAssetAmount: size };
}
```

Drift is the default venue (deep SOL/major perps, on-chain, composable). Jupiter Perps is a valid
second venue for majors; expose `hedgeVenue` as config. Verify the exact market_index and
base precision against the live market before sizing — do not hardcode.

## 3. Gamma: the hedge drifts, rebalance it

`deltaX` changes as `p` moves (the position has negative gamma). A static hedge decays. Re-hedge
when delta drift exceeds a band:

```
deltaDriftPct = |deltaX(p_now) - hedgeSize| / max(hedgeSize, eps)
re-hedge when deltaDriftPct > rehedgeBand   # default 10%
```

Tighter band = better neutrality, more perp fees/slippage. Wider band = cheaper, more residual
delta. Tie the band to the same `sigma` from `range-monitoring.md`: high vol ⇒ tighter band.

## 4. The carry P&L (why this is worth doing)

```
netCarry(H) = LP_fees(H)            # from impermanent-loss.md
            + funding(H)            # perp funding earned/paid on the short (sign matters!)
            - |IL(H)|               # divergence loss, largely cancelled by the hedge
            - hedgeCost(H)          # perp taker fees + re-hedge slippage
            - gas(H)
```

A well-run delta-neutral CLMM book targets `LP_fees + funding > hedgeCost + residual`. Report all
five legs so the user sees whether the position is a real carry trade or a fee mirage. **Funding sign
is load-bearing**: a persistently negative funding (you pay to short) can erase LP fees — surface it.

## 5. Output contract

```
{ deltaX, hedgeVenue, hedgeMarketIndex, hedgeSize, hedgeDirection: "SHORT",
  rehedgeBand, deltaDriftPct, fundingRateAnnual,
  projectedNetCarry: { lpFees, funding, il, hedgeCost, gas, net },
  recommendation }
```
`recommendation`: `OPEN_HEDGE` | `REHEDGE` (delta drifted) | `HOLD` | `UNWIND` (carry turned negative).

> Cross-references your delta-neutral farming work: same long-LP / short-perp structure as an
> Ethereal-style farmer, applied to the CLMM leg instead of a vault.
