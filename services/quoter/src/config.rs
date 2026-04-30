use alloy::primitives::Address;
use serde::Deserialize;
use std::net::SocketAddr;

#[derive(Debug, Clone, Deserialize)]
pub struct Settings {
    pub bind: SocketAddr,
    pub chain_id: u64,
    pub settlement_address: Address,
    /// Hex-encoded private key for the MM signer. In prod, prefer KMS / HSM behind the
    /// `Signer` trait so this never lives in process memory.
    pub signer_private_key: String,
    /// Default quote validity, seconds.
    pub quote_ttl_secs: u64,
    /// Optional Pyth Hermes WS endpoint. None => use the StubOracle.
    pub pyth_hermes_ws: Option<String>,
}

impl Settings {
    /// Load from env. Missing vars use sane defaults for local dev.
    pub fn from_env() -> anyhow::Result<Self> {
        // .env loaded best-effort; the binary tolerates its absence.
        let _ = dotenvy::dotenv();

        let bind = std::env::var("QUOTER_BIND")
            .unwrap_or_else(|_| "0.0.0.0:8080".to_string())
            .parse::<SocketAddr>()?;

        let chain_id = std::env::var("MONAD_TESTNET_CHAIN_ID")
            .unwrap_or_else(|_| "10143".to_string())
            .parse()?;

        let settlement_address = std::env::var("QUOTER_SETTLEMENT_ADDRESS")
            // Anvil-friendly default deterministic deploy; will be wrong in prod, OK in dev.
            .unwrap_or_else(|_| "0x5FbDB2315678afecb367f032d93F642f64180aa3".to_string())
            .parse::<Address>()?;

        let signer_private_key = std::env::var("QUOTER_SIGNER_PRIVATE_KEY").unwrap_or_else(|_| {
            // First anvil dev key — NEVER use in prod. The default exists so `cargo run`
            // works without manual env setup.
            "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80".to_string()
        });

        let quote_ttl_secs = std::env::var("QUOTER_QUOTE_TTL_SECS")
            .unwrap_or_else(|_| "60".to_string())
            .parse()?;

        let pyth_hermes_ws = std::env::var("PYTH_HERMES_WS").ok();

        Ok(Settings {
            bind,
            chain_id,
            settlement_address,
            signer_private_key,
            quote_ttl_secs,
            pyth_hermes_ws,
        })
    }
}
