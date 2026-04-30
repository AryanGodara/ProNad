# pronad-quoter

Rust HTTP/WS service that prices RFQ requests, signs them via EIP-712, and returns a
SignedQuote that aggregators can submit to `PronadSettlement`.

## Stack

- **axum 0.8** — HTTP/WS
- **alloy 0.8** — EVM types, EIP-712 signing, RPC client (NOT ethers-rs; that's deprecated)
- **tokio** — async runtime
- **dashmap / parking_lot** — in-process state
- **tracing** — structured JSON logs

## Run locally

```bash
cargo run
# in another terminal
curl -s http://localhost:8080/health
```

POST a quote (the stub oracle is preloaded with WETH/USDC at $2000):

```bash
curl -s http://localhost:8080/v1/rfq \
  -H 'content-type: application/json' \
  -d '{
    "baseToken":"0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
    "quoteToken":"0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    "trader":"0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "chainId":10143,
    "baseAmount":"1000000000000000000"
  }' | jq .
```

## Layout

```
src/
├── main.rs           # entry point, graceful shutdown
├── lib.rs            # re-exports for integration tests
├── types.rs          # RfqQuote / RfqRequest / SignedQuote (mirrors packages/shared-types)
├── config.rs         # env loader
├── error.rs          # axum-compatible Error
├── api/
│   ├── http.rs       # /health, /v1/rfq, /v1/levels
│   └── ws.rs         # /v1/maker, /v1/taker (placeholders, v2)
├── signer/
│   └── eip712.rs     # alloy sol! struct, domain, signing
├── oracle/
│   ├── traits.rs     # PriceFeed trait
│   └── pyth.rs       # StubOracle (default), Pyth Hermes wiring lands here in v2
├── quoter/
│   ├── pricer.rs     # mid → bid/ask via integer math, no f64 on the hot path
│   ├── inventory.rs  # per-venue token balances, applied on observed fills
│   └── risk.rs       # caps, kill switch
├── chain/
│   └── monad.rs      # alloy sol! contract bindings (PronadSettlement, IERC20)
└── db/
    └── mod.rs        # in-memory NonceDispenser (Postgres-backed in v2)
```

## EIP-712 domain — must match the contract

| field | value |
|---|---|
| name | `Pronad` |
| version | `1` |
| chainId | network |
| verifyingContract | `PronadSettlement` deployment |

Struct: see `signer/eip712.rs` (alloy `sol!` macro). Drift between this and
`contracts/src/PronadEIP712.sol` causes "valid signatures that don't verify" — the
end-to-end test in `tests/` is the canary that catches it.

## Test

```bash
cargo test
cargo test --release    # the integration test exercises anvil + alloy + signing
```
