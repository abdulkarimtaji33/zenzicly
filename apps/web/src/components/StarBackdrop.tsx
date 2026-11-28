'use client';
import { useEffect, useRef } from 'react';

/** Cheap 2D star field for inner pages. The full WebGL sky lives on Home and /sky. */
export default function StarBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, px = 0, py = 0;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const stars = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.3 + 0.2, p: Math.random() * 6.28, z: Math.random() * 0.8 + 0.2 }));
    const resize = () => { w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(t / 1800 + s.p));
        ctx.globalAlpha = a * s.z;
        ctx.fillStyle = s.r > 1.1 ? '#fce7a2' : '#cfd6ff';
        ctx.beginPath();
        ctx.arc(s.x * w + px * s.z * 14, s.y * h + py * s.z * 14, s.r, 0, 6.283);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => { px = e.clientX / w - 0.5; py = e.clientY / h - 0.5; };
    resize(); draw(0);
    addEventListener('resize', resize); addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); };
  }, []);
  return <canvas ref={ref} aria-hidden className="fixed inset-0 -z-10 opacity-80 [:root[data-theme=light]_&]:opacity-0" />;
}
