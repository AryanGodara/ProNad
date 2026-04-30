use axum::Json;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use serde_json::json;

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("invalid request: {0}")]
    BadRequest(String),

    #[error("no venue registered for pair {base}/{quote}")]
    NoVenue { base: String, quote: String },

    #[error("oracle unavailable for {0}")]
    OracleUnavailable(String),

    #[error("inventory exhausted: {0}")]
    InventoryExhausted(String),

    #[error("risk limit exceeded: {0}")]
    RiskLimit(String),

    #[error("signing failed: {0}")]
    SigningFailed(String),

    #[error("internal error: {0}")]
    Internal(#[from] anyhow::Error),
}

pub type Result<T> = std::result::Result<T, Error>;

impl IntoResponse for Error {
    fn into_response(self) -> Response {
        let (status, code) = match &self {
            Error::BadRequest(_) => (StatusCode::BAD_REQUEST, "bad_request"),
            Error::NoVenue { .. } => (StatusCode::NOT_FOUND, "no_venue"),
            Error::OracleUnavailable(_) => (StatusCode::SERVICE_UNAVAILABLE, "oracle_unavailable"),
            Error::InventoryExhausted(_) => (StatusCode::SERVICE_UNAVAILABLE, "inventory_exhausted"),
            Error::RiskLimit(_) => (StatusCode::FORBIDDEN, "risk_limit"),
            Error::SigningFailed(_) => (StatusCode::INTERNAL_SERVER_ERROR, "signing_failed"),
            Error::Internal(_) => (StatusCode::INTERNAL_SERVER_ERROR, "internal"),
        };
        let body = Json(json!({
            "error": { "code": code, "message": self.to_string() }
        }));
        (status, body).into_response()
    }
}
