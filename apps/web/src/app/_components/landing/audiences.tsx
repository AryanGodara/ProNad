'use client';

import Link from 'next/link';
import { useState } from 'react';

import { Icon } from '../icon';

type Tab = 'agg' | 'mm';

const data: Record<
  Tab,
  {
    headline: string;
    body: string;
    bullets: Array<{ n: string; t: string; b: string }>;
    cta: string;
  }
> = {
  agg: {
    headline: 'Route into ProNad. Quote in 14ms.',
    body: 'A drop-in RFQ endpoint compatible with the way you already source quotes. EIP-712-signed prices, atomic settlement, no held inventory on your side.',
    bullets: [
      { n: '01', t: 'One endpoint', b: 'POST /quote — pair, side, size. JSON in, signed quote out.' },
      { n: '02', t: 'Verifiable', b: 'Every quote carries a venue signature your contract can check.' },
      { n: '03', t: 'Coexists', b: 'Plugs into CoW solver, 1inch Pathfinder, Kyber Meta-DEX. Compete with the rest of the route.' },
      { n: '04', t: 'No surprises', b: 'Quote price = settle price. We eat the slippage if our model is wrong.' },
    ],
    cta: 'Read the integration guide',
  },
  mm: {
    headline: 'Bring inventory. Keep your edge.',
    body: 'Run your book the way you already do. Stream signed quotes through ExternalAccountVenue; settle on Monad with sub-second finality.',
    bullets: [
      { n: '01', t: 'Off-chain inventory', b: 'Your book stays where it is. We carry the on-chain plumbing.' },
      { n: '02', t: 'Signed-quote model', b: 'You sign, we route. Cancel-by-nonce, no gas to retract.' },
      { n: '03', t: 'No public mempool', b: 'Quotes settle through our contract. Nothing for searchers to front-run.' },
      { n: '04', t: 'Yours, exclusive', b: 'Run a private venue or share the book. Configurable per-pair.' },
    ],
    cta: 'Apply for venue access',
  },
};

export function Audiences() {
  const [tab, setTab] = useState<Tab>('agg');
  const d = data[tab];

  return (
    <section className="audiences section" id="audiences">
      <div className="container">
        <div className="aud-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              [ 04 ] For both sides
            </div>
            <h2 className="h-display h2">
              Two-sided
              <br />
              <span style={{ color: 'var(--bone-3)' }}>by design.</span>
            </h2>
          </div>
          <div className="aud-tabs">
            <button
              className={'aud-tab ' + (tab === 'agg' ? 'active' : '')}
              onClick={() => setTab('agg')}
            >
              For aggregators
            </button>
            <button
              className={'aud-tab ' + (tab === 'mm' ? 'active' : '')}
              onClick={() => setTab('mm')}
            >
              For market makers
            </button>
          </div>
        </div>
        <div className="aud-panel">
          <div>
            <div className="aud-panel-headline">{d.headline}</div>
            <p className="aud-panel-body">{d.body}</p>
            <div className="aud-panel-actions">
              <Link className="btn btn-primary" href="/contact">
                {d.cta}{' '}
                <span className="btn-arrow">
                  <Icon name="arrow" size={14} />
                </span>
              </Link>
              <Link className="btn btn-ghost" href="/api">
                API spec
              </Link>
            </div>
          </div>
          <div className="aud-bullets">
            {d.bullets.map((bl) => (
              <div className="aud-bullet" key={bl.n}>
                <div className="aud-bullet-num">{bl.n}</div>
                <div>
                  <div className="aud-bullet-t">{bl.t}</div>
                  <div className="aud-bullet-b">{bl.b}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
