//! Bid/ask construction from oracle mid + inventory + spread.
//!
//! v1 model: oracle gives us a mid M. We quote at:
//!   ask  = M * (1 + spread_bps / 10_000)    [trader buys base, MM sells base]
//!   bid  = M * (1 - spread_bps / 10_000)    [trader sells base, MM buys base]
//!
//! Inventory skew is a v2 enhancement: when MM is long base, widen the bid (less eager
//! to buy more) and tighten the ask (eager to offload). Today we use a flat spread.
//!
//! All math is integer / U256 — no floats on the hot path. f64 loses lower-order bps on
//! large notionals.

use alloy::primitives::U256;

use crate::error::{Error, Result};
use crate::oracle::Price;

#[derive(Debug, Clone, Copy)]
pub struct Pricer {
    /// Symmetric spread in basis points (1 bp = 0.01%). 10 bps default.
    pub spread_bps: u32,
}

impl Default for Pricer {
    fn default() -> Self {
        Pricer { spread_bps: 10 }
    }
}

impl Pricer {
    /// Given a mid price and a `base_amount` the trader wants to buy, return the
    /// `quote_amount` they must pay.
    pub fn quote_for_base(
        &self,
        mid: Price,
        base_amount: U256,
        base_decimals: u8,
        quote_decimals: u8,
    ) -> Result<U256> {
        // ask = mid * (10_000 + spread) / 10_000
        let bps_num = U256::from(10_000u64 + self.spread_bps as u64);
        let bps_den = U256::from(10_000u64);

        // base_amount is scaled by 10**base_decimals.
        // mid is scaled by 10**mid.decimals (typically 8 for Pyth).
        // We want quote_amount scaled by 10**quote_decimals:
        //   quote_amount = base_amount * mid * 10**quote_decimals
        //                                    -----------------------------
        //                                    10**base_decimals * 10**mid.decimals
        let mid_mantissa = U256::from(mid.mantissa);
        let scale_up = pow10(quote_decimals)?;
        let scale_down = pow10(base_decimals)?
            .checked_mul(pow10(mid.decimals)?)
            .ok_or_else(|| Error::BadRequest("decimal overflow".into()))?;

        let numerator = base_amount
            .checked_mul(mid_mantissa)
            .and_then(|x| x.checked_mul(scale_up))
            .and_then(|x| x.checked_mul(bps_num))
            .ok_or_else(|| Error::BadRequest("price math overflow".into()))?;
        let denominator = scale_down
            .checked_mul(bps_den)
            .ok_or_else(|| Error::BadRequest("price math overflow".into()))?;

        Ok(numerator / denominator)
    }

    /// Inverse: given a desired `quote_amount` the trader will pay, return the
    /// `base_amount` they receive (using the bid side).
    pub fn base_for_quote(
        &self,
        mid: Price,
        quote_amount: U256,
        base_decimals: u8,
        quote_decimals: u8,
    ) -> Result<U256> {
        // bid = mid * (10_000 - spread) / 10_000
        let bps_num = U256::from(10_000u64 - self.spread_bps as u64);
        let bps_den = U256::from(10_000u64);

        let mid_mantissa = U256::from(mid.mantissa);
        let scale_up = pow10(base_decimals)?
            .checked_mul(pow10(mid.decimals)?)
            .ok_or_else(|| Error::BadRequest("decimal overflow".into()))?;
        let scale_down = pow10(quote_decimals)?;

        let numerator = quote_amount
            .checked_mul(scale_up)
            .and_then(|x| x.checked_mul(bps_den))
            .ok_or_else(|| Error::BadRequest("price math overflow".into()))?;
        let denominator = mid_mantissa
            .checked_mul(scale_down)
            .and_then(|x| x.checked_mul(bps_num))
            .ok_or_else(|| Error::BadRequest("price math overflow".into()))?;

        Ok(numerator / denominator)
    }
}

fn pow10(n: u8) -> Result<U256> {
    if n > 38 {
        return Err(Error::BadRequest(format!("decimals out of range: {n}")));
    }
    Ok(U256::from(10u64).pow(U256::from(n as u64)))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn quote_for_base_round_trip() {
        // 1 ETH at $2000 with 10 bp spread → trader pays ~2002 USDC.
        let mid = Price { mantissa: 2000_00_000_000, decimals: 8, timestamp_ms: 0 };
        let p = Pricer { spread_bps: 10 };
        // 1 ETH = 1e18 wei
        let base = U256::from(1_000_000_000_000_000_000u128);
        let quote = p.quote_for_base(mid, base, 18, 6).unwrap();
        // Expected: 2000 * 1.001 = 2002 USDC = 2_002_000_000 (6 decimals)
        assert_eq!(quote, U256::from(2_002_000_000u64));
    }
}
