//! Persistence layer. v1 keeps state in process so local dev is `cargo run`-only.
//! v2 wires `sqlx::PgPool` here for quote logs, fill history, and inventory snapshots.
//!
//! The quoter MUST be horizontally scalable, so any in-process state we add should be
//! treated as cache only — Postgres is the source of truth for nonces issued, fills
//! observed, and inventory invariants.

use parking_lot::RwLock;
use std::sync::Arc;

/// Trivial in-memory nonce dispenser. Replace with a Postgres-backed dispenser once we
/// run more than one quoter replica — concurrent replicas must NOT issue the same nonce.
#[derive(Clone, Default)]
pub struct NonceDispenser {
    inner: Arc<RwLock<u64>>,
}

impl NonceDispenser {
    pub fn new(start: u64) -> Self {
        Self { inner: Arc::new(RwLock::new(start)) }
    }

    pub fn next(&self) -> u64 {
        let mut g = self.inner.write();
        *g = g.saturating_add(1);
        *g
    }
}
