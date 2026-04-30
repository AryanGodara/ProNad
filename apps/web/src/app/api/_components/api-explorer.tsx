'use client';

import { useState } from 'react';

import { env } from '@/../lib/env';

const DEFAULT_REQUEST = {
  baseToken: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
  quoteToken: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
  trader: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
  chainId: 10143,
  baseAmount: '1000000000000000000',
};

/**
 * Minimal API explorer. Type strict, no `any`. Renders the three integration shapes
 * (curl, TS-via-SDK, raw fetch) and a live request panel that proxies to the quoter
 * configured via NEXT_PUBLIC_QUOTER_URL.
 */
export function ApiExplorer() {
  const [body, setBody] = useState(JSON.stringify(DEFAULT_REQUEST, null, 2));
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const send = async () => {
    setLoading(true);
    setError('');
    setResponse('');
    try {
      const parsed: unknown = JSON.parse(body);
      const res = await fetch(`${env.quoterUrl}/v1/rfq`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(parsed),
      });
      const text = await res.text();
      const formatted = formatJson(text);
      setResponse(`HTTP ${res.status}\n\n${formatted}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-2">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-400">Request</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          spellCheck={false}
          rows={14}
          className="block w-full rounded-md border border-white/5 bg-black/40 p-4 font-mono text-sm text-zinc-100 focus:border-violet-400 focus:outline-none"
        />
        <button
          onClick={send}
          disabled={loading}
          className="rounded-md bg-violet-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-400 disabled:opacity-50"
        >
          {loading ? 'Requesting…' : `POST ${env.quoterUrl}/v1/rfq`}
        </button>
      </div>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-zinc-400">Response</label>
        <pre className="min-h-[16rem] overflow-auto rounded-md border border-white/5 bg-black/40 p-4 font-mono text-xs text-zinc-100">
          {error ? `error: ${error}` : response || '// click POST to send'}
        </pre>
      </div>
    </div>
  );
}

function formatJson(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}
