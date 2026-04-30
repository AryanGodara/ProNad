import Link from 'next/link';

import { Icon, LogoMark } from '../icon';

export function SiteFooter() {
  return (
    <>
      <section className="foot-cta" id="contact-cta">
        <div className="container">
          <div className="eyebrow" style={{ marginBottom: 32 }}>
            [ 08 ] Take the next step
          </div>
          <h2 className="h-display foot-h">
            Read the docs.
            <br />
            <span className="accent">Or talk to us.</span>
          </h2>
          <div className="foot-actions">
            <Link className="btn btn-primary" href="/docs">
              Read the docs{' '}
              <span className="btn-arrow">
                <Icon name="arrow" size={14} />
              </span>
            </Link>
            <a className="btn btn-ghost" href="mailto:hello@pronad.xyz">
              hello@pronad.xyz
            </a>
          </div>
        </div>
      </section>
      <footer className="foot">
        <div className="container">
          <div className="foot-cols">
            <div className="foot-col">
              <Link href="/" className="logo" style={{ marginBottom: 20 }}>
                <LogoMark size={16} />
                <span>ProNad</span>
              </Link>
              <p className="body" style={{ maxWidth: 320, fontSize: 13 }}>
                A market-making liquidity primitive for Monad. RFQ + signed settlement. Built
                for aggregators and professional MMs.
              </p>
            </div>
            <div className="foot-col">
              <h4>Product</h4>
              <a href="/#flow">How it works</a>
              <a href="/#product">Venues</a>
              <Link href="/api">API</Link>
              <a href="/#latency">Latency</a>
            </div>
            <div className="foot-col">
              <h4>Resources</h4>
              <Link href="/docs">Docs</Link>
              <a href="#">Whitepaper</a>
              <a href="#">Changelog</a>
              <a href="#">Status</a>
            </div>
            <div className="foot-col">
              <h4>Company</h4>
              <Link href="/contact">Contact</Link>
              <a
                href="https://x.com/pronad_xyz"
                target="_blank"
                rel="noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Icon name="x" size={12} /> @pronad
              </a>
              <a
                href="https://github.com/pronad"
                target="_blank"
                rel="noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Icon name="github" size={12} /> github
              </a>
              <a href="mailto:hello@pronad.xyz">hello@pronad.xyz</a>
            </div>
          </div>
          <div className="foot-bottom">
            <span>© 2026 PRONAD LABS · ALL VOLUMES NOTIONAL · NOT INVESTMENT ADVICE</span>
            <span>BUILT FOR MONAD · v0.4.2</span>
          </div>
        </div>
      </footer>
    </>
  );
}
