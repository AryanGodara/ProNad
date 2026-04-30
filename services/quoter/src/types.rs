//! Wire types shared with the TS SDK.
//!
//! The canonical source of these types lives in `packages/shared-types` and is codegen'd
//! to TypeScript via `typeshare`. We mirror them here (with `#[typeshare]` attributes
//! removed) so this crate compiles standalone — keep the field names and types in lockstep.
//!
//! When the schema changes, update both files in the same PR. CI will fail otherwise.

use alloy::primitives::{Address, B256, Bytes, U256};
use serde::{Deserialize, Serialize};

/// EIP-712 typed RFQ quote. Field order MUST match `RFQ_QUOTE_TYPEHASH` in
/// `contracts/src/PronadEIP712.sol` exactly.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RfqQuote {
    pub venue: Address,
    pub external_account: Address,
    pub trader: Address,
    pub base_token: Address,
    pub quote_token: Address,
    pub base_amount: U256,
    pub quote_amount: U256,
    pub nonce: U256,
    pub expiry: U256,
}

/// What an aggregator POSTs to `/v1/rfq`. Either base_amount or quote_amount is set;
/// the other is computed by the pricer.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RfqRequest {
    pub base_token: Address,
    pub quote_token: Address,
    pub trader: Address,
    pub chain_id: u64,
    /// One of base_amount / quote_amount must be Some. The other is computed.
    pub base_amount: Option<U256>,
    pub quote_amount: Option<U256>,
}

/// What `/v1/rfq` returns: the typed quote plus the signature ready to submit on-chain.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SignedQuote {
    pub quote: RfqQuote,
    /// 65-byte ECDSA signature (r ‖ s ‖ v).
    pub signature: Bytes,
    /// EIP-712 digest the signature was produced over. Useful for client-side verification.
    pub digest: B256,
    /// ID for telemetry / log correlation. Not part of the on-chain message.
    pub quote_id: String,
}

/// Indicative price levels published on `/v1/levels` for routers to pre-filter.
/// Levels are NOT signed — they are best-effort hints; only `/v1/rfq` produces signed quotes.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PriceLevel {
    pub base_token: Address,
    pub quote_token: Address,
    pub bid: String, // decimal string to avoid floating-point JSON pitfalls
    pub ask: String,
    pub max_base_amount: U256,
    pub max_quote_amount: U256,
    pub timestamp_ms: u64,
}

/// Standard error envelope for the JSON API.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ApiError {
    pub code: String,
    pub message: String,
}
