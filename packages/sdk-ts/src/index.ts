/**
 * @pronad/sdk — integrator-facing TypeScript client.
 *
 * Two surfaces:
 *   - PronadClient.requestQuote()  — POST /v1/rfq, returns SignedQuote
 *   - PronadClient.executeQuote()  — submit settleRFQ on-chain via viem WalletClient
 *
 * Designed to be the only thing aggregators import. Internals (zod schemas, ABIs) stay
 * here so changes are versioned, not copy-pasted across consumers.
 */

import {
  rfqRequestSchema,
  signedQuoteSchema,
  type RfqRequest,
  type SignedQuote,
} from '@pronad/shared-types';
import {
  type Address,
  type Hash,
  type Hex,
  type WalletClient,
  type PublicClient,
  encodeAbiParameters,
  parseAbi,
  parseAbiParameters,
} from 'viem';

/* -------------------------------------------------------------------------- */
/* ABI                                                                         */
/* -------------------------------------------------------------------------- */

/** Minimal ABI for `settleRFQ`. We avoid pulling the full artifact so the SDK ships
 *  in <50KB gzipped. */
export const settlementAbi = parseAbi([
  'function settleRFQ((address,address,address,address,address,uint256,uint256,uint256,uint256) quote, bytes calldata signature) external',
  'function nonceUsed(address signer, uint256 nonce) view returns (bool)',
  'function domainSeparator() view returns (bytes32)',
  'event Settled(address indexed venue, address indexed signer, address indexed trader, address baseToken, address quoteToken, uint256 baseAmount, uint256 quoteAmount, uint256 nonce)',
]);

export const erc20Abi = parseAbi([
  'function approve(address spender, uint256 amount) returns (bool)',
  'function balanceOf(address) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
]);

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export interface PronadClientConfig {
  /** Base URL for the quoter. e.g. https://quoter.pronad.xyz */
  quoterUrl: string;
  /** Address of the deployed PronadSettlement contract on the target chain. */
  settlementAddress: Address;
  /** Optional fetch override (Node ≥18 / Bun supply native fetch). */
  fetch?: typeof fetch;
}

export class PronadClient {
  readonly config: PronadClientConfig;
  private readonly fetchFn: typeof fetch;

  constructor(config: PronadClientConfig) {
    this.config = config;
    this.fetchFn = config.fetch ?? globalThis.fetch;
    if (!this.fetchFn) {
      throw new Error('PronadClient: no fetch available; pass config.fetch on Node <18');
    }
  }

  /** Request a signed quote from the quoter. Validates the response shape with zod;
   *  drops connections that produce malformed payloads. */
  async requestQuote(req: RfqRequest): Promise<SignedQuote> {
    const parsed = rfqRequestSchema.parse(req);
    const url = `${this.config.quoterUrl.replace(/\/$/, '')}/v1/rfq`;
    const res = await this.fetchFn(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify(parsed),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`pronad quoter ${res.status}: ${text}`);
    }
    const json: unknown = await res.json();
    return signedQuoteSchema.parse(json);
  }

  /** Submit a previously-signed quote on-chain. Trader MUST have already approved
   *  `config.settlementAddress` for `quote.baseAmount` of `quote.baseToken`. */
  async executeQuote(args: {
    walletClient: WalletClient;
    publicClient: PublicClient;
    signed: SignedQuote;
  }): Promise<Hash> {
    const { walletClient, publicClient, signed } = args;
    const account = walletClient.account;
    if (!account) throw new Error('walletClient.account is required to execute');

    const tuple = [
      signed.quote.venue as Address,
      signed.quote.externalAccount as Address,
      signed.quote.trader as Address,
      signed.quote.baseToken as Address,
      signed.quote.quoteToken as Address,
      BigInt(signed.quote.baseAmount),
      BigInt(signed.quote.quoteAmount),
      BigInt(signed.quote.nonce),
      BigInt(signed.quote.expiry),
    ] as const;

    const { request } = await publicClient.simulateContract({
      address: this.config.settlementAddress,
      abi: settlementAbi,
      functionName: 'settleRFQ',
      args: [tuple, signed.signature as Hex],
      account,
    });
    return walletClient.writeContract(request);
  }

  /** Convenience: pre-approve the settlement contract for a base-token amount. */
  async approveSettlement(args: {
    walletClient: WalletClient;
    token: Address;
    amount: bigint;
  }): Promise<Hash> {
    const { walletClient, token, amount } = args;
    const account = walletClient.account;
    if (!account) throw new Error('walletClient.account is required');
    return walletClient.writeContract({
      address: token,
      abi: erc20Abi,
      functionName: 'approve',
      args: [this.config.settlementAddress, amount],
      account,
      chain: walletClient.chain ?? null,
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

/** Encode an RfqQuote tuple in the order PronadSettlement.settleRFQ expects.
 *  Useful when integrators want to build the calldata themselves. */
export function encodeQuoteTuple(quote: SignedQuote['quote']): Hex {
  return encodeAbiParameters(
    parseAbiParameters('(address,address,address,address,address,uint256,uint256,uint256,uint256)'),
    [
      [
        quote.venue as Address,
        quote.externalAccount as Address,
        quote.trader as Address,
        quote.baseToken as Address,
        quote.quoteToken as Address,
        BigInt(quote.baseAmount),
        BigInt(quote.quoteAmount),
        BigInt(quote.nonce),
        BigInt(quote.expiry),
      ],
    ],
  );
}

export type { RfqQuote, RfqRequest, SignedQuote, PriceLevel } from '@pronad/shared-types';
export { PRONAD_DOMAIN, RFQ_QUOTE_TYPES } from '@pronad/shared-types';
