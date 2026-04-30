/**
 * Centralized env access. Anything `NEXT_PUBLIC_*` is inlined at build time and is safe
 * to read in client components. Anything else is server-only — do NOT import this from
 * a `'use client'` file expecting non-public values.
 */

export const env = {
  /** Privy app ID. Free tier works for dev; replace before mainnet. */
  privyAppId: process.env.NEXT_PUBLIC_PRIVY_APP_ID ?? '',
  /** Quoter API base URL the /api explorer hits. */
  quoterUrl: process.env.NEXT_PUBLIC_QUOTER_URL ?? 'http://localhost:8080',
  /** Default chain id for new sessions. */
  defaultChainId: Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID ?? '10143'),
};
