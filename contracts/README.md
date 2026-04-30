# pronad/contracts

Foundry project. Solidity 0.8.28, evm version cancun, optimizer 1M runs.

## Build & test

```bash
forge build
forge test
forge test --fuzz-runs 1024  # heavier fuzz pass
forge coverage
```

## Layout

```
src/
├── PronadEIP712.sol            # typed-data domain + struct hash
├── PronadSettlement.sol        # entry point: verifies signed quote, atomically settles
├── VenueRegistry.sol           # (base, quote) → venues, owner-gated
├── interfaces/
│   └── ILiquidityVenue.sol     # signer(), settlement(), pull(recipient, token, amount)
└── venues/
    └── ExternalAccountVenue.sol  # allowance-backed, capital-efficient (Hashflow-style)
```

`PoolVenue` (4626-shaped, mode A) and `OracleVenue` (DODO/Lifinity-style PMM, mode C) are
deferred to v2. The `ILiquidityVenue` interface is the seam that lets them slot in without
touching settlement.

## Deploy (Monad testnet)

```bash
export PRONAD_OWNER=0x...                # multisig in prod, EOA fine in dev
export PRONAD_MM_SIGNER=0x...            # EOA whose signature authorizes RFQ quotes
export PRONAD_MM_EXT_ACCOUNT=0x...       # EOA holding quote-token inventory
export DEPLOYER_PRIVATE_KEY=0x...

forge script script/Deploy.s.sol \
    --rpc-url $MONAD_TESTNET_RPC \
    --private-key $DEPLOYER_PRIVATE_KEY \
    --broadcast
```

Record addresses in `deployments/monad-testnet.json` after a successful run.

## EIP-712 schema (must match the Rust quoter exactly)

```
domain:
  name:              "Pronad"
  version:           "1"
  chainId:           <network>
  verifyingContract: PronadSettlement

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

Drift between this and `services/quoter/src/signer/eip712.rs` is the most common cause
of "valid signatures that don't verify" — keep them in lockstep, ideally codegen'd from
`packages/shared-types`.
