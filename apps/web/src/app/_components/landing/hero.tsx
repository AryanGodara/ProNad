'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { Icon } from '../icon';
import { Ticker } from './ticker';

/**
 * Hero canvas — 2D liquid distortion + flow-field particles, cursor-driven.
 * No WebGL deps; ~250 particles + a few radial gradients run cheap on a modern laptop
 * GPU. Reads the live --sodium CSS variable so a runtime theme change repaints next frame.
 */
function LiquidCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    let w = 0;
    let h = 0;
    let raf = 0;
    const mouse = { x: 0.5, y: 0.5 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    requestAnimationFrame(() => requestAnimationFrame(resize));
    resize();
    window.addEventListener('resize', resize);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const onMouse = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
    };
    window.addEventListener('mousemove', onMouse);

    const accentRgb = (): [number, number, number] => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--sodium').trim();
      const m = v.match(/#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);
      if (!m || !m[1] || !m[2] || !m[3]) return [198, 255, 61];
      return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
    };

    // Cheap pseudo-noise via summed sines — feels like a flow field
    const noise = (x: number, y: number, t: number) => {
      const a = Math.sin(x * 1.7 + t * 0.6) + Math.sin(y * 1.3 - t * 0.5);
      const b = Math.sin((x + y) * 0.9 + t * 0.4) * 0.7;
      const c = Math.sin((x - y * 0.6) * 2.1 - t * 0.3) * 0.4;
      return (a + b + c) * 0.25;
    };

    const t0 = performance.now();
    const draw = () => {
      if (!w || !h) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const t = (performance.now() - t0) / 1000;
      const [ar, ag, ab] = accentRgb();

      ctx.fillStyle = '#0A0A0B';
      ctx.fillRect(0, 0, w, h);

      const cx = mouse.x * w;
      const cy = mouse.y * h;

      // primary blob — follows cursor with lag
      const bx = w * 0.62 + Math.sin(t * 0.18) * 80;
      const by = h * 0.42 + Math.cos(t * 0.22) * 60;
      const dx = (cx - bx) * 0.18;
      const dy = (cy - by) * 0.18;
      const px = bx + dx;
      const py = by + dy;
      const grad = ctx.createRadialGradient(px, py, 0, px, py, Math.max(w, h) * 0.55);
      grad.addColorStop(0, `rgba(${ar},${ag},${ab},0.32)`);
      grad.addColorStop(0.4, `rgba(${ar},${ag},${ab},0.08)`);
      grad.addColorStop(1, 'rgba(10,10,11,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // secondary blob — slow opposite drift
      const bx2 = w * 0.18 + Math.cos(t * 0.13) * 70;
      const by2 = h * 0.72 + Math.sin(t * 0.17) * 50;
      const grad2 = ctx.createRadialGradient(bx2, by2, 0, bx2, by2, Math.max(w, h) * 0.4);
      grad2.addColorStop(0, `rgba(${ar},${ag},${ab},0.18)`);
      grad2.addColorStop(0.5, `rgba(${ar},${ag},${ab},0.04)`);
      grad2.addColorStop(1, 'rgba(10,10,11,0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, w, h);

      // ripple ring at cursor
      const rad = 120 + Math.sin(t * 2) * 8;
      const ring = ctx.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad);
      ring.addColorStop(0, 'rgba(0,0,0,0)');
      ring.addColorStop(0.85, `rgba(${ar},${ag},${ab},0.18)`);
      ring.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ring;
      ctx.fillRect(0, 0, w, h);

      // flow-field particles
      const N = 220;
      ctx.fillStyle = `rgba(${ar},${ag},${ab},0.55)`;
      for (let i = 0; i < N; i++) {
        const phase = i * 0.13;
        const baseX = ((i * 71) % 1000) / 1000;
        const baseY = ((i * 137) % 1000) / 1000;
        const nx = noise(baseX * 4, baseY * 4, t + phase);
        const ny = noise(baseX * 4 + 13, baseY * 4 + 7, t + phase);
        const px2 = baseX * w;
        const py2 = baseY * h;
        const ddx = cx - px2;
        const ddy = cy - py2;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        const pull = Math.max(0, 1 - dist / 280);
        const x = px2 + nx * 60 + ddx * pull * 0.18;
        const y = py2 + ny * 60 + ddy * pull * 0.18;
        const sz = 0.8 + (1 - baseY) * 1.6;
        ctx.fillRect(x, y, sz, sz);
      }

      // flow streaks
      ctx.strokeStyle = `rgba(${ar},${ag},${ab},0.18)`;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < 80; i++) {
        const baseX = ((i * 191) % 1000) / 1000;
        const baseY = ((i * 311) % 1000) / 1000;
        const phase = i * 0.21;
        const nx1 = noise(baseX * 3, baseY * 3, t + phase);
        const ny1 = noise(baseX * 3 + 11, baseY * 3 + 5, t + phase);
        const x = baseX * w + nx1 * 40;
        const y = baseY * h + ny1 * 40;
        const dirX = noise(baseX * 3, baseY * 3, t + phase + 0.3);
        const dirY = noise(baseX * 3 + 11, baseY * 3 + 5, t + phase + 0.3);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dirX * 22, y + dirY * 22);
        ctx.stroke();
      }

      // soft vignette
      const vg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.75);
      vg.addColorStop(0, 'rgba(10,10,11,0)');
      vg.addColorStop(1, 'rgba(10,10,11,0.7)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
      if (ro) ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="hero-canvas" aria-hidden />;
}

/**
 * Drifting outline shapes — Lando-style. The container element receives
 * --mx / --my CSS vars driven by mouse position; the shapes parallax against them.
 */
function HeroShapes() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      el.style.setProperty('--mx', x.toFixed(3));
      el.style.setProperty('--my', y.toFixed(3));
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);
  return (
    <div className="hero-shapes" ref={ref} aria-hidden>
      {/* Curve — inventory glyph */}
      <svg
        className="hs hs-1"
        viewBox="0 0 400 400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        style={{ width: 460 }}
      >
        <path d="M 30 360 Q 140 360 200 220 T 370 60" />
        <path d="M 30 380 Q 140 380 200 240 T 370 80" opacity="0.5" />
        <path d="M 30 340 Q 140 340 200 200 T 370 40" opacity="0.5" />
        <circle cx="200" cy="220" r="3" fill="currentColor" />
        <text
          x="200"
          y="395"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="9"
          fill="currentColor"
          textAnchor="middle"
          letterSpacing="2"
          opacity="0.6"
        >
          x · y = k
        </text>
      </svg>

      {/* Concentric — RFQ ring */}
      <svg
        className="hs hs-2"
        viewBox="0 0 400 400"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        style={{ width: 520 }}
      >
        <circle cx="200" cy="200" r="180" />
        <circle cx="200" cy="200" r="140" opacity="0.7" />
        <circle cx="200" cy="200" r="100" opacity="0.5" />
        <circle cx="200" cy="200" r="60" opacity="0.4" />
        <circle cx="200" cy="200" r="20" opacity="0.3" />
        <line x1="20" y1="200" x2="380" y2="200" opacity="0.3" strokeDasharray="2 4" />
        <line x1="200" y1="20" x2="200" y2="380" opacity="0.3" strokeDasharray="2 4" />
      </svg>

      {/* Square split — logo mark, big */}
      <svg
        className="hs hs-3"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        style={{ width: 340 }}
      >
        <rect x="10" y="10" width="180" height="180" />
        <path d="M 10 10 L 190 10 L 10 190 Z" fill="currentColor" opacity="0.5" />
        <path d="M 10 190 L 190 10" />
      </svg>

      {/* Waveform — signed quote */}
      <svg
        className="hs hs-4"
        viewBox="0 0 600 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
        style={{ width: 620 }}
      >
        <path d="M 0 100 L 60 100 L 80 60 L 110 140 L 140 80 L 170 120 L 200 100 L 260 100 L 280 70 L 310 130 L 340 90 L 370 110 L 400 100 L 600 100" />
        <text
          x="0"
          y="180"
          fontFamily="var(--font-jetbrains-mono)"
          fontSize="9"
          fill="currentColor"
          letterSpacing="3"
          opacity="0.5"
        >
          EIP-712 · 0x4f8a...
        </text>
      </svg>

      {/* Crosshair / target */}
      <svg
        className="hs hs-5"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        style={{ width: 220 }}
      >
        <circle cx="100" cy="100" r="80" />
        <circle cx="100" cy="100" r="40" />
        <circle cx="100" cy="100" r="3" fill="currentColor" />
        <line x1="0" y1="100" x2="200" y2="100" />
        <line x1="100" y1="0" x2="100" y2="200" />
      </svg>
    </div>
  );
}

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-grid" />
      <LiquidCanvas />
      <HeroShapes />
      <div className="grain" />
      <div className="hero-content">
        <div className="hero-meta">
          <span className="tag tag-live">Quoter v0.4.2</span>
          <span className="tag mono">Monad mainnet · queued</span>
        </div>
        <h1 className="h-display hero-headline h1">
          The market-making
          <br />
          layer Monad was
          <br />
          <span className="accent">built for.</span>
        </h1>
        <p className="hero-sub">
          ProNad is a proprietary AMM and RFQ quoter for Monad — sitting under aggregators,
          settling on-chain via signed quotes. EVM, finally fast enough.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/contact">
            Get integrated{' '}
            <span className="btn-arrow">
              <Icon name="arrow" size={14} />
            </span>
          </Link>
          <a className="btn btn-ghost" href="#flow">
            See how it works
          </a>
        </div>
      </div>
      <div className="hero-meta-side">
        <div className="hero-stat">
          <div className="hero-stat-num">
            ~14<span style={{ color: 'var(--bone-2)', fontSize: '18px' }}>ms</span>
          </div>
          <div className="hero-stat-label">Quote latency, target</div>
        </div>
        <div className="hair" style={{ width: 80 }} />
        <div className="hero-stat">
          <div className="hero-stat-num">3</div>
          <div className="hero-stat-label">Venue modes</div>
        </div>
        <div className="hair" style={{ width: 80 }} />
        <div className="hero-stat">
          <div className="hero-stat-num">
            0<span style={{ color: 'var(--bone-2)', fontSize: '18px' }}>bps</span>
          </div>
          <div className="hero-stat-label">MEV exposure on settle</div>
        </div>
      </div>
      <Ticker />
    </section>
  );
}
