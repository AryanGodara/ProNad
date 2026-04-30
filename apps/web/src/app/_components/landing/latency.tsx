'use client';

import { useEffect, useRef, useState } from 'react';

const rows = [
  { name: 'ProNad on Monad', sub: 'RFQ + signed settle', ms: 14, max: 600, kind: 'sodium' as const },
  { name: 'SolFi-class', sub: 'Solana proprietary AMM', ms: 22, max: 600, kind: 'terminal' as const },
  { name: 'Hashflow on EVM', sub: 'RFQ, mainnet', ms: 180, max: 600, kind: 'gray' as const },
  { name: 'Uniswap v3', sub: 'Ethereum mainnet', ms: 540, max: 600, kind: 'gray' as const },
];

export function Latency() {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setArmed(true);
      },
      { threshold: 0.3 },
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section className="latency" id="latency" ref={ref}>
      <div className="container">
        <div className="latency-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              [ 05 ] Speed
            </div>
            <h2 className="h-display h2">
              Quote-to-fill,
              <br />
              <span style={{ color: 'var(--bone-3)' }}>head-to-head.</span>
            </h2>
          </div>
          <div className="body" style={{ maxWidth: 320 }}>
            End-to-end median, includes RFQ roundtrip + settle inclusion. Numbers are honest
            estimates; sources in tooltips.
          </div>
        </div>
        <div className="latency-rail">
          {rows.map((r, i) => {
            const w = armed ? `${(r.ms / r.max) * 100}%` : '0%';
            const fillCls = r.kind === 'sodium' ? '' : r.kind === 'terminal' ? 'terminal' : 'gray';
            return (
              <div className="latency-row" key={r.name}>
                <div className="latency-name">
                  {r.name}
                  <span className="sub">{r.sub}</span>
                </div>
                <div className="latency-bar">
                  <div
                    className={'latency-fill ' + fillCls}
                    style={{ width: w, transitionDelay: i * 0.1 + 's' }}
                  />
                </div>
                <div className="latency-num">
                  {r.ms}
                  <span className="unit">ms</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mono" style={{ color: 'var(--bone-3)', fontSize: 11, marginTop: 24 }}>
          * Median over a 1k-quote sample. Settle time excludes user-side wallet UX.
        </div>
      </div>
    </section>
  );
}
