const cells = [
  {
    n: '01',
    t: 'Stale quotes',
    b: 'Constant-product curves price tokens at the last block, not the next one. LPs eat the spread; integrators inherit it.',
  },
  {
    n: '02',
    t: 'Toxic flow',
    b: 'Public mempools and predictable settlement leak alpha to searchers. Every swap pays the MEV tax.',
  },
  {
    n: '03',
    t: 'Unviable books',
    b: 'Limit-order books need cheap cancels. Cancels on EVM cost gas. Books on EVM never made sense.',
  },
  {
    n: '04',
    t: 'Now: Monad',
    b: '10k TPS, sub-second blocks, full EVM compatibility. Solana-class throughput meets the Solidity stack.',
  },
];

export function Problem() {
  return (
    <section className="problem section" id="problem" style={{ borderTop: 0 }}>
      <div className="container">
        <div className="row gap-3" style={{ marginBottom: 56, alignItems: 'baseline' }}>
          <span className="eyebrow">[ 01 ] The problem</span>
          <span className="mono" style={{ color: 'var(--bone-3)', fontSize: 11 }}>
            // EVM/L2 status quo
          </span>
        </div>
        <h2 className="h-display problem-headline">
          AMMs on EVM bleed value to <span className="strike">MEV</span>.
          <br />
          Order books are <em>too expensive</em> on-chain.
          <br />
          Solana <span style={{ color: 'var(--sodium)' }}>solved it</span>. Monad makes it
          <br />
          possible on EVM, for the first time.
        </h2>
        <div className="problem-grid">
          {cells.map((c) => (
            <div className="problem-cell" key={c.n}>
              <div className="problem-num">{c.n}</div>
              <div className="problem-title">{c.t}</div>
              <div className="problem-body">{c.b}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
