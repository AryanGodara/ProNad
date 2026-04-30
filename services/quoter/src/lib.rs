//! ProNad quoter — HTTP/WS RFQ API + EIP-712 signer.
//!
//! Library entry point. Exists so integration tests in `tests/` can construct the same
//! axum router the binary uses, instead of shelling out to a running server.

pub mod api;
pub mod chain;
pub mod config;
pub mod db;
pub mod error;
pub mod oracle;
pub mod quoter;
pub mod signer;
pub mod types;

pub use error::{Error, Result};
