//! Per-venue inventory tracking. v1 just snapshots from the chain on startup and
//! applies fills as we observe them; v2 reconciles via a Settled-event listener.

use alloy::primitives::{Address, U256};
use dashmap::DashMap;
use std::sync::Arc;

#[derive(Clone, Default)]
pub struct Inventory {
    /// (venue, token) => current balance available for quoting.
    inner: Arc<DashMap<(Address, Address), U256>>,
}

impl Inventory {
    pub fn new() -> Self {
        Self::default()
    }

    pub fn set(&self, venue: Address, token: Address, amount: U256) {
        self.inner.insert((venue, token), amount);
    }

    pub fn available(&self, venue: Address, token: Address) -> U256 {
        self.inner.get(&(venue, token)).map(|v| *v).unwrap_or(U256::ZERO)
    }

    /// Apply a fill: deduct `quote_amount` of `quote_token`, credit `base_amount` of `base_token`.
    pub fn apply_fill(
        &self,
        venue: Address,
        base_token: Address,
        quote_token: Address,
        base_amount: U256,
        quote_amount: U256,
    ) {
        let mut q = self.inner.entry((venue, quote_token)).or_insert(U256::ZERO);
        *q = q.saturating_sub(quote_amount);
        drop(q);
        let mut b = self.inner.entry((venue, base_token)).or_insert(U256::ZERO);
        *b = b.saturating_add(base_amount);
    }
}
