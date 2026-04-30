// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {EIP712} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";

/// @title PronadEIP712
/// @notice Typed-data hashing for ProNad RFQ quotes.
///
/// EIP-712 (over EIP-191 / abi.encodePacked) is deliberate:
///   - Wallets render typed data as labelled fields, so signers can audit what they sign.
///   - Field reordering / type changes break the type hash, surfacing schema drift loudly.
///   - The domain separator binds signatures to (chainId, verifyingContract), preventing
///     cross-chain and cross-deployment replay even if the signer reuses keys.
abstract contract PronadEIP712 is EIP712 {
    /// @dev keccak256 of the canonical RFQQuote type string.
    /// MUST match the off-chain signer's type exactly (Rust quoter's `RFQQuote` definition).
    bytes32 public constant RFQ_QUOTE_TYPEHASH = keccak256(
        "RFQQuote(address venue,address externalAccount,address trader,address baseToken,address quoteToken,uint256 baseAmount,uint256 quoteAmount,uint256 nonce,uint256 expiry)"
    );

    struct RFQQuote {
        address venue;
        address externalAccount;
        address trader;
        address baseToken;
        address quoteToken;
        uint256 baseAmount;
        uint256 quoteAmount;
        uint256 nonce;
        uint256 expiry;
    }

    constructor() EIP712("Pronad", "1") {}

    /// @notice Compute the EIP-712 digest for an RFQ quote.
    /// @dev Returned value is what the off-chain signer signs; what `ECDSA.recover` consumes here.
    function hashQuote(RFQQuote calldata quote) public view returns (bytes32) {
        return _hashTypedDataV4(_structHash(quote));
    }

    function _structHash(RFQQuote calldata quote) internal pure returns (bytes32) {
        return keccak256(
            abi.encode(
                RFQ_QUOTE_TYPEHASH,
                quote.venue,
                quote.externalAccount,
                quote.trader,
                quote.baseToken,
                quote.quoteToken,
                quote.baseAmount,
                quote.quoteAmount,
                quote.nonce,
                quote.expiry
            )
        );
    }

    /// @notice Expose the domain separator for off-chain integration tests.
    function domainSeparator() external view returns (bytes32) {
        return _domainSeparatorV4();
    }
}
