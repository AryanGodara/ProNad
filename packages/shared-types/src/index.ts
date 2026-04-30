/**
 * @pronad/shared-types
 *
 * Canonical wire-type definitions for the ProNad RFQ API. Imported by:
 *   - apps/web (frontend, /api explorer + /docs)
 *   - packages/sdk-ts (the integrator-facing TS client)
 *
 * Mirrors `services/quoter/src/types.rs`. When you change a schema here, change it there
 * in the SAME PR. CI will fail otherwise once we wire typeshare-based codegen in v2.
 *
 * Each type ships with a zod schema for runtime validation at API boundaries — the SDK
 * always validates server responses, never trusts shape.
 */

import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/* Primitives                                                                 */
/* -------------------------------------------------------------------------- */

/** Hex 0x-prefixed Ethereum address. Validated, not just typed. */
export const addressSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{40}$/, 'must be a 0x-prefixed 20-byte hex address');

/** uint256 wire format: arbitrary-length decimal string. JSON cannot carry uint256
 *  natively (Number is f64), so the API uses strings. */
export const uint256Schema = z
  .string()
  .regex(/^\d+$/, 'uint256 must be a decimal-string integer');

/** 0x-prefixed hex bytes. */
export const bytesSchema = z.string().regex(/^0x([a-fA-F0-9]{2})*$/);

/** 0x-prefixed 32-byte hash. */
export const b256Schema = z.string().regex(/^0x[a-fA-F0-9]{64}$/);

/* -------------------------------------------------------------------------- */
/* RFQ                                                                        */
/* -------------------------------------------------------------------------- */

/** EIP-712 typed RFQ quote. Field order matches `RFQ_QUOTE_TYPEHASH` in
 *  `contracts/src/PronadEIP712.sol`. Re-ordering fields breaks the typehash silently. */
export const rfqQuoteSchema = z.object({
  venue: addressSchema,
  externalAccount: addressSchema,
  trader: addressSchema,
  baseToken: addressSchema,
  quoteToken: addressSchema,
  baseAmount: uint256Schema,
  quoteAmount: uint256Schema,
  nonce: uint256Schema,
  expiry: uint256Schema,
});
export type RfqQuote = z.infer<typeof rfqQuoteSchema>;

/** Aggregator-facing request body for `POST /v1/rfq`. */
export const rfqRequestSchema = z
  .object({
    baseToken: addressSchema,
    quoteToken: addressSchema,
    trader: addressSchema,
    chainId: z.number().int().nonnegative(),
    baseAmount: uint256Schema.optional(),
    quoteAmount: uint256Schema.optional(),
  })
  .refine((r) => r.baseAmount != null || r.quoteAmount != null, {
    message: 'must specify either baseAmount or quoteAmount',
  });
export type RfqRequest = z.infer<typeof rfqRequestSchema>;

/** Server response: the typed quote + signature ready to submit on-chain. */
export const signedQuoteSchema = z.object({
  quote: rfqQuoteSchema,
  signature: bytesSchema,
  digest: b256Schema,
  quoteId: z.string().min(1),
});
export type SignedQuote = z.infer<typeof signedQuoteSchema>;

/* -------------------------------------------------------------------------- */
/* Levels                                                                     */
/* -------------------------------------------------------------------------- */

/** Indicative price level — best-effort, NOT signed. Use for routing pre-filter only. */
export const priceLevelSchema = z.object({
  baseToken: addressSchema,
  quoteToken: addressSchema,
  bid: z.string(),
  ask: z.string(),
  maxBaseAmount: uint256Schema,
  maxQuoteAmount: uint256Schema,
  timestampMs: z.number().int().nonnegative(),
});
export type PriceLevel = z.infer<typeof priceLevelSchema>;

/* -------------------------------------------------------------------------- */
/* Errors                                                                     */
/* -------------------------------------------------------------------------- */

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

/** Server error envelope: { error: { code, message } }. */
export const apiErrorEnvelopeSchema = z.object({ error: apiErrorSchema });
export type ApiErrorEnvelope = z.infer<typeof apiErrorEnvelopeSchema>;

/* -------------------------------------------------------------------------- */
/* EIP-712 type definition (shared with viem's signTypedData)                 */
/* -------------------------------------------------------------------------- */

/** The exact EIP-712 type record viem / ethers expects to verify the signature.
 *  Centralized here so frontends, SDK clients, and tests can't drift from the contract. */
export const RFQ_QUOTE_TYPES = {
  RFQQuote: [
    { name: 'venue', type: 'address' },
    { name: 'externalAccount', type: 'address' },
    { name: 'trader', type: 'address' },
    { name: 'baseToken', type: 'address' },
    { name: 'quoteToken', type: 'address' },
    { name: 'baseAmount', type: 'uint256' },
    { name: 'quoteAmount', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
    { name: 'expiry', type: 'uint256' },
  ],
} as const;

export const PRONAD_DOMAIN = {
  name: 'Pronad',
  version: '1',
} as const;
