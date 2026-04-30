export const metadata = {
  title: 'Docs · ProNad',
  description: 'Integration guides for aggregators and market makers.',
};

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Docs</h1>
      <p className="mt-4 max-w-2xl text-zinc-400">
        Integration guides. v1 is hand-written; we will switch to MDX-rendered content
        (next-mdx-remote / Contentlayer) once we have more than three sections.
      </p>

      <div className="mt-12 space-y-12">
        <Section
          id="aggregators"
          title="For aggregators"
          body={
            <>
              <p>
                ProNad is a drop-in RFQ source. The integration is two HTTP calls:
              </p>
              <ol className="ml-6 list-decimal space-y-2 marker:text-violet-400">
                <li>
                  <code>POST /v1/rfq</code> with{' '}
                  <code>(baseToken, quoteToken, baseAmount, trader, chainId)</code>.
                </li>
                <li>
                  We respond with a signed quote. Submit it via the trader&apos;s wallet:{' '}
                  <code>PronadSettlement.settleRFQ(quote, signature)</code>.
                </li>
              </ol>
              <p>
                Trader must have approved <code>PronadSettlement</code> for the base
                token amount before submission. Permit-based flows arrive in v2.
              </p>
            </>
          }
        />

        <Section
          id="market-makers"
          title="For market makers"
          body={
            <>
              <p>
                Two ways to provide inventory to ProNad:
              </p>
              <ul className="ml-6 list-disc space-y-2 marker:text-violet-400">
                <li>
                  <strong>External account venue.</strong> Keep inventory in your own
                  EOA. Grant ERC-20 allowance to your venue contract. The same account
                  can collateralize multiple pairs — most capital-efficient.
                </li>
                <li>
                  <strong>Pool venue (v2).</strong> Deposit both sides into a 4626 vault.
                  Useful when you want LPs other than yourself to participate.
                </li>
              </ul>
              <p>
                Quotes are signed off-chain by an EOA you control. Rotate keys via
                <code> ExternalAccountVenue.setSigner(...)</code>; the registry does not
                need to be touched.
              </p>
            </>
          }
        />

        <Section
          id="signed-quote"
          title="Signed quote schema"
          body={
            <>
              <p>EIP-712 typed data. Domain:</p>
              <pre className="rounded-md border border-white/5 bg-black/40 p-4 font-mono text-xs">{`{
  name: "Pronad",
  version: "1",
  chainId: <network>,
  verifyingContract: <PronadSettlement>
}`}</pre>
              <p>
                Type <code>RFQQuote</code>:
              </p>
              <pre className="rounded-md border border-white/5 bg-black/40 p-4 font-mono text-xs">{`address venue
address externalAccount
address trader
address baseToken
address quoteToken
uint256 baseAmount
uint256 quoteAmount
uint256 nonce
uint256 expiry`}</pre>
              <p>
                The complete TypeScript view (zod-validated) lives in{' '}
                <code>@pronad/shared-types</code>; the Rust mirror lives in{' '}
                <code>services/quoter/src/types.rs</code>.
              </p>
            </>
          }
        />

        <Section
          id="contracts"
          title="Contract addresses"
          body={
            <p className="text-zinc-400">
              Monad testnet deployment record: <code>contracts/deployments/monad-testnet.json</code>.
              Mainnet TBD.
            </p>
          }
        />
      </div>
    </div>
  );
}

function Section({ id, title, body }: { id: string; title: string; body: React.ReactNode }) {
  return (
    <section id={id} className="space-y-4">
      <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
      <div className="space-y-4 text-sm leading-7 text-zinc-300">{body}</div>
    </section>
  );
}
