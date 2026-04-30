use alloy::primitives::Address;

use crate::error::Result;

/// Mid-price snapshot. Prices are fixed-point with explicit `decimals` to avoid floats
/// on the hot path — division is cheap, but f64 rounding loses lower-order USD bps.
#[derive(Debug, Clone, Copy)]
pub struct Price {
    /// Price quoted as `quote_token / base_token`, scaled by `10**decimals`.
    pub mantissa: u128,
    pub decimals: u8,
    pub timestamp_ms: u64,
}

impl Price {
    pub fn as_f64(&self) -> f64 {
        (self.mantissa as f64) / 10f64.powi(self.decimals as i32)
    }
}

/// Source of fair-value prices. Swappable: Pyth in prod, in-memory stub in dev/tests.
///
/// Implementations MUST be `Send + Sync` because the API state holds them in an `Arc`
/// shared across worker tasks.
#[async_trait::async_trait]
pub trait PriceFeed: Send + Sync {
    /// Latest mid price for `base_token` denominated in `quote_token`. Returns
    /// `Error::OracleUnavailable` if the feed is stale or missing the pair.
    async fn mid(&self, base_token: Address, quote_token: Address) -> Result<Price>;
}

