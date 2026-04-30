'use client';

import { useEffect, useState } from 'react';

const PAIRS = [
  { p: 'USDC/MON', px: 0.4218, d: '+0.04%' },
  { p: 'ETH/USDC', px: 3287.41, d: '−0.12%' },
  { p: 'WBTC/USDC', px: 67241.18, d: '+0.31%' },
  { p: 'MON/USDT', px: 2.371, d: '+1.04%' },
  { p: 'stETH/ETH', px: 0.99812, d: '−0.01%' },
  { p: 'USDe/USDC', px: 1.0001, d: '+0.00%' },
] as const;

export function Ticker() {
  const [prices, setPrices] = useState<number[]>(() => PAIRS.map((p) => p.px));
  const [flash, setFlash] = useState(-1);

  useEffect(() => {
    const interval = setInterval(() => {
      const i = Math.floor(Math.random() * PAIRS.length);
      const drift = (Math.random() - 0.5) * 0.0008;
      setPrices((arr) => arr.map((px, idx) => (idx === i ? px * (1 + drift) : px)));
      setFlash(i);
      setTimeout(() => setFlash(-1), 220);
    }, 900);
    return () => clearInterval(interval);
  }, []);

  const renderItem = (
    pair: string,
    price: number | undefined,
    delta: string,
    key: number,
    flashIdx: number,
    pairIdx: number,
  ) => {
    const safePrice = price ?? 0;
    return (
      <span className="ticker-item" key={key}>
        <span className="ticker-pair">{pair}</span>
        <span className={'ticker-price' + (flashIdx === pairIdx ? ' flash' : '')}>
          {safePrice.toFixed(safePrice < 10 ? 4 : 2)}
        </span>
        <span className={'ticker-delta ' + (delta.startsWith('+') ? 'up' : 'down')}>{delta}</span>
      </span>
    );
  };

  return (
    <div className="ticker" aria-hidden>
      <div className="ticker-track">
        {[...PAIRS, ...PAIRS].map((p, i) =>
          renderItem(p.p, prices[i % PAIRS.length], p.d, i, flash, i % PAIRS.length),
        )}
      </div>
    </div>
  );
}
