# ProNad

> **Proactive market-maker liquidity for Monad.** RFQ API + EIP-712 signed quotes + atomic on-chain settlement. The model that worked on Solana (SolFi, Lifinity, Obric), built natively for the EVM that's finally fast enough.

[![CI](https://github.com/USER/ProNad/actions/workflows/ci.yml/badge.svg)](https://github.com/USER/ProNad/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## What is it

ProNad sits **underneath** aggregators (CoW Swap, 1inch, KyberSwap, Monad-native DEXes) and intent solvers. They call our quoter, get back an EIP-712 signed quote, and submit it on-chain. The settlement contract verifies the signature and atomically swaps tokens against pool inventory or an external market-maker account — no slippage, no MEV, single-block finality.

It's the EVM analog to what proprietary AMMs do on Solana, finally possible because Monad gives us 10k TPS, sub-second blocks, and full EVM equivalence.

```
┌──────────────────┐   POST /v1/rfq    ┌──────────────────┐  signed quote  ┌──────────────────┐
│  Aggregator /    │ ───────────────▶  │  ProNad quoter   │ ─────────────▶ │     Trader       │
│  intent solver   │ ◀──────────────── │   (Rust+axum)    │                │   wallet (EOA)   │
└──────────────────┘    SignedQuote    └──────────────────┘                └────────┬─────────┘
                                                ▲                                   │
                                                │ price feed                        │ settleRFQ(quote, sig)
                                                │                                   ▼
                                       ┌──────────────────┐                ┌──────────────────┐
                                       │  Pyth / oracles  │                │ PronadSettlement │
                                       └──────────────────┘                │   (Solidity)     │
                                                                           └────────┬─────────┘
                                                                                    │ venue.pull()
                                                                                    ▼
                                                                           ┌──────────────────┐
                                                                           │ ILiquidityVenue  │
                                                                           │  ─ External      │
                                                                           │  ─ Pool (v2)     │
                                                                           │  ─ Oracle (v2)   │
                                                                           └──────────────────┘
```

---

## Repo layout

```
pronad/
├── apps/
│   └── web/              # Next.js 16 frontend — landing, /api explorer, /docs, /contact
├── services/
│   └── quoter/           # Rust HTTP/WS service — axum + alloy + Pyth (stub) + EIP-712 signer
├── contracts/            # Foundry — PronadSettlement, VenueRegistry, ExternalAccountVenue
├── packages/
│   ├── sdk-ts/           # @pronad/sdk — viem-based integrator client
│   └── shared-types/     # @pronad/shared-types — zod schemas, EIP-712 type record
├── .github/workflows/    # CI: forge test, cargo test, bun typecheck/build
├── turbo.json
├── package.json          # bun workspaces root
└── bunfig.toml
```

Each pillar has its own README with deeper docs:

- [`contracts/README.md`](contracts/README.md) — Solidity contracts, deploy script, EIP-712 schema
- [`services/quoter/README.md`](services/quoter/README.md) — Rust quoter, modules, run instructions
- `packages/sdk-ts/` — TS SDK API surface

---

## Quick start

You need: **bun ≥ 1.3**, **rust ≥ 1.85** (for the quoter), **foundry** (for contracts).

```bash
# 1. install workspace deps
bun install

# 2. contracts
cd contracts && forge build && forge test
# 24 tests passing, including 256 fuzz runs on signature verification + nonce uniqueness

# 3. quoter
cd ../services/quoter && cargo test --lib
# 3 unit tests passing — pricer math, EIP-712 sign+recover, typehash stability

# 4. frontend
cd ../../apps/web && bun run dev
# http://localhost:3000
```

### One-shot dev (planned)

`bun run dev` from the repo root will eventually bring up: anvil → forge script Deploy → cargo run quoter → next dev. Today it just runs `next dev`. Wire `concurrently` or a `Procfile.dev` when adding the dev orchestration script.

---

## Tech stack — exact, no substitutions

| Layer | Choice | Why |
|---|---|---|
| Contracts | **Solidity 0.8.28 + Foundry** (forge / cast / anvil) | No Hardhat. solady for gas, OpenZeppelin v5 for audited primitives. |
| Backend | **Rust 1.85** + **axum 0.8** + **alloy 0.8** | NOT ethers-rs (deprecated); alloy is the modern successor by the same team. |
| Frontend | **Next.js 16** App Router, TS strict, Tailwind v4 | React 19 baseline, server components by default, client only at the leaves that need it. |
| Wallet | **Privy** + **wagmi 2** + **viem 2** | NOT ethers.js. Privy provides EIP-1193, wagmi sits on top, Monad as a custom chain. |
| Package manager | **Bun** | Workspaces; `bun install` and `bun run dev` everywhere. NOT npm/yarn/pnpm. |
| Monorepo | **Turborepo** | Cache + parallel task graph. |
| Oracle | **Pyth** (stub for v1, Hermes WS for v2) | Behind a `PriceFeed` trait; swappable. |

---

## EIP-712 schema — single source of truth

```
domain:
  name:              "Pronad"
  version:           "1"
  chainId:           <network>
  verifyingContract: PronadSettlement deployment

RFQQuote(
  address venue,
  address externalAccount,
  address trader,
  address baseToken,
  address quoteToken,
  uint256 baseAmount,
  uint256 quoteAmount,
  uint256 nonce,
  uint256 expiry
)
```

This struct lives in three places and **must stay in lockstep**:

- `contracts/src/PronadEIP712.sol` — Solidity typehash + `_hashTypedDataV4`
- `services/quoter/src/signer/eip712.rs` — alloy `sol!` macro, drives the signer
- `packages/shared-types/src/index.ts` — `RFQ_QUOTE_TYPES` for viem / wagmi verification

The integration test in `services/quoter/tests/` (deferred to v2) is the canary that catches schema drift across the stack.

---

## Liquidity modes

Three pluggable venue types behind one `ILiquidityVenue` interface.

| Mode | Status | Inventory | Pricing | Capital efficiency |
|---|---|---|---|---|
| **`ExternalAccountVenue`** | ✅ v1 | Off-chain (MM EOA + ERC-20 allowance) | MM book | Highest — same backing account collateralizes many pairs |
| **`PoolVenue`** (4626-shaped) | ⏳ v2 | On-chain | Curve + skew | Medium — needs LPs |
| **`OracleVenue`** (DODO/Lifinity-style) | ⏳ v2 | Vault-held | `f(oracle, σ, depth)` | Medium — capital-efficient for stablecoin / long-tail |

The math behind `OracleVenue` is sketched out (`P_margin = i × (1 - k + k × (B/B₀)²)`) but stays out of v1 until it's reviewed by someone who can argue with it.

---

## Status

| Pillar | Status |
|---|---|
| Solidity contracts (`PronadSettlement`, `VenueRegistry`, `ExternalAccountVenue`) | ✅ Compiles, 24 tests passing including fuzz |
| Deploy script | ✅ `forge script script/Deploy.s.sol` ready for Monad testnet |
| Rust quoter (`POST /v1/rfq`, `/v1/levels`, `/health`) | ✅ Boots, signs, listens on `:8080`, 3 unit tests passing |
| Shared types (`@pronad/shared-types`) | ✅ Zod-validated wire schemas |
| TS SDK (`@pronad/sdk`) | ✅ `requestQuote()` + `executeQuote()` via viem |
| Next.js frontend | ✅ Landing + `/api` explorer + `/docs` + `/contact`, Privy + wagmi wired for Monad |
| End-to-end smoke test (anvil → sign → settle) | ⏳ Planned — proves cross-stack EIP-712 hash equivalence |

---

## Deploying to Vercel

The frontend (`apps/web`) deploys to Vercel as a Bun + Turborepo monorepo app. See [Vercel deploy steps](#vercel-deploy-steps) below.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Short version: open a PR; CI runs forge, cargo, and bun checks.

For security issues, see [SECURITY.md](SECURITY.md) — please do not open public issues for vulnerabilities.

---

## Vercel deploy steps

The frontend is a standard Next.js 16 app inside a Bun + Turborepo monorepo. Vercel auto-detects Turbo and Bun, so the deploy is essentially: point at the right directory, set env vars, click deploy.

### 1. Push the repo to GitHub

```bash
# from the repo root
git add -A
git commit -m "Initial scaffold"
gh repo create pronad --public --source . --push
# or, manually: git remote add origin git@github.com:USER/pronad.git && git push -u origin main
```

### 2. Create the Vercel project

1. Go to <https://vercel.com/new> and import the GitHub repo.
2. **Framework Preset**: Vercel auto-detects **Next.js**. Leave it.
3. **Root Directory**: set to `apps/web` (this is the only manual override — Vercel by default would scan the repo root).
4. **Build & Output Settings**: leave on auto. Vercel will use:
   - Install command: `bun install` (run from repo root because Turborepo is detected)
   - Build command: `next build`
   - Output directory: `.next`
5. Click **Deploy**. The first build takes 1–3 minutes.

### 3. Set environment variables

Under **Project Settings → Environment Variables**, add:

| Variable | Scope | Value |
|---|---|---|
| `NEXT_PUBLIC_PRIVY_APP_ID` | Production, Preview, Development | Your Privy app ID from <https://dashboard.privy.io>. Without it, the wallet provider gracefully renders without Privy. |
| `NEXT_PUBLIC_QUOTER_URL` | Production | URL of the deployed Rust quoter (e.g. `https://quoter.pronad.xyz`). Defaults to `http://localhost:8080`. |
| `NEXT_PUBLIC_QUOTER_URL` | Preview, Development | `http://localhost:8080` is fine; the `/api` explorer will just fail until you have a quoter running. |
| `NEXT_PUBLIC_DEFAULT_CHAIN_ID` | All | `10143` (Monad testnet) or `143` (mainnet). |

Then trigger a redeploy (`Deployments → … → Redeploy`) so the new env vars are picked up.

### 4. Add a custom domain

1. **Project Settings → Domains** → add `pronad.xyz` (or whatever you registered).
2. Vercel walks you through DNS — typically a single `CNAME` to `cname.vercel-dns.com` or A records to Vercel's IPs.
3. SSL certificates issue automatically.

### 5. Verify

- `https://<your-domain>` loads the landing page.
- Browser DevTools console shows no hydration errors.
- The ticker animates, the hero canvas paints flow-field particles, the latency bars animate in on scroll.
- `/api`, `/docs`, `/contact` resolve with the right content.

### Notes on the monorepo

- The frontend imports from `@pronad/sdk` and `@pronad/shared-types` via `workspace:*`. Vercel's auto-detected Turborepo install handles this — but if you ever see "module not found" for those packages, double-check **Install Command** is `bun install` (run from repo root) and not `bun install` from inside `apps/web/`.
- If you want to deploy the **Rust quoter** to Vercel too, use Vercel Functions with the Rust runtime (`runtime: "vercel-rust"` in `vercel.json`). For a real production setup with WS support and persistent state, a dedicated host (Fly.io, Railway, AWS ECS) is a better fit — Vercel Functions are best for the HTTP `/v1/rfq` path only.

---

## License

MIT — see [LICENSE](LICENSE).
