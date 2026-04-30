pub mod http;
pub mod ws;

use axum::Router;
use std::sync::Arc;
use tower_http::cors::CorsLayer;
use tower_http::trace::TraceLayer;

use crate::db::NonceDispenser;
use crate::oracle::PriceFeed;
use crate::quoter::{Inventory, Pricer, RiskGate};
use crate::signer::QuoteSigner;

/// Shared application state. `Arc`-wrapped at the top level so the axum handler closures
/// (`Fn(State<AppState>, ...)`) can clone cheaply.
#[derive(Clone)]
pub struct AppState {
    pub signer: QuoteSigner,
    pub oracle: Arc<dyn PriceFeed>,
    pub pricer: Pricer,
    pub inventory: Inventory,
    pub risk: RiskGate,
    pub nonces: NonceDispenser,
    pub quote_ttl_secs: u64,
    pub default_venue: alloy::primitives::Address,
    pub default_external_account: alloy::primitives::Address,
}

pub fn router(state: AppState) -> Router {
    Router::new()
        .merge(http::routes())
        .merge(ws::routes())
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
