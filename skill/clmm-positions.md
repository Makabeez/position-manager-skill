# Reading CLMM Positions (Unified Model)

Goal: turn any Orca / Raydium / Meteora position into one normalized struct so every downstream
formula is written once.

```ts
interface NormalizedPosition {
  venue: "orca" | "raydium" | "meteora";
  poolAddress: string;
  positionAddress: string;
  priceLower: number;     // human price (token Y per token X)
  priceUpper: number;
  priceCurrent: number;
  liquidityL: bigint;     // CLMM L; for DLMM, derived from bin liquidity
  amountX: number;        // current token X in position
  amountY: number;
  feesX: number;          // uncollected fees
  feesY: number;
  decimalsX: number;
  decimalsY: number;
}
```

## Orca Whirlpools (`@orca-so/whirlpools` v8, `-core` v3)
Tick-range CLMM on `@solana/kit` (web3.js v2). Fetch the position + whirlpool accounts via
`@orca-so/whirlpools-client`; convert ticks to prices and compute amounts with the Wasm math in
`@orca-so/whirlpools-core` (use its position/price/quote helpers — do not re-derive sqrt-price math
by hand). Legacy `@orca-so/whirlpools-sdk` v0.20 only if the host project is still on web3.js v1.

```ts
import { fetchPosition, fetchWhirlpool } from "@orca-so/whirlpools-client";
// tickToPrice / position amounts via @orca-so/whirlpools-core helpers
```

## Raydium CLMM (`@raydium-io/raydium-sdk-v2`)
Tick-range CLMM. Load the pool + personal position; map tickLower/tickUpper → price band; read
liquidity and pending fees. (Pin the exact entrypoints from raydium-sdk-v2 when implementing —
the v2 SDK namespaces CLMM under its clmm module.)

## Meteora DLMM (`@meteora-ag/dlmm` v1.9.x)
Discrete **bins**, not ticks. `DLMM.create(connection, poolPk)` then read the active bin and the
user's position bins. Map the bin band to a price band:

```ts
import DLMM from "@meteora-ag/dlmm";
const pool = await DLMM.create(connection, poolPk);
const active = await pool.getActiveBin();
const priceCurrent = Number(pool.fromPricePerLamport(Number(active.price)));
// position spans [binLower, binUpper] -> priceLower/priceUpper via bin price mapping
```
Bin discretization means "in range" = active bin within the position's bin span. Treat the bin band
edges as `priceLower`/`priceUpper` for all downstream math.

## Normalization rule
After fetching, **always** populate `NormalizedPosition` before calling any other module. Downstream
math assumes a continuous price band; the DLMM→band mapping is what makes that valid across venues.
