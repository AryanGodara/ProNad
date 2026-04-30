// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script} from "forge-std/Script.sol";
import {console2} from "forge-std/console2.sol";

import {PronadSettlement} from "../src/PronadSettlement.sol";
import {VenueRegistry} from "../src/VenueRegistry.sol";
import {ExternalAccountVenue} from "../src/venues/ExternalAccountVenue.sol";

/// @notice Deploys the core ProNad stack. Reads:
///   PRONAD_OWNER          — multisig (or EOA in dev) that owns settlement + registry + venues
///   PRONAD_MM_SIGNER      — EOA whose signature authorizes RFQ quotes
///   PRONAD_MM_EXT_ACCOUNT — EOA holding quote-token inventory
///
/// Deploy:
///   forge script script/Deploy.s.sol --rpc-url $MONAD_TESTNET_RPC --broadcast --private-key $DEPLOYER_PRIVATE_KEY
contract Deploy is Script {
    struct Deployment {
        address settlement;
        address registry;
        address venue;
    }

    function run() external returns (Deployment memory d) {
        address owner = vm.envOr("PRONAD_OWNER", msg.sender);
        address mmSigner = vm.envOr("PRONAD_MM_SIGNER", owner);
        address mmExtAccount = vm.envOr("PRONAD_MM_EXT_ACCOUNT", owner);

        vm.startBroadcast();
        PronadSettlement settlement = new PronadSettlement(owner);
        VenueRegistry registry = new VenueRegistry(owner);
        ExternalAccountVenue venue = new ExternalAccountVenue(
            address(settlement), mmSigner, mmExtAccount, owner
        );
        vm.stopBroadcast();

        d = Deployment({
            settlement: address(settlement),
            registry: address(registry),
            venue: address(venue)
        });

        console2.log("PronadSettlement:    ", d.settlement);
        console2.log("VenueRegistry:       ", d.registry);
        console2.log("ExternalAccountVenue:", d.venue);
        console2.log("Owner:               ", owner);
        console2.log("MM Signer:           ", mmSigner);
        console2.log("MM External Account: ", mmExtAccount);
    }
}
