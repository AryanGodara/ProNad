// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Ownable2Step, Ownable} from "@openzeppelin/contracts/access/Ownable2Step.sol";
import {ILiquidityVenue} from "./interfaces/ILiquidityVenue.sol";

/// @title VenueRegistry
/// @notice Maps (baseToken, quoteToken) pairs to one or more registered venues.
///
/// Settlement does NOT consult the registry on the hot path — it trusts the signed quote's
/// `venue` field directly, with the venue's `signer()` as the authoritative authorization
/// source. The registry exists for off-chain quoter discovery and for governance audits.
///
/// Direction matters: the registry distinguishes (USDC, ETH) from (ETH, USDC). A venue that
/// can quote both directions must register twice.
contract VenueRegistry is Ownable2Step {
    /// @dev (baseToken, quoteToken) => list of venue addresses
    mapping(address base => mapping(address quote => address[] venues)) private _venues;

    /// @dev Reverse index: venue => true if registered for any pair (used for invariant checks).
    mapping(address venue => bool registered) public isRegistered;

    error VenueAlreadyRegistered();
    error VenueNotRegistered();
    error InvalidVenue();
    error PairMismatch();

    event VenueRegistered(address indexed base, address indexed quote, address venue);
    event VenueDeregistered(address indexed base, address indexed quote, address venue);

    constructor(address _owner) Ownable(_owner) {}

    function registerVenue(address base, address quote, address venue) external onlyOwner {
        if (venue == address(0) || base == address(0) || quote == address(0)) revert InvalidVenue();
        if (base == quote) revert PairMismatch();
        // sanity-check the venue actually implements the interface
        if (ILiquidityVenue(venue).signer() == address(0)) revert InvalidVenue();

        address[] storage list = _venues[base][quote];
        uint256 n = list.length;
        for (uint256 i; i < n; ++i) {
            if (list[i] == venue) revert VenueAlreadyRegistered();
        }
        list.push(venue);
        isRegistered[venue] = true;
        emit VenueRegistered(base, quote, venue);
    }

    function deregisterVenue(address base, address quote, address venue) external onlyOwner {
        address[] storage list = _venues[base][quote];
        uint256 n = list.length;
        for (uint256 i; i < n; ++i) {
            if (list[i] == venue) {
                list[i] = list[n - 1];
                list.pop();
                isRegistered[venue] = false;
                emit VenueDeregistered(base, quote, venue);
                return;
            }
        }
        revert VenueNotRegistered();
    }

    function venuesFor(address base, address quote) external view returns (address[] memory) {
        return _venues[base][quote];
    }

    function venueCount(address base, address quote) external view returns (uint256) {
        return _venues[base][quote].length;
    }
}
