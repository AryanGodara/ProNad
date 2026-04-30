use alloy::primitives::U256;
use axum::Json;
use axum::extract::State;
use axum::response::IntoResponse;
use axum::routing::{get, post};
use std::time::{SystemTime, UNIX_EPOCH};

use super::AppState;
use crate::error::{Error, Result};
use crate::signer;
use crate::types::{RfqQuote, RfqRequest, SignedQuote};

pub fn routes() -> axum::Router<AppState> {
    axum::Router::new()
        .route("/health", get(health))
        .route("/v1/rfq", post(rfq))
        .route("/v1/levels", get(levels))
}

async fn health() -> impl IntoResponse {
    Json(serde_json::json!({ "status": "ok" }))
}

async fn rfq(
    State(state): State<AppState>,
    Json(req): Json<RfqRequest>,
) -> Result<Json<SignedQuote>> {
    if req.chain_id != 0
        && req.chain_id != state_chain_id(&state)
    {
        return Err(Error::BadRequest(format!(
            "wrong chain_id {} (server is on {})",
            req.chain_id,
            state_chain_id(&state)
        )));
    }
    if req.base_amount.is_none() && req.quote_amount.is_none() {
        return Err(Error::BadRequest("must specify baseAmount or quoteAmount".into()));
    }

    // Pull a mid price. v1 hardcodes decimals (18 base, 6 quote) — v2 will resolve via
    // an on-chain ERC-20 metadata cache.
    let mid = state
        .oracle
        .mid(req.base_token, req.quote_token)
        .await?;

    // Resolve missing amount via the pricer.
    let (base_amount, quote_amount) = match (req.base_amount, req.quote_amount) {
        (Some(b), None) => (b, state.pricer.quote_for_base(mid, b, 18, 6)?),
        (None, Some(q)) => (state.pricer.base_for_quote(mid, q, 18, 6)?, q),
        (Some(b), Some(q)) => (b, q), // trader already pinned both — we honor it as a take-it-or-leave-it.
        _ => unreachable!(),
    };

    // Risk gate
    let available = state.inventory.available(state.default_venue, req.quote_token);
    state.risk.check(quote_amount, available)?;

    let nonce = U256::from(state.nonces.next());
    let expiry = U256::from(now_secs() + state.quote_ttl_secs);

    let quote = RfqQuote {
        venue: state.default_venue,
        external_account: state.default_external_account,
        trader: req.trader,
        base_token: req.base_token,
        quote_token: req.quote_token,
        base_amount,
        quote_amount,
        nonce,
        expiry,
    };

    let quote_id = uuid::Uuid::new_v4().to_string();
    let signed = signer::sign_quote(&state.signer, quote, quote_id).await?;
    Ok(Json(signed))
}

async fn levels(State(_state): State<AppState>) -> Json<Vec<crate::types::PriceLevel>> {
    // v1 returns an empty list; v2 publishes from the same in-memory order book the WS
    // maker channel pushes.
    Json(vec![])
}

fn state_chain_id(state: &AppState) -> u64 {
    state
        .signer
        .domain()
        .chain_id
        .map(|x| x.try_into().unwrap_or(0))
        .unwrap_or(0)
}

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}
