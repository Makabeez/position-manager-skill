# Rebalance Expected-Value Gate

Rebalancing is not free and tools that suggest it on every range exit cause churn that destroys
returns. This module fires a rebalance suggestion **only when it pays for itself**.

## The cost of rebalancing
```
cost = gas
     + swapCost          # slippage + fees to re-balance token ratio for the new range
     + crystallizedIL    # closing the position realizes current IL (from impermanent-loss.md)
```

## The benefit
An out-of-range position earns **zero** fees. A re-centered range earns the pool's fee rate on
active liquidity for as long as it stays in range. Estimate that horizon from the **inverse** of the
exit-probability model in `range-monitoring.md`:
```
expectedActiveHours = horizon where exitProbability(newRange, H) ~= 0.5
feeBenefit          = poolFeeRate * positionNotional * expectedActiveHours/24 * dailyVolumeShare
expectedNewIL       = E[ il over expectedActiveHours ]   # from sigma + new band width
```

## The gate
```
rebalance IF  feeBenefit - expectedNewIL  >  cost  AND  cooldownElapsed
```
Add **hysteresis** so you don't thrash at the boundary:
- `minTimeBetweenRebalances` (default 6h)
- only suggest if price is decisively out (beyond `bufferPct`), not grazing the edge
- prefer **widening** the range over re-centering when vol just spiked (cheaper, fewer future rebalances)

## Range-width choice for the new position
Tie new band width to `sigma`: target an `exitProbability ≈ targetExitProb` (default 0.3) over the
user's holding horizon. Tight band = more fees per dollar but more rebalances; wide band = fewer
rebalances, lower capital efficiency. Surface the trade-off, don't pick silently.

## Output contract
```
{ shouldRebalance, cost: {gas, swapCost, crystallizedIL},
  benefit: {feeBenefit, expectedNewIL, expectedActiveHours},
  suggestedRange: {priceLower, priceUpper}, reason }
```
