type VizKind = 'pool' | 'external' | 'oracle';

function VenueViz({ kind }: { kind: VizKind }) {
  if (kind === 'pool') {
    return (
      <svg viewBox="0 0 240 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="pg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--sodium)" stopOpacity="0.4" />
            <stop offset="1" stopColor="var(--sodium)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 120 C 60 60, 120 60, 240 120 L 240 160 L 0 160 Z" fill="url(#pg)" />
        <path
          d="M0 120 C 60 60, 120 60, 240 120"
          stroke="var(--sodium)"
          strokeWidth="1.5"
          fill="none"
        />
        {[40, 80, 120, 160, 200].map((x) => (
          <line key={x} x1={x} y1={20} x2={x} y2={140} stroke="var(--ink-3)" strokeWidth="1" />
        ))}
        {[40, 80, 120, 160, 200].map((x, i) => {
          const y = 120 - Math.sin(((i + 1) / 6) * Math.PI) * 60;
          return <circle key={'c' + x} cx={x} cy={y} r="2.5" fill="var(--bone)" />;
        })}
        <text
          x="8"
          y="14"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="9"
          fill="var(--bone-3)"
        >
          x · y = k + δ(t)
        </text>
      </svg>
    );
  }
  if (kind === 'external') {
    return (
      <svg viewBox="0 0 240 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <rect x="20" y="60" width="60" height="40" fill="none" stroke="var(--bone-3)" strokeWidth="1" />
        <text
          x="50"
          y="84"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="10"
          fill="var(--bone-2)"
          textAnchor="middle"
        >
          MM
        </text>
        <rect
          x="160"
          y="60"
          width="60"
          height="40"
          fill="none"
          stroke="var(--sodium)"
          strokeWidth="1.5"
        />
        <text
          x="190"
          y="84"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="10"
          fill="var(--sodium)"
          textAnchor="middle"
        >
          VAULT
        </text>
        <path
          d="M80 80 L 160 80"
          stroke="var(--sodium)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <path
          d="M155 76 L 160 80 L 155 84"
          fill="none"
          stroke="var(--sodium)"
          strokeWidth="1"
        />
        <text
          x="120"
          y="72"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="9"
          fill="var(--bone-2)"
          textAnchor="middle"
        >
          signed quote
        </text>
        <circle cx="120" cy="80" r="2.5" fill="var(--terminal)" />
        <line x1="20" y1="120" x2="220" y2="120" stroke="var(--ink-3)" />
        <text
          x="20"
          y="138"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="9"
          fill="var(--bone-3)"
        >
          off-chain inventory · on-chain settlement
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 160" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <circle cx="120" cy="80" r="44" fill="none" stroke="var(--sodium)" strokeWidth="1.5" />
      <circle
        cx="120"
        cy="80"
        r="28"
        fill="none"
        stroke="var(--ink-4)"
        strokeWidth="1"
        strokeDasharray="2 4"
      />
      <circle cx="120" cy="80" r="3" fill="var(--sodium)" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const r = 44;
        const rad = (deg * Math.PI) / 180;
        const x = 120 + Math.cos(rad) * r;
        const y = 80 + Math.sin(rad) * r;
        return <circle key={deg} cx={x} cy={y} r="2.5" fill="var(--bone)" />;
      })}
      <text
        x="120"
        y="146"
        fontFamily="var(--font-jetbrains-mono)"
        fontSize="9"
        fill="var(--bone-3)"
        textAnchor="middle"
      >
        price = f(oracle, σ, depth)
      </text>
    </svg>
  );
}

const venues: Array<{
  num: string;
  title: string;
  tagline: string;
  viz: VizKind;
  meta: Array<[string, string]>;
}> = [
  {
    num: '01 · Venue',
    title: 'PoolVenue',
    tagline: 'On-chain inventory, off-chain pricing curves. Drop-in for AMM-style flow.',
    viz: 'pool',
    meta: [
      ['Settlement', 'Atomic'],
      ['Pricing', 'Curve + skew'],
      ['Inventory', 'On-chain'],
      ['Cancels', 'Free'],
    ],
  },
  {
    num: '02 · Venue',
    title: 'ExternalAccountVenue',
    tagline: 'Signed quotes from professional MMs. Off-chain inventory, on-chain settle.',
    viz: 'external',
    meta: [
      ['Settlement', 'Signed'],
      ['Pricing', 'MM book'],
      ['Inventory', 'Off-chain'],
      ['Latency', '~14ms'],
    ],
  },
  {
    num: '03 · Venue',
    title: 'OracleVenue',
    tagline: 'Oracle-anchored pricing for long-tail and stable pairs. Capital-efficient.',
    viz: 'oracle',
    meta: [
      ['Settlement', 'Atomic'],
      ['Pricing', 'Oracle ± σ'],
      ['Inventory', 'Vault'],
      ['Pairs', 'Long-tail'],
    ],
  },
];

export function Venues() {
  return (
    <section className="venues section" id="product">
      <div className="container">
        <div className="venues-head">
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              [ 02 ] What&apos;s in the box
            </div>
            <h2 className="h-display h2">
              Three modes of liquidity.
              <br />
              <span style={{ color: 'var(--bone-3)' }}>One settlement layer.</span>
            </h2>
          </div>
          <div className="body" style={{ maxWidth: 320 }}>
            Each venue exposes the same RFQ surface. Aggregators integrate once; we route
            quote-by-quote to the right venue.
          </div>
        </div>
        <div className="venues-grid">
          {venues.map((v) => (
            <div className="venue" key={v.title}>
              <div className="venue-num">{v.num}</div>
              <div className="venue-title">{v.title}</div>
              <div className="venue-tagline">{v.tagline}</div>
              <div className="venue-viz">
                <VenueViz kind={v.viz} />
              </div>
              <div className="venue-meta">
                {v.meta.map(([k, val]) => (
                  <span key={k} style={{ display: 'contents' }}>
                    <span className="venue-meta-key">{k}</span>
                    <span className="venue-meta-val">{val}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
