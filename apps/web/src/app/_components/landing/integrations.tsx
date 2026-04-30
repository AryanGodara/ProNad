import Link from 'next/link';

type IntegrationItem =
  | { name: string; status: string; cta?: false }
  | { name: string; cta: true };

const items: IntegrationItem[] = [
  { name: 'CoW Swap', status: 'in design' },
  { name: '1inch', status: 'queued' },
  { name: 'KyberSwap', status: 'queued' },
  { name: 'OpenOcean', status: 'queued' },
  { name: 'Monad-native DEX', status: 'design partner' },
  { name: 'Be the next', cta: true },
];

export function Integrations() {
  return (
    <section className="integrations section" id="integrations">
      <div className="container">
        <div className="row gap-3" style={{ alignItems: 'baseline', marginBottom: 24 }}>
          <span className="eyebrow">[ 06 ] Integrations</span>
          <span className="mono" style={{ color: 'var(--bone-3)', fontSize: 11 }}>
            // route in, settle out
          </span>
        </div>
        <h2 className="h-display h2">
          Aggregators we&apos;ll be
          <br />
          <span style={{ color: 'var(--bone-3)' }}>routing under.</span>
        </h2>
        <div className="int-grid">
          {items.map((it) =>
            'cta' in it && it.cta ? (
              <Link key={it.name} href="/contact" className="int-cell int-cta">
                <strong>Be the next →</strong>
                <span>aggregator partnership</span>
              </Link>
            ) : (
              <div key={it.name} className="int-cell">
                <span>{it.name}</span>
                <span className="soon">{'status' in it ? it.status.toUpperCase() : ''}</span>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
