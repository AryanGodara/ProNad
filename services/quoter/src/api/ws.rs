//! WebSocket endpoints — placeholder for v1.
//!
//! v1 ships HTTP only; the WS maker channel (price-level pushes, fill notifications) is
//! deferred until we have at least one external MM integrated. The route is wired so
//! aggregator integrators can confirm the upgrade negotiates without 404s.

use axum::extract::WebSocketUpgrade;
use axum::extract::ws::{Message, WebSocket};
use axum::response::IntoResponse;
use axum::routing::get;

use super::AppState;

pub fn routes() -> axum::Router<AppState> {
    axum::Router::new()
        .route("/v1/maker", get(maker))
        .route("/v1/taker", get(taker))
}

async fn maker(ws: WebSocketUpgrade) -> impl IntoResponse {
    ws.on_upgrade(handle_placeholder)
}

async fn taker(ws: WebSocketUpgrade) -> impl IntoResponse {
    ws.on_upgrade(handle_placeholder)
}

async fn handle_placeholder(mut socket: WebSocket) {
    // Echo a single "not yet implemented" frame and close. Replaced once the maker /
    // taker protocol is finalized in v2.
    let _ = socket
        .send(Message::Text(
            r#"{"error":"ws_not_implemented","message":"WS endpoints arrive in v2; use POST /v1/rfq"}"#
                .to_string()
                .into(),
        ))
        .await;
}
