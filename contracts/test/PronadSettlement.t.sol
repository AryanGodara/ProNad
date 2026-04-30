// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";

import {PronadSettlement} from "../src/PronadSettlement.sol";
import {PronadEIP712} from "../src/PronadEIP712.sol";
import {ExternalAccountVenue} from "../src/venues/ExternalAccountVenue.sol";
import {VenueRegistry} from "../src/VenueRegistry.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract PronadSettlementTest is Test {
    PronadSettlement internal settlement;
    ExternalAccountVenue internal venue;
    VenueRegistry internal registry;
    MockERC20 internal base; // what trader sends in
    MockERC20 internal quote; // what trader receives

    address internal owner = makeAddr("owner");
    address internal trader = makeAddr("trader");
    address internal externalAccount = makeAddr("mmHotWallet");
    address internal relayer = makeAddr("relayer");

    uint256 internal signerPk;
    address internal signerAddr;

    uint256 internal constant BASE_AMOUNT = 1_000e6; // 1000 USDC
    uint256 internal constant QUOTE_AMOUNT = 0.5e18; // 0.5 ETH
    uint256 internal constant FUTURE = 1 hours;

    function setUp() public {
        (signerAddr, signerPk) = makeAddrAndKey("mmSigner");

        vm.startPrank(owner);
        settlement = new PronadSettlement(owner);
        registry = new VenueRegistry(owner);
        venue = new ExternalAccountVenue(address(settlement), signerAddr, externalAccount, owner);
        vm.stopPrank();

        base = new MockERC20("USD Coin", "USDC", 6);
        quote = new MockERC20("Wrapped Ether", "WETH", 18);

        // Trader has base, externalAccount has quote inventory.
        base.mint(trader, 10 * BASE_AMOUNT);
        quote.mint(externalAccount, 10 * QUOTE_AMOUNT);

        // Pre-approvals: trader -> settlement, externalAccount -> venue.
        vm.prank(trader);
        base.approve(address(settlement), type(uint256).max);
        vm.prank(externalAccount);
        quote.approve(address(venue), type(uint256).max);

        vm.prank(owner);
        registry.registerVenue(address(base), address(quote), address(venue));
    }

    // ---------- happy path ----------

    function test_settleRFQ_movesFundsAtomically() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(1);
        bytes memory sig = _sign(q, signerPk);

        uint256 traderBaseBefore = base.balanceOf(trader);
        uint256 traderQuoteBefore = quote.balanceOf(trader);
        uint256 mmQuoteBefore = quote.balanceOf(externalAccount);

        vm.prank(relayer); // anyone can submit; trader just needs prior approval
        settlement.settleRFQ(q, sig);

        assertEq(base.balanceOf(trader), traderBaseBefore - BASE_AMOUNT, "trader base");
        assertEq(quote.balanceOf(trader), traderQuoteBefore + QUOTE_AMOUNT, "trader quote");
        assertEq(quote.balanceOf(externalAccount), mmQuoteBefore - QUOTE_AMOUNT, "mm quote");
        assertEq(base.balanceOf(address(venue)), BASE_AMOUNT, "venue collects base");
        assertTrue(settlement.nonceUsed(signerAddr, q.nonce), "nonce burned");
    }

    function test_settleRFQ_emitsSettledEvent() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(2);
        bytes memory sig = _sign(q, signerPk);

        vm.expectEmit(true, true, true, true, address(settlement));
        emit PronadSettlement.Settled(
            address(venue),
            signerAddr,
            trader,
            address(base),
            address(quote),
            BASE_AMOUNT,
            QUOTE_AMOUNT,
            q.nonce
        );
        settlement.settleRFQ(q, sig);
    }

    // ---------- replay / nonce ----------

    function test_settleRFQ_revertsOnNonceReuse() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(3);
        bytes memory sig = _sign(q, signerPk);
        settlement.settleRFQ(q, sig);

        vm.expectRevert(
            abi.encodeWithSelector(PronadSettlement.NonceAlreadyUsed.selector, signerAddr, q.nonce)
        );
        settlement.settleRFQ(q, sig);
    }

    function test_invalidateNonce_burnsBeforeUse() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(4);
        bytes memory sig = _sign(q, signerPk);

        vm.prank(owner);
        settlement.invalidateNonce(signerAddr, q.nonce);

        vm.expectRevert(
            abi.encodeWithSelector(PronadSettlement.NonceAlreadyUsed.selector, signerAddr, q.nonce)
        );
        settlement.settleRFQ(q, sig);
    }

    // ---------- expiry ----------

    function test_settleRFQ_revertsOnExpiry() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(5);
        bytes memory sig = _sign(q, signerPk);
        vm.warp(q.expiry + 1);
        vm.expectRevert(
            abi.encodeWithSelector(
                PronadSettlement.QuoteExpired.selector, q.expiry, q.expiry + 1
            )
        );
        settlement.settleRFQ(q, sig);
    }

    // ---------- signature integrity ----------

    function test_settleRFQ_revertsOnTamperedAmount() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(6);
        bytes memory sig = _sign(q, signerPk);
        q.quoteAmount += 1; // tamper after signing
        vm.expectRevert(); // recovers a different (or zero) signer; either way reverts
        settlement.settleRFQ(q, sig);
    }

    function test_settleRFQ_revertsOnWrongSigner() public {
        (, uint256 attackerPk) = makeAddrAndKey("attacker");
        PronadEIP712.RFQQuote memory q = _baseQuote(7);
        bytes memory sig = _sign(q, attackerPk);

        vm.expectRevert(); // VenueSignerMismatch
        settlement.settleRFQ(q, sig);
    }

    /// @notice Random garbage signatures must never settle. Fuzz the malformed-sig surface.
    function testFuzz_settleRFQ_revertsOnRandomSignature(bytes calldata garbage, uint256 nonce)
        external
    {
        vm.assume(garbage.length != 65 || keccak256(garbage) != keccak256(_sign(_baseQuote(nonce), signerPk)));
        PronadEIP712.RFQQuote memory q = _baseQuote(nonce);

        // Any non-matching signature must revert. We don't care about the specific error;
        // we care that funds NEVER move.
        uint256 traderBaseBefore = base.balanceOf(trader);
        try settlement.settleRFQ(q, garbage) {
            fail();
        } catch {
            assertEq(base.balanceOf(trader), traderBaseBefore, "no funds moved on bad sig");
        }
    }

    /// @notice Fuzz nonce values — any nonce that's signed by the right key must settle exactly once.
    function testFuzz_settleRFQ_anyNonceSettlesOnce(uint256 nonce) external {
        PronadEIP712.RFQQuote memory q = _baseQuote(nonce);
        bytes memory sig = _sign(q, signerPk);

        settlement.settleRFQ(q, sig);
        assertTrue(settlement.nonceUsed(signerAddr, nonce));

        vm.expectRevert(
            abi.encodeWithSelector(PronadSettlement.NonceAlreadyUsed.selector, signerAddr, nonce)
        );
        settlement.settleRFQ(q, sig);
    }

    // ---------- pause ----------

    function test_pause_blocksSettlement() public {
        PronadEIP712.RFQQuote memory q = _baseQuote(8);
        bytes memory sig = _sign(q, signerPk);

        vm.prank(owner);
        settlement.pause();

        vm.expectRevert(abi.encodeWithSelector(Pausable.EnforcedPause.selector));
        settlement.settleRFQ(q, sig);

        vm.prank(owner);
        settlement.unpause();
        settlement.settleRFQ(q, sig); // works again
    }

    // ---------- domain separator ----------

    function test_domainSeparator_isStable() public view {
        bytes32 ds = settlement.domainSeparator();
        bytes32 expected = keccak256(
            abi.encode(
                keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
                keccak256(bytes("Pronad")),
                keccak256(bytes("1")),
                block.chainid,
                address(settlement)
            )
        );
        assertEq(ds, expected);
    }

    // ---------- helpers ----------

    function _baseQuote(uint256 nonce) internal view returns (PronadEIP712.RFQQuote memory) {
        return PronadEIP712.RFQQuote({
            venue: address(venue),
            externalAccount: externalAccount,
            trader: trader,
            baseToken: address(base),
            quoteToken: address(quote),
            baseAmount: BASE_AMOUNT,
            quoteAmount: QUOTE_AMOUNT,
            nonce: nonce,
            expiry: block.timestamp + FUTURE
        });
    }

    function _sign(PronadEIP712.RFQQuote memory q, uint256 pk) internal view returns (bytes memory) {
        // Mirrors PronadEIP712.hashQuote — we MUST use abi.encode (not encodePacked) here to
        // match struct hashing; the EIP-712 separator is layered on by _hashTypedDataV4.
        bytes32 structHash = keccak256(
            abi.encode(
                settlement.RFQ_QUOTE_TYPEHASH(),
                q.venue,
                q.externalAccount,
                q.trader,
                q.baseToken,
                q.quoteToken,
                q.baseAmount,
                q.quoteAmount,
                q.nonce,
                q.expiry
            )
        );
        bytes32 digest = keccak256(abi.encodePacked("\x19\x01", settlement.domainSeparator(), structHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(pk, digest);
        return abi.encodePacked(r, s, v);
    }
}
