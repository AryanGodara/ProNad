use std::sync::Arc;

use alloy::primitives::Address;
use pronad_quoter::api::{AppState, router};
use pronad_quoter::config::Settings;
use pronad_quoter::db::NonceDispenser;
use pronad_quoter::oracle::StubOracle;
use pronad_quoter::quoter::{Inventory, Pricer, RiskGate};
use pronad_quoter::signer::QuoteSigner;
use tokio::net::TcpListener;
use tokio::signal;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")))
        .with_target(true)
        .json()
        .init();

    let settings = Settings::from_env()?;
    tracing::info!(?settings.bind, chain_id=%settings.chain_id, "starting pronad-quoter");

    let signer = QuoteSigner::new(
        &settings.signer_private_key,
        settings.chain_id,
        settings.settlement_address,
    )?;
    tracing::info!(signer = %signer.address(), "signer initialized");

    // Stub oracle: pre-load one ETH/USDC price so /v1/rfq has a working pair out of the box.
    // Replace with the Pyth client by changing one line: `Arc::new(PythHermes::new(...))`.
    let oracle = StubOracle::new();
    let weth: Address = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2".parse()?;
    let usdc: Address = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48".parse()?;
    oracle.set_price(weth, usdc, 2_000_00_000_000, 8);

    let default_venue = std::env::var("QUOTER_DEFAULT_VENUE")
        .unwrap_or_else(|_| "0x0000000000000000000000000000000000000000".to_string())
        .parse::<Address>()?;
    let default_external_account = std::env::var("QUOTER_DEFAULT_EXTERNAL_ACCOUNT")
        .unwrap_or_else(|_| "0x0000000000000000000000000000000000000000".to_string())
        .parse::<Address>()?;

    let inventory = Inventory::new();
    inventory.set(default_venue, usdc, alloy::primitives::U256::from(1_000_000_000_000u128));

    let state = AppState {
        signer,
        oracle: Arc::new(oracle),
        pricer: Pricer::default(),
        inventory,
        risk: RiskGate::default(),
        nonces: NonceDispenser::new(0),
        quote_ttl_secs: settings.quote_ttl_secs,
        default_venue,
        default_external_account,
    };

    let app = router(state);
    let listener = TcpListener::bind(settings.bind).await?;
    tracing::info!(addr = %settings.bind, "listening");

    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown_signal())
        .await?;

    Ok(())
}

async fn shutdown_signal() {
    let ctrl_c = async {
        signal::ctrl_c().await.expect("install ctrl-c handler");
    };
    #[cfg(unix)]
    let term = async {
        signal::unix::signal(signal::unix::SignalKind::terminate())
            .expect("install SIGTERM handler")
            .recv()
            .await;
    };
    #[cfg(not(unix))]
    let term = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => tracing::info!("ctrl-c received, shutting down"),
        _ = term => tracing::info!("SIGTERM received, shutting down"),
    }
}
