## Summary

<!-- 1-3 sentences. WHY, not WHAT — the diff already shows the what. -->

## Scope

<!-- Tick the layers this PR touches. -->

- [ ] Contracts (`contracts/`)
- [ ] Quoter (`services/quoter/`)
- [ ] SDK (`packages/sdk-ts/`)
- [ ] Shared types (`packages/shared-types/`)
- [ ] Frontend (`apps/web/`)
- [ ] CI / tooling

## EIP-712 schema

- [ ] No schema change.
- [ ] Schema changed — updated **all three** of: Solidity (`PronadEIP712.sol`), Rust (`signer/eip712.rs`), TS (`shared-types/src/index.ts`).

## Test plan

<!-- How did you verify this? Include commands, expected outputs. -->

- [ ] `forge test` passes
- [ ] `cargo test --lib` passes
- [ ] `bun run typecheck` passes for changed packages
- [ ] Manual smoke test described below (if UI / wallet / settle flow touched)

## Risk

<!-- Anything reviewers should look at extra carefully? -->

- [ ] Touches signature verification or settlement
- [ ] Touches signing key handling
- [ ] Touches owner / governance functions
- [ ] None of the above

## Screenshots / videos

<!-- For UI changes, include before/after. -->
