# Live Demo — `diagnose.mjs`

Zero-dependency, zero-wallet demonstration of the skill's math layer on **real live market data**
(price + realized volatility, keyless: Coinbase -> Kraken -> CoinGecko with fallback). No SDK, no
signing — it shows what the skill *computes*.

```bash
node examples/diagnose.mjs                       # default in-range example (SOL/USD)
node examples/diagnose.mjs SOL 2 62 10000 28     # ±2% band opened at $62 (out-of-range catch)
#                          sym band entry usd fees
```

Requires Node 18+ (built-in `fetch`). Nothing to install.

The insight the whole skill is built on: **a position can be in range and still bleed.** Below, a ±5%
SOL position sits comfortably in range, yet IL outruns fee accrual — the `feeCoverage < 1` flag a
simple "in range?" check misses.

![demo](../.github/assets/demo.png)

Range-exit probability uses the first-passage series from
[`skill/range-monitoring.md`](../skill/range-monitoring.md); IL / fee-coverage from
[`skill/impermanent-loss.md`](../skill/impermanent-loss.md). Same math the agent applies to a real
on-chain position via the venue SDKs.
