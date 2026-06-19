# Range Monitoring & Exit Probability

Most position tools answer a binary: *"are you in range right now?"* That is necessary but useless
for decisions — by the time you're out, you've already stopped earning. This module answers the
useful question: **"what is the probability this position exits its range within the next H hours,
and what is the expected time-in-range?"**

## 1. In-range check (baseline)

A CLMM position earns fees only while `priceLower ≤ priceCurrent ≤ priceUpper`. Normalize every
venue to that band (see `clmm-positions.md`; DLMM: active bin inside [binLower, binUpper]).

```
inRange      = priceLower <= priceCurrent && priceCurrent <= priceUpper
distLowerPct = (priceCurrent - priceLower) / priceCurrent
distUpperPct = (priceUpper - priceCurrent) / priceCurrent
```

Alert when `min(distLowerPct, distUpperPct) < bufferPct` (default 0.5%). But don't stop here.

## 2. Range-exit probability over a horizon (the differentiator)

Model log-price `L = ln(p)` as a diffusion. Over short horizons, drift is negligible vs vol, so
treat `L` as Brownian motion with per-unit-time volatility `σ` (annualized log-vol of the pair).
The position survives (stays in range) iff `L` does not exit the band `[ln(priceLower), ln(priceUpper)]`
before time `H`. This is the **first-exit time of Brownian motion from an interval** — a solved problem.

Let:
```
a   = ln(priceLower)
b   = ln(priceUpper)
x0  = ln(priceCurrent)
u   = (x0 - a) / (b - a)        # normalized position in band, in (0,1)
tau = (sigma^2 * H) / (b - a)^2 # dimensionless time (H in same units as sigma)
```

Survival probability (absorbing boundaries, Dirichlet — standard series solution):
```
S(H) = sum over k = 0,1,2,...  of
       (4 / ((2k+1) * pi)) * sin((2k+1) * pi * u) * exp( -((2k+1)^2 * pi^2 * tau) / 2 )
```

Then:
```
P(exit before H) = 1 - S(H)
```

The series converges fast — 6–8 terms is exact to 1e-6 for typical `tau`. Reference implementation:

```ts
export function exitProbability(
  priceLower: number, priceUpper: number, priceCurrent: number,
  sigmaAnnual: number, horizonHours: number, terms = 8,
): number {
  const a = Math.log(priceLower), b = Math.log(priceUpper), x0 = Math.log(priceCurrent);
  if (x0 <= a || x0 >= b) return 1;                 // already out
  const u = (x0 - a) / (b - a);
  const H = horizonHours / (24 * 365);              // years, to match annualized sigma
  const tau = (sigmaAnnual ** 2 * H) / (b - a) ** 2;
  let S = 0;
  for (let k = 0; k < terms; k++) {
    const m = 2 * k + 1;
    S += (4 / (m * Math.PI)) * Math.sin(m * Math.PI * u) * Math.exp(-((m * m * Math.PI ** 2 * tau) / 2));
  }
  return Math.min(1, Math.max(0, 1 - S));
}
```

### Estimating `sigma`
- Pull recent candles (Helius / Birdeye / pool oracle), compute log-returns, annualize the stdev.
- Cache per pair; refresh on monitor tick. Document the lookback window used (default 7d hourly).

### Expected time-in-range
For a quick scalar, approximate `E[time-in-range] ≈ H * S(H) + (mean first-exit time | exit) * P(exit)`.
For ranking positions, `P(exit before H)` alone is sufficient and cheaper.

## 3. OU upgrade for mean-reverting pairs

For correlated / range-bound pairs (LST–SOL, stable–stable, basket pairs), pure BM **overstates**
exit risk because the spread mean-reverts. Swap the BM kernel for an **Ornstein–Uhlenbeck** process
`dL = theta*(mu - L)dt + sigma dW` and use the OU first-passage approximation. Fit `theta` (mean-reversion
speed) and `mu` from the same return series (AR(1): `theta = -ln(rho)/dt`). High `theta` ⇒ much lower
exit probability for a given band — this is what lets a tight, capital-efficient range be *defensibly*
safe on a mean-reverting pair. Expose both models; default to BM, switch to OU when the pair's
AR(1) coefficient is significantly < 1.

## 4. Output contract

```
{ inRange, distLowerPct, distUpperPct, sigmaAnnual, horizonHours,
  exitProbability, model: "BM" | "OU", recommendation }
```
`recommendation` is one of: `HOLD` (low exit prob, fees accruing), `WATCH` (exit prob rising),
`REBALANCE_CANDIDATE` (hand off to `rebalancing.md` for the EV gate).
