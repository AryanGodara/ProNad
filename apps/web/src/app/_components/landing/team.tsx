import Link from 'next/link';

import { Icon } from '../icon';

export function Team() {
  return (
    <section className="team" id="team">
      <div className="container">
        <div className="team-grid">
          <div className="team-sig">
            <div className="team-sig-stripes" />
            <svg
              style={{ position: 'absolute', inset: 0, margin: 'auto', width: '60%', height: 'auto' }}
              viewBox="0 0 200 200"
              fill="none"
            >
              <rect x="40" y="40" width="120" height="120" stroke="var(--sodium)" strokeWidth="1.5" />
              <path d="M40 160 L 160 40" stroke="var(--bone)" strokeWidth="1" />
              <path d="M40 100 L 100 40 M 100 160 L 160 100" stroke="var(--bone)" strokeWidth="0.5" />
              <text
                x="100"
                y="190"
                fontFamily="var(--font-jetbrains-mono)"
                fontSize="9"
                fill="var(--bone-2)"
                textAnchor="middle"
                letterSpacing="2"
              >
                PRONAD · 0x01
              </text>
            </svg>
            <div className="team-sig-label">Signature graphic · v1</div>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 24 }}>
              [ 07 ] The team
            </div>
            <h2 className="h-display team-headline">
              Trading desk DNA.
              <br />
              Smart-contract craft.
            </h2>
            <p className="team-body">
              We&apos;ve built market-making systems at prop desks and shipped settlement
              contracts that have handled real volume. We&apos;re not here for the narrative;
              we&apos;re here because Monad finally gives us an EVM where the math works.
              The team is small, senior, and shipping.
            </p>
            <div className="row gap-3" style={{ marginTop: 32 }}>
              <Link className="btn btn-ghost" href="/contact">
                Talk to founders{' '}
                <span className="btn-arrow">
                  <Icon name="arrow" size={14} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
