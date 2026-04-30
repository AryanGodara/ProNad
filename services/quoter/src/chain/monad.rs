//! Monad chain wiring. v1 is read-only — the quoter does not submit transactions; aggregators
//! and traders do that with the SignedQuote we hand them. We DO want the alloy contract
//! bindings on hand for two things: (1) the integration test asserts settlement balances move,
//! (2) v2 will subscribe to Settled events to reconcile inventory.

use alloy::sol;

/// Generated bindings for our settlement + venue contracts. Re-exported so other
/// modules can call e.g. `contract_bindings::PronadSettlement::new(addr, provider)`.
pub mod contract_bindings {
    use super::sol;

    sol! {
        #[sol(rpc)]
        contract PronadSettlement {
            event Settled(
                address indexed venue,
                address indexed signer,
                address indexed trader,
                address baseToken,
                address quoteToken,
                uint256 baseAmount,
                uint256 quoteAmount,
                uint256 nonce
            );

            mapping(address signer => mapping(uint256 nonce => bool used)) public nonceUsed;

            function settleRFQ(
                (address,address,address,address,address,uint256,uint256,uint256,uint256) quote,
                bytes calldata signature
            ) external;

            function domainSeparator() external view returns (bytes32);
        }

        #[sol(rpc)]
        contract IERC20 {
            function balanceOf(address) external view returns (uint256);
            function approve(address, uint256) external returns (bool);
            function transfer(address, uint256) external returns (bool);
            function transferFrom(address, address, uint256) external returns (bool);
        }
    }
}
