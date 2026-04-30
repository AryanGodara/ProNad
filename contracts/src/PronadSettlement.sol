// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {Ownable2Step, Ownable} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {SafeTransferLib} from "solady/utils/SafeTransferLib.sol";

import {PronadEIP712} from "./PronadEIP712.sol";
import {ILiquidityVenue} from "./interfaces/ILiquidityVenue.sol";

/// @title PronadSettlement
/// @notice Verifies EIP-712 signed quotes from off-chain market makers and atomically settles
///         the swap by pulling the trader's base token in and the venue's quote token out.
///
/// Threat model (v1):
///   - Replay: each (signer, nonce) consumed at most once. Signer is the venue's authorized
///     signing key; nonces are arbitrary but quoter SHOULD use monotonic IDs for sanity.
///   - Stale fills: every quote has an `expiry`; settlement reverts after it.
///   - Cross-chain replay: prevented by the EIP-712 domain separator binding (chainId, this).
///   - Front-run / griefing: anyone can submit a signed quote, but the only side effect is
///     consuming the (signer,nonce) pair and moving funds the trader pre-approved. The trader
///     gets exactly what they would have gotten.
///   - Reentrancy: the venue is external code, hence ReentrancyGuardTransient on settleRFQ.
///   - Kill switch: owner can pause; live quotes will revert until unpaused.
///
/// Out-of-scope (v2): permit-based base-token approval, batch settlement, partial fills,
/// signature aggregation, multi-hop venue routing.
contract PronadSettlement is PronadEIP712, ReentrancyGuardTransient, Pausable, Ownable2Step {
    using SafeTransferLib for address;

    /// @dev signer => nonce => used. Per-signer space lets multiple venues share a nonce
    ///      domain without colliding when an MM uses one signing key across venues.
    mapping(address signer => mapping(uint256 nonce => bool used)) public nonceUsed;

    error QuoteExpired(uint256 expiry, uint256 currentTime);
    error NonceAlreadyUsed(address signer, uint256 nonce);
    error InvalidSignature();
    error VenueSignerMismatch(address venueSigner, address recovered);
    error ZeroAmount();
    error InvalidVenue();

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

    constructor(address _owner) Ownable(_owner) PronadEIP712() {}

    /// @notice Settle an RFQ quote. Anyone may call; the trader is identified by `quote.trader`.
    /// @dev Trader MUST have approved this contract for `quote.baseAmount` of `quote.baseToken`.
    function settleRFQ(RFQQuote calldata quote, bytes calldata signature)
        external
        nonReentrant
        whenNotPaused
    {
        if (block.timestamp > quote.expiry) {
            revert QuoteExpired(quote.expiry, block.timestamp);
        }
        if (quote.baseAmount == 0 || quote.quoteAmount == 0) revert ZeroAmount();
        if (quote.venue == address(0)) revert InvalidVenue();

        bytes32 digest = hashQuote(quote);
        (address recovered, ECDSA.RecoverError err,) = ECDSA.tryRecover(digest, signature);
        if (err != ECDSA.RecoverError.NoError || recovered == address(0)) revert InvalidSignature();

        address venueSigner = ILiquidityVenue(quote.venue).signer();
        if (recovered != venueSigner) revert VenueSignerMismatch(venueSigner, recovered);

        if (nonceUsed[recovered][quote.nonce]) {
            revert NonceAlreadyUsed(recovered, quote.nonce);
        }
        nonceUsed[recovered][quote.nonce] = true;

        // Pull baseToken from trader -> venue.externalAccount equivalent. We send it to the
        // venue contract; venues that need it forwarded elsewhere can sweep on their own logic.
        // For ExternalAccountVenue this means base inventory accumulates in the venue contract,
        // which the owner can sweep back to the externalAccount as part of their treasury job.
        quote.baseToken.safeTransferFrom(quote.trader, quote.venue, quote.baseAmount);

        // Pull quoteToken from venue -> trader.
        ILiquidityVenue(quote.venue).pull(quote.trader, quote.quoteToken, quote.quoteAmount);

        emit Settled(
            quote.venue,
            recovered,
            quote.trader,
            quote.baseToken,
            quote.quoteToken,
            quote.baseAmount,
            quote.quoteAmount,
            quote.nonce
        );
    }

    /// @notice Owner can preemptively burn a (signer, nonce) pair, e.g. after a key rotation.
    function invalidateNonce(address signer, uint256 nonce) external onlyOwner {
        nonceUsed[signer][nonce] = true;
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }
}
