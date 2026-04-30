# Contributing

Thanks for considering a contribution. ProNad is a small team; PRs are reviewed promptly, but please be patient — we'd rather merge slow than ship broken settlement logic.

## Ground rules

1. **Open an issue first** for anything bigger than a typo or a clear bug fix. We'd hate for you to spend a weekend on a feature we won't merge for scope reasons.
2. **All checks must pass.** CI runs `forge test` (with fuzz), `cargo test`, and `bun run typecheck && bun run lint && bun run build` for the frontend.
3. **No merge commits in PRs.** Rebase on `main` before review.
4. **Conventional commits.** `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:` prefixes. Body explains *why*, not *what*.

## Local setup

```bash
bun install
cd contracts && forge install && forge test
cd ../services/quoter && cargo test --lib
cd ../../apps/web && bun run typecheck
```

## What to work on

- **Smart contracts**: see `contracts/src/` and the deferred items at the bottom of `contracts/README.md` (PoolVenue, OracleVenue, batch settlement, permit flow).
- **Quoter**: WS maker channel, Pyth Hermes integration, Postgres-backed nonce dispenser. See `services/quoter/src/api/ws.rs` and `services/quoter/src/db/`.
- **SDK**: gas-estimation helpers, multi-chain configuration, deeper viem integration.
- **Frontend**: design polish on `/`, MDX-based `/docs`, real backend wiring on `/contact`, the `/admin` route for MMs to deposit + register venues.

## Before opening a PR

- [ ] Tests added for new logic (fuzz where applicable for contracts; integration where applicable for the quoter).
- [ ] EIP-712 schema unchanged, OR changed in **all three places** (Solidity, Rust, TS) in the same PR.
- [ ] No new direct dependencies on `ethers.js` (we use viem + wagmi) or `ethers-rs` (we use alloy).
- [ ] No Hardhat configs.
- [ ] If you touched contracts: ran `forge fmt` and `forge build` clean.
- [ ] If you touched the quoter: ran `cargo fmt` and `cargo clippy --all-targets`.
- [ ] If you touched TS: ran `bun run typecheck` and `bun run lint`.

## Security

If your change touches signature verification, replay protection, signing key handling, or settlement flow, please flag it explicitly in the PR description. We may ask a second reviewer to sign off before merging.

For vulnerability reports, see [SECURITY.md](SECURITY.md) — do not open public issues for security findings.
