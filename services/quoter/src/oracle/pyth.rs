//! Pyth Hermes WS client (TODO) + an in-memory `StubOracle` for local dev.
//!
//! For v1 we ship the StubOracle and document the Pyth wiring. The trait boundary is
//! drawn so swapping the Stub for a real Hermes client is a one-line change in `main.rs`.

use alloy::primitives::Address;
use dashmap::DashMap;
use std::sync::Arc;
use std::time::{SystemTime, UNIX_EPOCH};

use super::traits::{Price, PriceFeed};
use crate::error::{Error, Result};

/// Returns wall-clock time in milliseconds since unix epoch. Outside the trait so the
/// Pyth impl can also reach for it.
fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

/// In-memory price store keyed by (base, quote). Tests and local dev set prices via
/// `set_price`; the API reads them via the `PriceFeed` impl.
#[derive(Clone, Default)]
pub struct StubOracle {
    inner: Arc<DashMap<(Address, Address), Price>>,
}

impl StubOracle {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set_price(&self, base: Address, quote: Address, mantissa: u128, decimals: u8) {
        self.inner.insert(
            (base, quote),
            Price { mantissa, decimals, timestamp_ms: now_ms() },
        );
    }
}

#[async_trait::async_trait]
impl PriceFeed for StubOracle {
    async fn mid(&self, base: Address, quote: Address) -> Result<Price> {
        self.inner
            .get(&(base, quote))
            .map(|p| *p)
            .ok_or_else(|| Error::OracleUnavailable(format!("no price for {base}/{quote}")))
    }
}
