# Impermanent Loss vs Fee Accrual (Real Net P&L)

The question that matters is not "what is IL in the abstract" but **"is this position net-positive
right now — are fees covering divergence loss, or am I quietly losing money?"**

## 1. CLMM position value

For liquidity `L` over `[pa, pb]` at price `p` (in range):
```
x(p) = L * (1/sqrt(p) - 1/sqrt(pb))
y(p) = L * (sqrt(p) - sqrt(pa))
value(p) = x(p) * p + y(p)          # denominated in token Y
```

## 2. IL vs HODL

Take the position's initial composition at entry price `p0` (amounts `x0, y0`). HODL value at the
current price is `x0 * p + y0`. Impermanent loss is the shortfall of the LP value vs simply holding:
```
hodl(p)  = x0 * p + y0
il(p)    = value(p) / hodl(p) - 1     # <= 0
```
For a full-range CP position this reduces to the familiar `2*sqrt(r)/(1+r) - 1` with `r = p/p0`;
concentrated ranges **amplify** it, and once price leaves `[pa, pb]` the position is 100% one asset
and IL stops changing (you're fully converted).

## 3. The decomposition that drives decisions

```
feeValue   = feesX * p + feesY                  # uncollected + collected fees, in Y
ilValue    = hodl(p) * il(p)                     # negative, in Y
netPnl     = feeValue + ilValue                  # vs HODL
feeCoverage = feeValue / max(abs(ilValue), eps)  # > 1 => fees beat divergence
```

Report `feeCoverage` prominently. `feeCoverage < 1` and falling, with high `exitProbability`
(from `range-monitoring.md`), is the classic "looks fine, actually bleeding" position.

## 4. Output contract
```
{ value, hodl, ilPct, feeValue, ilValue, netPnl, feeCoverage, recommendation }
```
`recommendation`: `HEALTHY` (coverage > 1), `MARGINAL` (~1), `BLEEDING` (< 1) →
hand to `rebalancing.md` and/or `delta-neutral-hedge.md`.
