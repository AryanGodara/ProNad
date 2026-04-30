// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

import {VenueRegistry} from "../src/VenueRegistry.sol";
import {ExternalAccountVenue} from "../src/venues/ExternalAccountVenue.sol";

contract VenueRegistryTest is Test {
    VenueRegistry internal registry;
    ExternalAccountVenue internal venueA;
    ExternalAccountVenue internal venueB;

    address internal owner = makeAddr("owner");
    address internal base = makeAddr("base");
    address internal quote = makeAddr("quote");
    address internal settlement = makeAddr("settlement");
    address internal signerA = makeAddr("signerA");
    address internal signerB = makeAddr("signerB");
    address internal eoa = makeAddr("eoa");

    function setUp() public {
        registry = new VenueRegistry(owner);
        venueA = new ExternalAccountVenue(settlement, signerA, eoa, owner);
        venueB = new ExternalAccountVenue(settlement, signerB, eoa, owner);
    }

    function test_register_andQuery() public {
        vm.prank(owner);
        registry.registerVenue(base, quote, address(venueA));

        address[] memory list = registry.venuesFor(base, quote);
        assertEq(list.length, 1);
        assertEq(list[0], address(venueA));
        assertEq(registry.venueCount(base, quote), 1);
        assertTrue(registry.isRegistered(address(venueA)));
    }

    function test_register_multipleVenuesPerPair() public {
        vm.startPrank(owner);
        registry.registerVenue(base, quote, address(venueA));
        registry.registerVenue(base, quote, address(venueB));
        vm.stopPrank();

        address[] memory list = registry.venuesFor(base, quote);
        assertEq(list.length, 2);
    }

    function test_register_revertsOnDuplicate() public {
        vm.startPrank(owner);
        registry.registerVenue(base, quote, address(venueA));
        vm.expectRevert(VenueRegistry.VenueAlreadyRegistered.selector);
        registry.registerVenue(base, quote, address(venueA));
        vm.stopPrank();
    }

    function test_register_revertsOnSamePair() public {
        vm.prank(owner);
        vm.expectRevert(VenueRegistry.PairMismatch.selector);
        registry.registerVenue(base, base, address(venueA));
    }

    function test_register_revertsOnNonOwner() public {
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, address(this)));
        registry.registerVenue(base, quote, address(venueA));
    }

    function test_deregister_swapAndPop() public {
        vm.startPrank(owner);
        registry.registerVenue(base, quote, address(venueA));
        registry.registerVenue(base, quote, address(venueB));
        registry.deregisterVenue(base, quote, address(venueA));
        vm.stopPrank();

        address[] memory list = registry.venuesFor(base, quote);
        assertEq(list.length, 1);
        assertEq(list[0], address(venueB)); // venueA replaced by venueB on swap-pop
        assertFalse(registry.isRegistered(address(venueA)));
    }

    function test_deregister_revertsIfNotRegistered() public {
        vm.prank(owner);
        vm.expectRevert(VenueRegistry.VenueNotRegistered.selector);
        registry.deregisterVenue(base, quote, address(venueA));
    }
}
