// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title ILiquidityVenue
/// @notice Common interface for any source of inventory the settlement contract can pull from.
///
/// Two reference implementations:
///   - ExternalAccountVenue: pulls via ERC-20 allowance from a backing EOA (Hashflow-style).
///   - PoolVenue (v2): holds inventory directly and transfers from itself (DODO-style).
///
/// Settlement sees only this interface, so adding new venue types (oracle-AMM, on-chain PMM,
/// cross-venue routing) does not require changes to PronadSettlement.
interface ILiquidityVenue {
    /// @notice EOA whose ECDSA signature authorizes quotes drawing on this venue.
    /// @dev MUST be a single EOA; multisig signers are not supported in v1.
    function signer() external view returns (address);

    /// @notice Settlement contract permitted to call `pull`. Other callers MUST revert.
    function settlement() external view returns (address);

    /// @notice Move `amount` of `token` to `recipient`.
    /// @dev Only callable by settlement(). Implementations decide where the funds come from.
    function pull(address recipient, address token, uint256 amount) external;
}
