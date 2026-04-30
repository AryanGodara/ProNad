'use client';

import { useEffect, useRef } from 'react';

/**
 * RFQ packet flow — discrete labeled rectangles travel between three actor cards
 * (Aggregator → ProNad → MM → back). Cycles every 4 seconds.
 */
function RFQFlowCanvas() {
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

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const accentRgb = (): [number, number, number] => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--sodium').trim();
      const m = v.match(/#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);
      return m && m[1] && m[2] && m[3]
        ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
        : [198, 255, 61];
    };

    const PERIOD = 4.0;
    const schedule = [
      { label: 'QUOTE', start: 0.0, dur: 0.9, from: 'left', to: 'center', terminal: false },
      { label: 'RFQ', start: 0.1, dur: 0.9, from: 'center', to: 'right', terminal: false },
      { label: 'PRICE', start: 1.1, dur: 0.9, from: 'right', to: 'center', terminal: true },
      { label: 'SIGNED', start: 1.3, dur: 0.9, from: 'center', to: 'left', terminal: true },
      { label: 'SETTLE', start: 2.5, dur: 1.2, from: 'left', to: 'right', terminal: false },
    ] as const;

    const t0 = performance.now();
    const draw = () => {
      const elapsed = ((performance.now() - t0) / 1000) % PERIOD;
      const [ar, ag, ab] = accentRgb();
      ctx.clearRect(0, 0, w, h);

      const yMid = h / 2;
      const xL = w * 0.08 + 220;
      const xR = w * 0.92 - 220;
      const xC = w / 2;
      const xs: Record<'left' | 'center' | 'right', number> = { left: xL, center: xC, right: xR };

      // baseline rail
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xL, yMid);
      ctx.lineTo(xR, yMid);
      ctx.stroke();
      // tick marks every 80px
      for (let x = xL; x <= xR; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, yMid - 4);
        ctx.lineTo(x, yMid + 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.stroke();
      }
      [xL, xC, xR].forEach((x) => {
        ctx.beginPath();
        ctx.arc(x, yMid, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ar},${ag},${ab},0.5)`;
        ctx.fill();
      });

      schedule.forEach((pkt) => {
        const t = elapsed - pkt.start;
        if (t < 0 || t > pkt.dur) return;
        const p = t / pkt.dur;
        const ep = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const xa = xs[pkt.from];
        const xb = xs[pkt.to];
        const x = xa + (xb - xa) * ep;
        const arc = Math.sin(p * Math.PI) * 22;
        const y = yMid - arc;

        const pktW = 64;
        const pktH = 18;
        const cr = pkt.terminal ? [184, 255, 58] : [ar, ag, ab];
        // glow
        const glow = ctx.createRadialGradient(x, y, 0, x, y, 50);
        glow.addColorStop(0, `rgba(${cr[0]},${cr[1]},${cr[2]},0.35)`);
        glow.addColorStop(1, `rgba(${cr[0]},${cr[1]},${cr[2]},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(x - 50, y - 50, 100, 100);
        // body
        ctx.fillStyle = `rgba(${cr[0]},${cr[1]},${cr[2]},0.95)`;
        ctx.fillRect(x - pktW / 2, y - pktH / 2, pktW, pktH);
        // label
        ctx.fillStyle = 'rgba(10,10,11,1)';
        ctx.font = '600 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pkt.label, x, y + 0.5);

        // dotted trail
        ctx.strokeStyle = `rgba(${cr[0]},${cr[1]},${cr[2]},0.25)`;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(xa, yMid);
        for (let s = 0; s <= 20; s++) {
          const ss = (s / 20) * p;
          const ex = xa + (xb - xa) * (ss < 0.5 ? 2 * ss * ss : 1 - Math.pow(-2 * ss + 2, 2) / 2);
          const ey = yMid - Math.sin(ss * Math.PI) * 22;
          ctx.lineTo(ex, ey);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      });

      const phase =
        elapsed < 1.0
          ? 'PHASE · QUOTE REQUEST'
          : elapsed < 2.2
            ? 'PHASE · QUOTE SIGNED'
            : 'PHASE · SETTLE ON-CHAIN';
      ctx.fillStyle = 'rgba(154,150,141,0.7)';
      ctx.font = '500 10px JetBrains Mono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(phase, xC, yMid + 56);

      raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="flow-canvas" aria-hidden />;
}

const steps = [
  {
    n: '01',
    t: 'Quote request',
    b: 'Aggregator hits /quote with pair, side, size. We respond in ~14ms with a signed price + nonce.',
  },
  {
    n: '02',
    t: 'Sign',
    b: 'Quote is EIP-712-signed by the venue. Aggregator can verify, cache, or pass to the user.',
  },
  {
    n: '03',
    t: 'Settle',
    b: 'User submits the signed quote on-chain. Settlement contract verifies + executes atomically.',
  },
  {
    n: '04',
    t: 'Reconcile',
    b: 'Inventory updates posted next block. MM books rebalance via the same RFQ in reverse.',
  },
];

export function Flow() {
  return (
    <section className="flow" id="flow">
      <div className="flow-head">
        <div className="row gap-3" style={{ alignItems: 'baseline', marginBottom: 24 }}>
          <span className="eyebrow">[ 03 ] How it works</span>
          <span className="mono" style={{ color: 'var(--bone-3)', fontSize: 11 }}>
            // RFQ → sign → settle
          </span>
        </div>
        <h2 className="h-display h2">
          A signed quote.
          <br />
          <span style={{ color: 'var(--bone-3)' }}>An atomic settle.</span>
        </h2>
      </div>
      <div className="flow-stage">
        <RFQFlowCanvas />
        <div className="flow-actor left">
          <div className="flow-actor-label">↤ ROUTE IN</div>
          <div className="flow-actor-name">Aggregator</div>
          <div className="flow-actor-meta">CoW · 1inch · KyberSwap · Monad-native DEXes</div>
        </div>
        <div className="flow-actor center">
          <div className="flow-actor-label">QUOTER</div>
          <div className="flow-actor-name">ProNad</div>
          <div className="flow-actor-meta">RFQ · sign · venue-route · settle</div>
        </div>
        <div className="flow-actor right">
          <div className="flow-actor-label">↦ LIQUIDITY IN</div>
          <div className="flow-actor-name">Market maker</div>
          <div className="flow-actor-meta">Wintermute-class · prop desks · in-house</div>
        </div>
      </div>
      <div className="flow-steps">
        {steps.map((s) => (
          <div className="flow-step" key={s.n}>
            <div className="flow-step-num">{s.n}</div>
            <div className="flow-step-title">{s.t}</div>
            <div className="flow-step-body">{s.b}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
