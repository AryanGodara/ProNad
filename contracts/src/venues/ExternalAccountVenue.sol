// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Ownable2Step, Ownable} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {SafeTransferLib} from "solady/utils/SafeTransferLib.sol";
import {ILiquidityVenue} from "../interfaces/ILiquidityVenue.sol";

/// @title ExternalAccountVenue
/// @notice Inventory-backed by an MM's own EOA (or smart account). Most capital-efficient mode:
///         the same backing account can collateralize multiple (baseToken, quoteToken) venues.
///
/// Setup:
///   1. MM deploys ExternalAccountVenue(settlement, signer, externalAccount).
///   2. From `externalAccount`, MM calls `IERC20(quoteToken).approve(venue, type(uint256).max)`.
///   3. MM registers the venue against the desired pairs in VenueRegistry.
///
/// Risk surface:
///   - If `externalAccount` is compromised, every venue it backs drains. Use a dedicated
///     hot wallet with per-day funding; cold custody refills it.
///   - If `signer` is compromised, every quote it signs is honored until rotated.
///   - Owner key rotates `signer` and `externalAccount` via Ownable2Step; transfer ownership
///     to a multisig before mainnet.
contract ExternalAccountVenue is ILiquidityVenue, Ownable2Step {
    using SafeTransferLib for address;

    /// @inheritdoc ILiquidityVenue
    address public override settlement;

    /// @inheritdoc ILiquidityVenue
    address public override signer;

    /// @notice EOA holding the quote-token inventory. MUST grant ERC-20 allowance to this contract.
    address public externalAccount;

    error NotSettlement();
    error ZeroAddress();

    event SignerUpdated(address indexed previous, address indexed next);
    event ExternalAccountUpdated(address indexed previous, address indexed next);
    event SettlementUpdated(address indexed previous, address indexed next);

    constructor(
        address _settlement,
        address _signer,
        address _externalAccount,
        address _owner
    ) Ownable(_owner) {
        if (_settlement == address(0) || _signer == address(0) || _externalAccount == address(0)) {
            revert ZeroAddress();
        }
        settlement = _settlement;
        signer = _signer;
        externalAccount = _externalAccount;
    }

    /// @inheritdoc ILiquidityVenue
    function pull(address recipient, address token, uint256 amount) external override {
        if (msg.sender != settlement) revert NotSettlement();
        // SafeTransferLib's safeTransferFrom reverts on missing return data, so it works
        // for both standards-compliant ERC-20s and the USDT-shaped non-returning ones.
        token.safeTransferFrom(externalAccount, recipient, amount);
    }

    function setSigner(address next) external onlyOwner {
        if (next == address(0)) revert ZeroAddress();
        emit SignerUpdated(signer, next);
        signer = next;
    }

    function setExternalAccount(address next) external onlyOwner {
        if (next == address(0)) revert ZeroAddress();
        emit ExternalAccountUpdated(externalAccount, next);
        externalAccount = next;
    }

    function setSettlement(address next) external onlyOwner {
        if (next == address(0)) revert ZeroAddress();
        emit SettlementUpdated(settlement, next);
        settlement = next;
    }
}
