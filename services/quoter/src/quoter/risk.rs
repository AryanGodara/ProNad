//! Risk gates between the pricer and the signer. If any gate trips, the quote is
//! rejected before it gets signed — never sign a quote we wouldn't honor.

use alloy::primitives::U256;

use crate::error::{Error, Result};

#[derive(Debug, Clone, Copy)]
pub struct RiskGate {
    /// Hard cap on a single trade's quote-token notional.
    pub max_quote_amount: U256,
    /// Master kill switch — set true to reject all quotes (e.g. on oracle staleness).
    pub kill: bool,
}

impl Default for RiskGate {
    fn default() -> Self {
        RiskGate {
            max_quote_amount: U256::MAX,
            kill: false,
        }
    }
}

impl RiskGate {
    pub fn check(&self, quote_amount: U256, available: U256) -> Result<()> {
        if self.kill {
            return Err(Error::RiskLimit("kill switch engaged".into()));
        }
        if quote_amount > self.max_quote_amount {
            return Err(Error::RiskLimit(format!(
                "quote_amount {quote_amount} exceeds cap {}",
                self.max_quote_amount
            )));
        }
        if quote_amount > available {
            return Err(Error::InventoryExhausted(format!(
                "need {quote_amount}, have {available}"
            )));
        }
        Ok(())
    }
}
