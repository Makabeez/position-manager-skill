# Resources — CLMM Position Manager (2026 stack)

## SDKs
| Protocol        | Package                                   | Notes                                            |
| --------------- | ----------------------------------------- | ------------------------------------------------ |
| Orca Whirlpools | `@orca-so/whirlpools` v8                  | high-level, `@solana/kit` / web3.js v2           |
| Orca core math  | `@orca-so/whirlpools-core` v3             | Wasm: position status, price/tick, quotes, IL    |
| Orca client     | `@orca-so/whirlpools-client` v6           | low-level Codama client (Kit)                    |
| Orca legacy     | `@orca-so/whirlpools-sdk` v0.20           | web3.js v1 only                                  |
| Raydium CLMM    | `@raydium-io/raydium-sdk-v2`              | CLMM under the v2 clmm module                    |
| Meteora DLMM    | `@meteora-ag/dlmm` v1.9.x                 | bin-based; `DLMM.create()`, `getActiveBin()`     |
| Drift (hedge)   | `@drift-labs/sdk` (protocol-v2)           | perp short for delta-neutral; BN precision       |
| Drift (Python)  | `driftpy`                                 | parity bindings                                  |

## Data
- Price/candle history for `sigma`: Helius (kit MCP), Birdeye, pool oracle TWAP.
- Pool metadata: Orca / Raydium / Meteora public APIs (pair lists).

## Math references
- First-exit (first-passage) time of Brownian motion from an interval — Dirichlet series solution.
- Ornstein–Uhlenbeck first-passage approximation for mean-reverting pairs.
- CLMM position value: Uniswap v3 whitepaper §6 (liquidity ↔ amounts), applies to all tick-range CLMMs.

## Within solana-ai-kit
- DeFi protocol calls / swaps: defer to `ext/sendai`.
- On-chain reads / RPC: Helius MCP (already wired in the kit).
- Security review of any tx this skill helps build: `ext/trailofbits`, `/audit-solana`.
