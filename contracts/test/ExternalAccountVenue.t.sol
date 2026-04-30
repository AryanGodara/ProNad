// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

import {ExternalAccountVenue} from "../src/venues/ExternalAccountVenue.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract ExternalAccountVenueTest is Test {
    ExternalAccountVenue internal venue;
    MockERC20 internal token;

    address internal owner = makeAddr("owner");
    address internal settlement = makeAddr("settlement");
    address internal signer_ = makeAddr("signer");
    address internal externalAccount = makeAddr("mm");
    address internal recipient = makeAddr("recipient");

    function setUp() public {
        venue = new ExternalAccountVenue(settlement, signer_, externalAccount, owner);
        token = new MockERC20("T", "T", 18);
        token.mint(externalAccount, 1_000e18);
        vm.prank(externalAccount);
        token.approve(address(venue), type(uint256).max);
    }

    function test_constructor_reverts_zeroAddrs() public {
        vm.expectRevert(ExternalAccountVenue.ZeroAddress.selector);
        new ExternalAccountVenue(address(0), signer_, externalAccount, owner);
        vm.expectRevert(ExternalAccountVenue.ZeroAddress.selector);
        new ExternalAccountVenue(settlement, address(0), externalAccount, owner);
        vm.expectRevert(ExternalAccountVenue.ZeroAddress.selector);
        new ExternalAccountVenue(settlement, signer_, address(0), owner);
    }

    function test_pull_movesFromExternalAccount() public {
        vm.prank(settlement);
        venue.pull(recipient, address(token), 100e18);
        assertEq(token.balanceOf(recipient), 100e18);
        assertEq(token.balanceOf(externalAccount), 900e18);
    }

    function test_pull_revertsForNonSettlement() public {
        vm.expectRevert(ExternalAccountVenue.NotSettlement.selector);
        venue.pull(recipient, address(token), 100e18);
    }

    function test_setSigner_onlyOwner() public {
        address next = makeAddr("nextSigner");
        vm.prank(owner);
        venue.setSigner(next);
        assertEq(venue.signer(), next);

        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, address(this)));
        venue.setSigner(signer_);
    }

    function test_setExternalAccount_onlyOwner() public {
        address next = makeAddr("nextEoa");
        vm.prank(owner);
        venue.setExternalAccount(next);
        assertEq(venue.externalAccount(), next);
    }

    function test_setSettlement_onlyOwner() public {
        address next = makeAddr("nextSettlement");
        vm.prank(owner);
        venue.setSettlement(next);
        assertEq(venue.settlement(), next);
    }
}
