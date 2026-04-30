'use client';

import { useEffect, useRef } from 'react';

/**
 * Custom cursor dot. 6px sodium, scales 4× on interactive elements.
 * Mounted once at the layout level. No-op on touch devices via CSS.
 */
export function CursorDot() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = ref.current;
    if (!dot) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let rx = 0;
    let ry = 0;
    let x = 0;
    let y = 0;

    const move = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    let raf = requestAnimationFrame(function tick() {
      rx += (x - rx) * 0.25;
      ry += (y - ry) * 0.25;
      dot.style.left = `${rx}px`;
      dot.style.top = `${ry}px`;
      raf = requestAnimationFrame(tick);
    });

    const enter = () => dot.classList.add('hover');
    const leave = () => dot.classList.remove('hover');

    window.addEventListener('mousemove', move);

    // Re-bind hover targets after the document mounts. We listen via delegation so
    // late-added nodes (modals, tab panels) participate without a MutationObserver.
    const onPointerOver = (e: Event) => {
      const t = e.target;
      if (t instanceof Element && t.closest('a, button, .venue, .int-cell, .aud-tab')) enter();
    };
    const onPointerOut = (e: Event) => {
      const t = e.target;
      if (t instanceof Element && t.closest('a, button, .venue, .int-cell, .aud-tab')) leave();
    };
    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('pointerout', onPointerOut);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', move);
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
    };
  }, []);

  return <div ref={ref} className="cursor-dot" />;
}
