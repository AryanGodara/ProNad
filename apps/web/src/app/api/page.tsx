import { ApiExplorer } from './_components/api-explorer';

export const metadata = {
  title: 'API · ProNad',
  description: 'Live RFQ API explorer — request a signed quote against the local quoter.',
};

export default function ApiPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <header className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">RFQ API</h1>
        <p className="max-w-2xl text-zinc-400">
          POST a quote request to <code className="font-mono text-violet-400">/v1/rfq</code> and get
          back an EIP-712 signed quote ready to submit on-chain. The playground below talks
          to whatever URL is configured in <code className="font-mono">NEXT_PUBLIC_QUOTER_URL</code>.
        </p>
      </header>

      <ApiExplorer />

      <section className="mt-16 space-y-6">
        <h2 className="text-2xl font-medium">Endpoints</h2>
        <Endpoint
          method="POST"
          path="/v1/rfq"
          description="Request a signed quote for (baseToken, quoteToken, amount, trader)."
        />
        <Endpoint
          method="GET"
          path="/v1/levels"
          description="Indicative price levels per pair, for routing pre-filter. Not signed."
        />
        <Endpoint method="GET" path="/health" description="Liveness probe." />
        <Endpoint
          method="WS"
          path="/v1/maker"
          description="Maker channel — push price levels, receive fill notifications. Available in v2."
        />
        <Endpoint
          method="WS"
          path="/v1/taker"
          description="Taker channel — subscribe to live levels. Available in v2."
        />
      </section>
    </div>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  const tone =
    method === 'POST'
      ? 'bg-emerald-500/10 text-emerald-400'
      : method === 'WS'
        ? 'bg-amber-500/10 text-amber-400'
        : 'bg-sky-500/10 text-sky-400';
  return (
    <div className="flex items-start gap-4 rounded-md border border-white/5 bg-white/[0.02] p-4">
      <span className={`rounded px-2 py-1 font-mono text-xs ${tone}`}>{method}</span>
      <div className="flex-1">
        <code className="font-mono text-sm">{path}</code>
        <p className="mt-1 text-sm text-zinc-400">{description}</p>
      </div>
    </div>
  );
}
