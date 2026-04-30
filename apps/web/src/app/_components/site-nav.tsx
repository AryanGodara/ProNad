'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import { Icon, LogoMark } from './icon';

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className="nav"
      style={{ background: scrolled ? 'rgba(10,10,11,0.85)' : 'rgba(10,10,11,0.4)' }}
    >
      <div className="nav-inner">
        <Link href="/" className="logo">
          <LogoMark size={16} />
          <span>ProNad</span>
        </Link>
        <div className="nav-links">
          <Link className="nav-link" href="/#product">
            Product
          </Link>
          <Link className="nav-link" href="/#flow">
            How it works
          </Link>
          <Link className="nav-link" href="/api">
            API
          </Link>
          <Link className="nav-link" href="/docs">
            Docs
          </Link>
          <Link className="nav-link" href="/contact">
            Contact
          </Link>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="tag tag-live mono">RFQ live</span>
          <Link className="btn btn-ghost" href="/contact">
            Get access{' '}
            <span className="btn-arrow">
              <Icon name="arrow" size={14} />
            </span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
